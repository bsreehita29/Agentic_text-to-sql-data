import initSqlJs, { Database, QueryExecResult } from 'sql.js';

let dbInstance: Database | null = null;

export interface QueryResult {
  columns: string[];
  values: any[][];
  rowCount: number;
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

export const DB_SCHEMA_DOC = `
DATABASE SCHEMA (SQLite Sales Database):

1. TABLE: customers
   - customer_id INTEGER PRIMARY KEY
   - name TEXT NOT NULL (Company or Customer name)
   - email TEXT NOT NULL UNIQUE
   - segment TEXT NOT NULL ('Enterprise', 'Mid-Market', 'Startup', 'Government')
   - country TEXT NOT NULL ('USA', 'Germany', 'UK', 'Canada', 'Singapore', 'Australia', 'Japan')
   - city TEXT NOT NULL
   - created_at DATE NOT NULL (YYYY-MM-DD)

2. TABLE: products
   - product_id INTEGER PRIMARY KEY
   - name TEXT NOT NULL (Product name)
   - category TEXT NOT NULL ('AI Software', 'Cloud Infrastructure', 'Cybersecurity', 'Consulting Services')
   - unit_price REAL NOT NULL (Selling price in USD)
   - unit_cost REAL NOT NULL (Production/procurement cost in USD)
   - stock_qty INTEGER NOT NULL

3. TABLE: sales_reps
   - rep_id INTEGER PRIMARY KEY
   - name TEXT NOT NULL
   - email TEXT NOT NULL
   - region TEXT NOT NULL ('North America', 'EMEA', 'APAC', 'LATAM')
   - annual_quota REAL NOT NULL (in USD)
   - hire_date DATE NOT NULL

4. TABLE: orders
   - order_id INTEGER PRIMARY KEY
   - customer_id INTEGER NOT NULL REFERENCES customers(customer_id)
   - rep_id INTEGER NOT NULL REFERENCES sales_reps(rep_id)
   - order_date DATE NOT NULL (YYYY-MM-DD)
   - status TEXT NOT NULL ('Completed', 'Pending', 'Shipped', 'Cancelled')
   - payment_method TEXT NOT NULL ('Wire Transfer', 'Credit Card', 'Purchase Order', 'ACH')
   - discount_percent REAL NOT NULL (e.g. 0.05 for 5%)

5. TABLE: order_items
   - item_id INTEGER PRIMARY KEY
   - order_id INTEGER NOT NULL REFERENCES orders(order_id)
   - product_id INTEGER NOT NULL REFERENCES products(product_id)
   - quantity INTEGER NOT NULL
   - unit_price REAL NOT NULL
   - line_total REAL NOT NULL (calculated as quantity * unit_price)

RELATIONSHIPS & KEY FORMULAS:
- Revenue = SUM(order_items.line_total * (1 - orders.discount_percent)) or SUM(order_items.line_total) depending on discount application
- Profit = SUM((order_items.unit_price - products.unit_cost) * order_items.quantity)
- Margin % = (Total Profit / Total Revenue) * 100
- orders joins customers on orders.customer_id = customers.customer_id
- orders joins sales_reps on orders.rep_id = sales_reps.rep_id
- order_items joins orders on order_items.order_id = orders.order_id
- order_items joins products on order_items.product_id = products.product_id
`;

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // Create tables
  db.run(`
    CREATE TABLE customers (
      customer_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      segment TEXT NOT NULL,
      country TEXT NOT NULL,
      city TEXT NOT NULL,
      created_at DATE NOT NULL
    );

    CREATE TABLE products (
      product_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit_price REAL NOT NULL,
      unit_cost REAL NOT NULL,
      stock_qty INTEGER NOT NULL
    );

    CREATE TABLE sales_reps (
      rep_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      region TEXT NOT NULL,
      annual_quota REAL NOT NULL,
      hire_date DATE NOT NULL
    );

    CREATE TABLE orders (
      order_id INTEGER PRIMARY KEY,
      customer_id INTEGER NOT NULL,
      rep_id INTEGER NOT NULL,
      order_date DATE NOT NULL,
      status TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0.0,
      FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
      FOREIGN KEY (rep_id) REFERENCES sales_reps(rep_id)
    );

    CREATE TABLE order_items (
      item_id INTEGER PRIMARY KEY,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      line_total REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(order_id),
      FOREIGN KEY (product_id) REFERENCES products(product_id)
    );
  `);

