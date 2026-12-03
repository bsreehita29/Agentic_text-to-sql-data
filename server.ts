import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import { getDb, executeSql, getDbSchema, validateReadOnlySql } from './server/db.js';
import { runAgentTextToSql, correctSqlWithAgent, generateSummaryAndInsights } from './server/gemini.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize SQLite database
getDb().then(() => {
  console.log('[AGENTIC] SQLite Sales Database initialized and seeded successfully.');
}).catch((err) => {
  console.error('[AGENTIC] Failed to initialize DB:', err);
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'AGENTIC – Text-to-SQL Data Agent',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Database Schema & Inspector
app.get('/api/db/schema', async (_req: Request, res: Response) => {
  try {
    const schema = await getDbSchema();
    res.json({ success: true, schema });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Primary Agent Text-to-SQL endpoint (with autonomous self-correction loop)
app.post('/api/agent/query', async (req: Request, res: Response) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== 'string') {
      res.status(400).json({ success: false, error: 'Question parameter is required.' });
      return;
    }

    const result = await runAgentTextToSql(question.trim());
    res.json({ success: true, ...result });
  } catch (err: any) {
    console.error('[AGENTIC] Query error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to process natural language query.',
    });
  }
});

// Explicit Demonstration of the Self-Correction Engine
// Injects a deliberate schema discrepancy, simulates failure, runs Gemini diagnosis and fixes it live!
app.post('/api/agent/simulate-correction', async (req: Request, res: Response) => {
  try {
    const { scenario } = req.body; // e.g. 'bad_column' | 'missing_join' | 'wrong_table'
    
    let question = 'Show total revenue grouped by product category in descending order';
    let flawedSql = 'SELECT p.category, SUM(o.total_revenue) AS revenue FROM products p JOIN orders o ON p.product_id = o.product_id GROUP BY p.category ORDER BY revenue DESC;';
    
    if (scenario === 'missing_join') {
      question = 'List the names of all enterprise customers and their assigned sales rep name';
      flawedSql = 'SELECT customers.name, sales_reps.name FROM customers WHERE customers.segment = "Enterprise";';
    } else if (scenario === 'wrong_table') {
      question = 'What is the annual quota for sales reps in the EMEA region?';
      flawedSql = 'SELECT rep_name, target_quota FROM reps WHERE rep_region = "EMEA";';
    }

    const startTime = Date.now();
    const attempts = [];

    // Attempt 1: Run flawed SQL
    let attempt1Error = '';
    try {
      await executeSql(flawedSql);
    } catch (e: any) {
      attempt1Error = e.message;
    }

    // Call agent for correction
    const correction = await correctSqlWithAgent(question, flawedSql, attempt1Error, 1);
    
    attempts.push({
      attemptNumber: 1,
      sql: flawedSql,
      success: false,
      error: attempt1Error,
      diagnosis: correction.diagnosis,
      reasoning: correction.reasoning,
    });

    // Attempt 2: Run corrected SQL
    const correctedResults = await executeSql(correction.correctedSql);
    attempts.push({
      attemptNumber: 2,
      sql: correction.correctedSql,
      success: true,
      reasoning: 'Autonomous self-correction applied schema mappings and executed successfully.',
    });

    const { summary, keyInsights, queryExplanation, recommendedVisual } = await generateSummaryAndInsights(
      question,
      correction.correctedSql,
      correctedResults
    );

    res.json({
      success: true,
      question,
      finalSql: correction.correctedSql,
      results: correctedResults,
      selfCorrected: true,
      totalAttempts: 2,
      attempts,
      summary,
      keyInsights,
      queryExplanation,
      recommendedVisual,
      executionTimeMs: Date.now() - startTime,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Safe Custom SQL Execution (read-only validated)
app.post('/api/agent/custom-sql', async (req: Request, res: Response) => {
  try {
    const { sql } = req.body;
    if (!sql || typeof sql !== 'string') {
      res.status(400).json({ success: false, error: 'SQL parameter is required.' });
      return;
    }

    const validation = validateReadOnlySql(sql);
    if (!validation.valid) {
      res.status(400).json({ success: false, error: validation.reason });
      return;
    }

    const startTime = Date.now();
    const results = await executeSql(sql);
    const insights = await generateSummaryAndInsights('Custom SQL Query', sql, results);
    const executionTimeMs = Date.now() - startTime;

    res.json({
      success: true,
      results,
      summary: insights.summary,
      keyInsights: insights.keyInsights,
      queryExplanation: insights.queryExplanation,
      recommendedVisual: insights.recommendedVisual,
      executionTimeMs,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Manual Auto-Fix SQL endpoint (user supplies failing query and optional goal)
app.post('/api/agent/auto-fix-sql', async (req: Request, res: Response) => {
  try {
    const { sql, goal, errorMessage } = req.body;
    if (!sql) {
      res.status(400).json({ success: false, error: 'SQL query is required.' });
      return;
    }

    let detectedError = errorMessage;
    if (!detectedError) {
      try {
        await executeSql(sql);
        res.json({
          success: true,
          message: 'The query executed successfully without errors.',
          correctedSql: sql,
        });
        return;
      } catch (err: any) {
        detectedError = err.message;
      }
    }

    const correction = await correctSqlWithAgent(
      goal || 'Execute user query correctly',
      sql,
      detectedError,
      1
    );

    const testResult = await executeSql(correction.correctedSql);

    res.json({
      success: true,
      originalSql: sql,
      originalError: detectedError,
      diagnosis: correction.diagnosis,
      reasoning: correction.reasoning,
      correctedSql: correction.correctedSql,
      results: testResult,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Mount Vite or static build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`[AGENTIC] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
