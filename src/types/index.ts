export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  avatar?: string;
}

export interface AgentAttempt {
  attemptNumber: number;
  sql: string;
  success: boolean;
  error?: string;
  diagnosis?: string;
  reasoning?: string;
}

export interface QueryResultData {
  columns: string[];
  values: any[][];
  rowCount: number;
}

export interface QueryExplanation {
  plainEnglishQuery: string;
  resultSummary: string;
  howToReadVisuals: string;
}

export interface AgentQueryResult {
  question: string;
  finalSql: string;
  results: QueryResultData;
  selfCorrected: boolean;
  totalAttempts: number;
  attempts: AgentAttempt[];
  summary: string;
  keyInsights: string[];
  queryExplanation: QueryExplanation;
  recommendedVisual: {
    chartType: 'bar' | 'line' | 'pie' | 'table';
    xKey?: string;
    yKey?: string;
    label?: string;
  };
  executionTimeMs: number;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  question: string;
  sql: string;
  rowCount: number;
  executionTimeMs: number;
  selfCorrected: boolean;
  status: 'success' | 'error';
  errorMessage?: string;
}

export interface TableColumn {
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

export interface TableSchema {
  tableName: string;
  columns: TableColumn[];
  rowCount: number;
  sampleRows: Record<string, any>[];
}