  // Seed Customers
  db.run(`
    INSERT INTO customers (customer_id, name, email, segment, country, city, created_at) VALUES
    (1, 'Apex Global Systems', 'procure@apexgs.com', 'Enterprise', 'USA', 'New York', '2023-01-15'),
    (2, 'Nexus Tech Labs', 'info@nexustech.io', 'Startup', 'Germany', 'Berlin', '2023-03-22'),
    (3, 'Vanguard Financials', 'finops@vanguardfin.com', 'Enterprise', 'UK', 'London', '2023-05-10'),
    (4, 'Quantum Logic Corp', 'hello@quantumlogic.ai', 'Mid-Market', 'USA', 'San Francisco', '2023-06-18'),
    (5, 'Aegis Defense & Security', 'supply@aegissec.gov', 'Government', 'USA', 'Washington', '2023-07-04'),
    (6, 'Helios Solar Energy', 'ops@helios-solar.de', 'Mid-Market', 'Germany', 'Munich', '2023-08-11'),
    (7, 'Synthetix Dynamics', 'contact@synthetix.sg', 'Startup', 'Singapore', 'Singapore', '2023-09-01'),
    (8, 'OmniRetail Solutions', 'buy@omniretail.ca', 'Enterprise', 'Canada', 'Toronto', '2023-10-15'),
    (9, 'Biolink Pharmaceuticals', 'lab@biolink.ch', 'Enterprise', 'Germany', 'Frankfurt', '2023-11-20'),
    (10, 'Kurogane Heavy Industries', 'purchasing@kurogane.jp', 'Enterprise', 'Japan', 'Tokyo', '2023-12-05'),
    (11, 'Pacific Cloud Works', 'dev@pacificcloud.au', 'Startup', 'Australia', 'Sydney', '2024-01-09'),
    (12, 'Aurora Fintech', 'team@aurorapay.co.uk', 'Mid-Market', 'UK', 'Manchester', '2024-02-14'),
    (13, 'Starlight Media Group', 'media@starlight.us', 'Mid-Market', 'USA', 'Austin', '2024-03-01'),
    (14, 'Cortex Robotics', 'admin@cortexbot.sg', 'Startup', 'Singapore', 'Singapore', '2024-04-12'),
    (15, 'Nordic Logistics Ltd', 'fleet@nordiclog.de', 'Mid-Market', 'Germany', 'Hamburg', '2024-05-20');
  `);

  // Seed Products
  db.run(`
    INSERT INTO products (product_id, name, category, unit_price, unit_cost, stock_qty) VALUES
    (1, 'Agentic Enterprise Suite', 'AI Software', 12500.0, 3200.0, 999),
    (2, 'Neural Query Engine v3', 'AI Software', 4800.0, 1100.0, 999),
    (3, 'Autonomous Data Pipeline', 'AI Software', 7500.0, 1800.0, 999),
    (4, 'Distributed GPU Cluster Node', 'Cloud Infrastructure', 18900.0, 12400.0, 45),
    (5, 'Edge Inference Gateway', 'Cloud Infrastructure', 6200.0, 3900.0, 80),
    (6, 'High-Bandwidth Interconnect', 'Cloud Infrastructure', 3100.0, 1950.0, 120),
    (7, 'Zero-Trust Shield Pro', 'Cybersecurity', 9400.0, 2400.0, 999),
    (8, 'Threat Intelligence Sensor', 'Cybersecurity', 5200.0, 1400.0, 210),
    (9, 'Enterprise SIEM Connector', 'Cybersecurity', 3800.0, 900.0, 999),
    (10, 'AI Architecture Audit (100h)', 'Consulting Services', 15000.0, 8500.0, 50),
    (11, 'Cloud Migration Advisory', 'Consulting Services', 8500.0, 4800.0, 50),
    (12, 'MLOps Production Hardening', 'Consulting Services', 11000.0, 6200.0, 50);
  `);

