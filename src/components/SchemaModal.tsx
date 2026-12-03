import React, { useState, useEffect } from 'react';
import { 
  Database, 
  X, 
  Key, 
  Link, 
  Table as TableIcon, 
  Layers, 
  CheckCircle2, 
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { TableSchema } from '../types';

interface SchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SchemaModal: React.FC<SchemaModalProps> = ({ isOpen, onClose }) => {
  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('customers');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSchema();
    }
  }, [isOpen]);

  const loadSchema = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/db/schema');
      const data = await res.json();
      if (data.success && data.schema) {
        setSchemas(data.schema);
        if (!selectedTable && data.schema.length > 0) {
          setSelectedTable(data.schema[0].tableName);
        }
      }
    } catch (err) {
      console.error('Failed to load schema', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentTableSchema = schemas.find((s) => s.tableName === selectedTable);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Database Schema Inspector</h2>
              <p className="text-xs text-slate-400">Live SQLite Sales Database structure and sample records</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadSchema}
              disabled={isLoading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Refresh Schema"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Table Selector Tabs */}
        <div className="flex items-center gap-1 p-2 bg-slate-950/40 border-b border-slate-800/80 overflow-x-auto">
          {schemas.map((table) => (
            <button
              key={table.tableName}
              onClick={() => setSelectedTable(table.tableName)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedTable === table.tableName
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>{table.tableName}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                selectedTable === table.tableName ? 'bg-violet-700 text-violet-100' : 'bg-slate-800 text-slate-400'
              }`}>
                {table.rowCount}
              </span>
            </button>
          ))}
        </div>

        {/* Content body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {currentTableSchema ? (
            <div className="space-y-6">
              
              {/* Columns table */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-violet-400" />
                    Columns & Data Types ({currentTableSchema.columns.length})
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    Total rows: {currentTableSchema.rowCount}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/60">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Column Name</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Constraints</th>
                        <th className="py-2.5 px-3">Default</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {currentTableSchema.columns.map((col, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="py-2.5 px-3 font-mono font-semibold text-slate-200 flex items-center gap-1.5">
                            {col.pk === 1 && (
                              <span title="Primary Key"><Key className="w-3 h-3 text-amber-400 flex-shrink-0" /></span>
                            )}
                            {col.name.endsWith('_id') && col.pk === 0 && (
                              <span title="Foreign Key"><Link className="w-3 h-3 text-blue-400 flex-shrink-0" /></span>
                            )}
                            <span>{col.name}</span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-violet-400">
                            {col.type}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400">
                            {col.pk === 1 ? (
                              <span className="text-amber-400 font-semibold">PRIMARY KEY</span>
                            ) : col.notnull === 1 ? (
                              <span className="text-slate-300">NOT NULL</span>
                            ) : (
                              'NULL'
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-500">
                            {col.dflt_value ?? '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sample Rows Live Preview */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Live Sample Records (Top {currentTableSchema.sampleRows.length})
                </h3>

                <div className="rounded-xl border border-slate-800 overflow-x-auto bg-slate-950/60 max-h-60">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                      <tr>
                        {currentTableSchema.columns.map((col) => (
                          <th key={col.name} className="py-2 px-3 font-mono text-[11px] whitespace-nowrap">
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {currentTableSchema.sampleRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-900/40 font-mono text-[11px]">
                          {currentTableSchema.columns.map((col) => (
                            <td key={col.name} className="py-2 px-3 whitespace-nowrap text-slate-300">
                              {String(row[col.name] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ER Relationship diagram note */}
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 text-xs text-slate-400 space-y-1.5">
                <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  Entity Relationship Map:
                </div>
                <p>
                  • <span className="text-violet-300 font-mono">orders</span> links to <span className="text-blue-300 font-mono">customers</span> (customer_id) & <span className="text-blue-300 font-mono">sales_reps</span> (rep_id)
                </p>
                <p>
                  • <span className="text-violet-300 font-mono">order_items</span> links to <span className="text-violet-300 font-mono">orders</span> (order_id) & <span className="text-blue-300 font-mono">products</span> (product_id)
                </p>
              </div>

            </div>
          ) : (
            <div className="py-12 text-center text-slate-500">
              Loading database schema...
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
