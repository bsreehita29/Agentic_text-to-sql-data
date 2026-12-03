import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  LineChart as LineIcon,
  PieChart as PieIcon,
  LayoutGrid,
  BookOpen,
  FileSearch,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { QueryExplanation, QueryResultData } from '../types';

interface DataVisualizationProps {
  data: QueryResultData;
  queryExplanation?: QueryExplanation;
  question?: string;
  recommendedVisual?: {
    chartType: 'bar' | 'line' | 'pie' | 'table';
    xKey?: string;
    yKey?: string;
    label?: string;
  };
}

const COLOR_PALETTE = [
  '#8b5cf6', // Violet
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#6366f1', // Indigo
  '#14b8a6', // Teal
];

const formatCompact = (val: any) => {
  if (typeof val !== 'number') return String(val ?? '');
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(1)}k`;
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
};

const formatFull = (val: any) => {
  if (typeof val !== 'number') return String(val ?? 'N/A');
  return Number.isInteger(val)
    ? val.toLocaleString()
    : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const DataVisualization: React.FC<DataVisualizationProps> = ({
  data,
  queryExplanation,
  recommendedVisual,
}) => {
  const { columns, values, rowCount } = data;

  const columnTypes = useMemo(() => {
    return columns.map((col, idx) => {
      const sample = values.find((r) => r[idx] !== null && r[idx] !== undefined)?.[idx];
      const isNum = typeof sample === 'number';
      return { col, idx, isNumeric: isNum };
    });
  }, [columns, values]);

  const numericColumns = useMemo(
    () => columnTypes.filter((c) => c.isNumeric).map((c) => c.col),
    [columnTypes]
  );

  const defaultCategoryCol = useMemo(() => {
    if (recommendedVisual?.xKey && columns.includes(recommendedVisual.xKey)) {
      return recommendedVisual.xKey;
    }
    const cat = columnTypes.find((c) => !c.isNumeric);
    return cat ? cat.col : columns[0] || '';
  }, [columnTypes, columns, recommendedVisual]);

  const defaultNumericCol = useMemo(() => {
    if (recommendedVisual?.yKey && columns.includes(recommendedVisual.yKey)) {
      return recommendedVisual.yKey;
    }
    const num = columnTypes.find((c) => c.isNumeric);
    return num ? num.col : columns[1] || '';
  }, [columnTypes, columns, recommendedVisual]);

  const [activeMode, setActiveMode] = useState<'all' | 'bar' | 'pie' | 'trend'>('all');
  const [selectedX, setSelectedX] = useState<string>(defaultCategoryCol);
  const [selectedY, setSelectedY] = useState<string>(defaultNumericCol);

  React.useEffect(() => {
    setSelectedX(defaultCategoryCol);
    setSelectedY(defaultNumericCol);
    setActiveMode('all');
  }, [data, defaultCategoryCol, defaultNumericCol]);

  const hasNumericData = numericColumns.length > 0 && values.length > 0;

  const chartData = useMemo(() => {
    const xIdx = columns.indexOf(selectedX);
    const yIdx = columns.indexOf(selectedY);
    if (xIdx === -1 || yIdx === -1) return [];

    const slice = values.slice(0, 20).map((row) => {
      const rawY = row[yIdx];
      const numericY = typeof rawY === 'number' ? rawY : Number(rawY) || 0;
      return {
        name: String(row[xIdx] ?? 'N/A'),
        value: Math.max(0, numericY),
        rawValue: numericY,
      };
    });

    const total = slice.reduce((sum, item) => sum + item.value, 0);
    return slice.map((item) => ({
      ...item,
      sharePct: total > 0 ? (item.value / total) * 100 : 0,
    }));
  }, [columns, values, selectedX, selectedY]);

  const totalMetricValue = useMemo(
    () => chartData.reduce((sum, d) => sum + d.rawValue, 0),
    [chartData]
  );

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const itemLabel = label || item?.name;
      const raw = item?.rawValue ?? payload[0].value;
      const pct = typeof item?.sharePct === 'number' ? `${item.sharePct.toFixed(1)}%` : null;

      return (
        <div className="bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg shadow-xl text-xs space-y-1">
          <p className="font-semibold text-slate-100">{itemLabel}</p>
          <p className="text-violet-300 font-mono tabular-nums">
            {selectedY.replace(/_/g, ' ')}: <span className="font-bold text-white">{formatFull(raw)}</span>
          </p>
          {pct && (
            <p className="text-slate-400 font-mono tabular-nums">Share: {pct}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <section className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-slate-950/70 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Pictorial Representations & Result Explanation
            </h3>
            <p className="text-xs text-slate-400">
              Visual breakdown of the {rowCount} retrieved query record{rowCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Chart View Switcher */}
          {hasNumericData && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
              <button
                onClick={() => setActiveMode('all')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeMode === 'all'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Charts</span>
              </button>
              <button
                onClick={() => setActiveMode('bar')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeMode === 'bar'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Bar Graph</span>
              </button>
              <button
                onClick={() => setActiveMode('pie')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeMode === 'pie'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <PieIcon className="w-3.5 h-3.5" />
                <span>Pie Chart</span>
              </button>
              <button
                onClick={() => setActiveMode('trend')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeMode === 'trend'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LineIcon className="w-3.5 h-3.5" />
                <span>Trend Chart</span>
              </button>
            </div>
          )}

          {/* Dimension & Metric Selectors */}
          {hasNumericData && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 text-slate-400">
                <span>Label:</span>
                <select
                  value={selectedX}
                  onChange={(e) => setSelectedX(e.target.value)}
                  className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-violet-500"
                >
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-slate-400">
                <span>Metric:</span>
                <select
                  value={selectedY}
                  onChange={(e) => setSelectedY(e.target.value)}
                  className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-violet-500"
                >
                  {numericColumns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Body: Query Explanation + Pictorial Graphs */}
      <div className="p-4 sm:p-5 space-y-5">
        {/* Explanation of the Result Query */}
        {queryExplanation && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                <FileSearch className="w-3.5 h-3.5 text-violet-400" />
                <span>How the Query Retrieved This Data</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                {queryExplanation.plainEnglishQuery}
              </p>
            </div>

            <div className="space-y-1.5 lg:border-l lg:border-slate-800/80 lg:pl-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-300">
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                <span>Explanation of Query Results</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                {queryExplanation.resultSummary}
              </p>
            </div>

            <div className="space-y-1.5 lg:border-l lg:border-slate-800/80 lg:pl-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Reading the Charts</span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                {queryExplanation.howToReadVisuals}
              </p>
            </div>
          </div>
        )}

        {/* Pictorial Representations */}
        {!hasNumericData ? (
          <div className="p-8 rounded-xl bg-slate-950/50 border border-slate-800/80 text-center text-xs text-slate-400">
            This query returned descriptive text columns without numeric measures to chart. Refer to the explanation above and the complete data table below.
          </div>
        ) : activeMode === 'all' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 1. Bar Graph */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-violet-400" />
                    <span>Bar Graph · {selectedY.replace(/_/g, ' ')}</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Side-by-side comparison by {selectedX.replace(/_/g, ' ')}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {chartData.length} items
                </span>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 36 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      angle={-22}
                      textAnchor="end"
                      interval={0}
                      tickFormatter={(v) => (String(v).length > 14 ? `${String(v).slice(0, 12)}…` : v)}
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompact} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="rawValue" fill="url(#barGradOverview)" radius={[5, 5, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradOverview" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.75} />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Pie / Donut Chart */}
            <div className="lg:col-span-5 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <PieIcon className="w-3.5 h-3.5 text-blue-400" />
                    <span>Pie Chart · Proportional Share</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Share of total {selectedY.replace(/_/g, ' ')}
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                  Total: {formatCompact(totalMetricValue)}
                </span>
              </div>

              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={78}
                      paddingAngle={2}
                    >
                      {chartData.map((_, index) => (
                        <Cell
                          key={`pie-cell-${index}`}
                          fill={COLOR_PALETTE[index % COLOR_PALETTE.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Legend List */}
              <div className="mt-2 pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-x-3 gap-y-1.5 max-h-20 overflow-y-auto">
                {chartData.slice(0, 8).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-1.5 text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: COLOR_PALETTE[idx % COLOR_PALETTE.length] }}
                      />
                      <span className="text-slate-300 truncate">{item.name}</span>
                    </div>
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {item.sharePct.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Area / Trend Chart */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <LineIcon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Area & Trend Distribution</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Continuous progression across returned rows
                  </p>
                </div>
              </div>

              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 28 }}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      tickFormatter={(v) => (String(v).length > 12 ? `${String(v).slice(0, 10)}…` : v)}
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompact} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="rawValue"
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      fill="url(#areaGrad)"
                      dot={{ r: 3.5, fill: '#8b5cf6' }}
                      activeDot={{ r: 5.5, fill: '#3b82f6' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4. Pictorial Share Breakdown Bars */}
            <div className="lg:col-span-5 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col">
              <div className="mb-3">
                <h4 className="text-xs font-bold text-white">
                  Ranked Magnitude Breakdown
                </h4>
                <p className="text-[11px] text-slate-400">
                  Exact values and proportional contribution
                </p>
              </div>

              <div className="space-y-2.5 overflow-y-auto max-h-[210px] pr-1">
                {chartData.slice(0, 8).map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium truncate pr-2">
                        {item.name}
                      </span>
                      <span className="font-mono text-slate-300 tabular-nums shrink-0">
                        {formatFull(item.rawValue)}{' '}
                        <span className="text-slate-500">({item.sharePct.toFixed(1)}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, Math.min(100, item.sharePct))}%`,
                          backgroundColor: COLOR_PALETTE[idx % COLOR_PALETTE.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Single Focused Large Chart View */
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="h-[360px] w-full">
              {activeMode === 'bar' && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 45 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      angle={-22}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompact} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="rawValue" fill="url(#barGradSingle)" radius={[6, 6, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradSingle" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.75} />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              )}

              {activeMode === 'pie' && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={130}
                      innerRadius={60}
                      paddingAngle={3}
                      label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(1)}%)`}
                    >
                      {chartData.map((_, index) => (
                        <Cell
                          key={`single-pie-${index}`}
                          fill={COLOR_PALETTE[index % COLOR_PALETTE.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              )}

              {activeMode === 'trend' && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 45 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      angle={-22}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCompact} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="rawValue"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ fill: '#8b5cf6', r: 5 }}
                      activeDot={{ r: 7, fill: '#3b82f6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