  // Seed Sales Reps
  db.run(`
    INSERT INTO sales_reps (rep_id, name, email, region, annual_quota, hire_date) VALUES
    (1, 'Elena Rostova', 'elena.rostova@agentic.io', 'EMEA', 350000.0, '2022-03-01'),
    (2, 'Marcus Vance', 'marcus.vance@agentic.io', 'North America', 500000.0, '2021-08-15'),
    (3, 'Kenji Takahashi', 'kenji.takahashi@agentic.io', 'APAC', 320000.0, '2022-11-01'),
    (4, 'Sofia Morales', 'sofia.morales@agentic.io', 'LATAM', 250000.0, '2023-02-15'),
    (5, 'Jordan Brooks', 'jordan.brooks@agentic.io', 'North America', 450000.0, '2022-06-01'),
    (6, 'Charlotte Dubois', 'charlotte.dubois@agentic.io', 'EMEA', 380000.0, '2023-04-10');
  `);

  // Seed Orders
  db.run(`
    INSERT INTO orders (order_id, customer_id, rep_id, order_date, status, payment_method, discount_percent) VALUES
    (101, 1, 2, '2024-01-12', 'Completed', 'Wire Transfer', 0.05),
    (102, 3, 1, '2024-01-20', 'Completed', 'Purchase Order', 0.10),
    (103, 2, 6, '2024-01-28', 'Completed', 'Credit Card', 0.00),
    (104, 5, 5, '2024-02-05', 'Completed', 'Purchase Order', 0.00),
    (105, 4, 2, '2024-02-14', 'Completed', 'Wire Transfer', 0.08),
    (106, 7, 3, '2024-02-22', 'Completed', 'ACH', 0.00),
    (107, 8, 5, '2024-03-03', 'Completed', 'Wire Transfer', 0.05),
    (108, 10, 3, '2024-03-15', 'Completed', 'Wire Transfer', 0.12),
    (109, 6, 6, '2024-03-29', 'Completed', 'Credit Card', 0.00),
    (110, 9, 1, '2024-04-08', 'Completed', 'Wire Transfer', 0.07),
    (111, 11, 3, '2024-04-19', 'Completed', 'Credit Card', 0.00),
    (112, 12, 1, '2024-05-02', 'Completed', 'Wire Transfer', 0.05),
    (113, 1, 2, '2024-05-18', 'Completed', 'Purchase Order', 0.10),
    (114, 13, 5, '2024-06-04', 'Completed', 'ACH', 0.00),
    (115, 14, 3, '2024-06-19', 'Completed', 'Wire Transfer', 0.00),
    (116, 15, 6, '2024-07-01', 'Completed', 'Credit Card', 0.05),
    (117, 3, 1, '2024-07-15', 'Completed', 'Purchase Order', 0.08),
    (118, 4, 2, '2024-08-03', 'Completed', 'Wire Transfer', 0.00),
    (119, 5, 5, '2024-08-20', 'Completed', 'Purchase Order', 0.00),
    (120, 2, 6, '2024-09-05', 'Completed', 'Credit Card', 0.00),
    (121, 7, 3, '2024-09-22', 'Completed', 'ACH', 0.05),
    (122, 8, 5, '2024-10-10', 'Completed', 'Wire Transfer', 0.10),
    (123, 10, 3, '2024-10-28', 'Completed', 'Wire Transfer', 0.05),
    (124, 6, 6, '2024-11-12', 'Completed', 'Credit Card', 0.00),
    (125, 9, 1, '2024-11-29', 'Completed', 'Wire Transfer', 0.05),
    (126, 1, 2, '2024-12-10', 'Completed', 'Purchase Order', 0.15),
    (127, 3, 1, '2024-12-22', 'Completed', 'Wire Transfer', 0.10),
    (128, 4, 2, '2025-01-08', 'Completed', 'ACH', 0.00),
    (129, 13, 5, '2025-01-20', 'Completed', 'Credit Card', 0.00),
    (130, 11, 3, '2025-02-04', 'Completed', 'Wire Transfer', 0.05),
    (131, 15, 6, '2025-02-18', 'Completed', 'Credit Card', 0.00),
    (132, 12, 1, '2025-03-01', 'Completed', 'Wire Transfer', 0.05);
  `);

  // Seed Order Items
  db.run(`
    INSERT INTO order_items (item_id, order_id, product_id, quantity, unit_price, line_total) VALUES
    (1, 101, 1, 2, 12500.0, 25000.0),
    (2, 101, 4, 1, 18900.0, 18900.0),
    (3, 102, 7, 3, 9400.0, 28200.0),
    (4, 102, 10, 1, 15000.0, 15000.0),
    (5, 103, 2, 1, 4800.0, 4800.0),
    (6, 103, 8, 2, 5200.0, 10400.0),
    (7, 104, 4, 3, 18900.0, 56700.0),
    (8, 104, 7, 2, 9400.0, 18800.0),
    (9, 105, 3, 2, 7500.0, 15000.0),
    (10, 105, 6, 4, 3100.0, 12400.0),
    (11, 106, 1, 1, 12500.0, 12500.0),
    (12, 106, 11, 1, 8500.0, 8500.0),
    (13, 107, 7, 2, 9400.0, 18800.0),
    (14, 107, 8, 3, 5200.0, 15600.0),
    (15, 108, 4, 4, 18900.0, 75600.0),
    (16, 108, 1, 2, 12500.0, 25000.0),
    (17, 109, 2, 2, 4800.0, 9600.0),
    (18, 110, 10, 1, 15000.0, 15000.0),
    (19, 110, 7, 1, 9400.0, 9400.0),
    (20, 111, 3, 1, 7500.0, 7500.0),
    (21, 111, 5, 2, 6200.0, 12400.0),
    (22, 112, 1, 1, 12500.0, 12500.0),
    (23, 113, 4, 2, 18900.0, 37800.0),
    (24, 113, 12, 1, 11000.0, 11000.0),
    (25, 114, 2, 3, 4800.0, 14400.0),
    (26, 115, 7, 2, 9400.0, 18800.0),
    (27, 116, 5, 2, 6200.0, 12400.0),
    (28, 117, 1, 2, 12500.0, 25000.0),
    (29, 117, 4, 1, 18900.0, 18900.0),
    (30, 118, 3, 2, 7500.0, 15000.0),
    (31, 119, 4, 4, 18900.0, 75600.0),
    (32, 120, 2, 1, 4800.0, 4800.0),
    (33, 121, 8, 3, 5200.0, 15600.0),
    (34, 122, 1, 3, 12500.0, 37500.0),
    (35, 123, 4, 3, 18900.0, 56700.0),
    (36, 123, 10, 1, 15000.0, 15000.0),
    (37, 124, 9, 4, 3800.0, 15200.0),
    (38, 125, 7, 2, 9400.0, 18800.0),
    (39, 126, 1, 4, 12500.0, 50000.0),
    (40, 126, 4, 2, 18900.0, 37800.0),
    (41, 127, 12, 2, 11000.0, 22000.0),
    (42, 128, 2, 2, 4800.0, 9600.0),
    (43, 129, 8, 2, 5200.0, 10400.0),
    (44, 130, 3, 2, 7500.0, 15000.0),
    (45, 131, 5, 3, 6200.0, 18600.0),
    (46, 132, 1, 1, 12500.0, 12500.0);
  `);

  dbInstance = db;
  return db;
}

/**
 * Validates that an SQL query is strictly read-only and safe.
 */
export function validateReadOnlySql(sql: string): { valid: boolean; reason?: string } {
  const trimmed = sql.trim();
  if (!trimmed) {
    return { valid: false, reason: 'SQL query is empty.' };
  }

  // Check for disallowed mutating keywords
  const forbiddenPatterns = [
    /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|REPLACE|UPSERT)\b/i,
    /\b(PRAGMA|ATTACH|DETACH|VACUUM|REINDEX)\b/i,
    /\b(GRANT|REVOKE|COMMIT|ROLLBACK|SAVEPOINT)\b/i,
    /\bEXEC(UTE)?\b/i,
  ];

  for (const pattern of forbiddenPatterns) {
    if (pattern.test(trimmed)) {
      return {
        valid: false,
        reason: `Query rejected: mutation or administrative command detected (${pattern.toString()}). Only safe read-only SELECT queries are allowed.`,
      };
    }
  }

  // Must start with SELECT or WITH
  const startPattern = /^(WITH|SELECT|EXPLAIN)\b/i;
  // Strip comments first
  const cleanSql = trimmed.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
  if (!startPattern.test(cleanSql)) {
    return {
      valid: false,
      reason: 'Query rejected: only queries beginning with SELECT or WITH (Common Table Expression) are permitted.',
    };
  }

  // Disallow stacked queries (multiple statements via semicolon)
  const statements = cleanSql.split(';').map(s => s.trim()).filter(Boolean);
  if (statements.length > 1) {
    return {
      valid: false,
      reason: 'Query rejected: multiple SQL statements detected. Only a single query may be executed at a time.',
    };
  }

  return { valid: true };
}

/**
 * Safely executes a read-only SQL query against the database.
 */
export async function executeSql(sql: string): Promise<QueryResult> {
  const validation = validateReadOnlySql(sql);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const db = await getDb();
  
  // Clean query of trailing semicolons
  const clean = sql.trim().replace(/;+$/, '');
  const res: QueryExecResult[] = db.exec(clean);

  if (!res || res.length === 0) {
    return {
      columns: [],
      values: [],
      rowCount: 0,
    };
  }

  const firstResult = res[0];
  return {
    columns: firstResult.columns,
    values: firstResult.values,
    rowCount: firstResult.values.length,
  };
}

/**
 * Retrieves full database schema and sample rows for UI inspector.
 */
export async function getDbSchema(): Promise<TableSchema[]> {
  const db = await getDb();
  const tables = ['customers', 'products', 'sales_reps', 'orders', 'order_items'];
  const schemaList: TableSchema[] = [];

  for (const table of tables) {
    const colResult = db.exec(`PRAGMA table_info(${table})`);
    const columns: TableColumn[] = [];
    if (colResult.length > 0) {
      for (const row of colResult[0].values) {
        columns.push({
          name: row[1] as string,
          type: row[2] as string,
          notnull: row[3] as number,
          dflt_value: row[4],
          pk: row[5] as number,
        });
      }
    }

    const countRes = db.exec(`SELECT COUNT(*) FROM ${table}`);
    const rowCount = countRes.length > 0 && countRes[0].values.length > 0 ? (countRes[0].values[0][0] as number) : 0;

    const sampleRes = db.exec(`SELECT * FROM ${table} LIMIT 4`);
    const sampleRows: Record<string, any>[] = [];
    if (sampleRes.length > 0) {
      const cols = sampleRes[0].columns;
      for (const row of sampleRes[0].values) {
        const obj: Record<string, any> = {};
        cols.forEach((c, idx) => {
          obj[c] = row[idx];
        });
        sampleRows.push(obj);
      }
    }

    schemaList.push({
      tableName: table,
      columns,
      rowCount,
      sampleRows,
    });
  }

  return schemaList;
}
