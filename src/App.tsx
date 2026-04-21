/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  FileBox, 
  Activity, 
  FileText,
  Search,
  Plus,
  RefreshCw,
  LineChart,
  BarChart3,
  PieChart as PieChartIcon,
  Upload,
  MessageSquare,
  ChevronRight
} from 'lucide-react';
import Papa from 'papaparse';
import { getERPInsights } from './services/geminiService';
import { 
  LineChart as ReLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { MOCK_SALES, MOCK_INVENTORY, SaleItem, InventoryItem } from './types';
import { cn } from './lib/utils';

const formatCurrency = (val: number) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

export default function App() {
  const [sales, setSales] = useState<SaleItem[]>(MOCK_SALES);
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'sales'>('overview');
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const newSales: SaleItem[] = results.data.map((row: any) => ({
          date: row.Date || row.date || new Date().toISOString().split('T')[0],
          sku: row.SKU || row.sku || 'UNKNOWN',
          quantity: parseInt(row.Quantity || row.qty || '0'),
          price: parseFloat(row.Price || row.price || '0'),
          revenue: parseFloat(row.Revenue || row.revenue || '0'),
          category: row.Category || row.category || 'General'
        }));
        setSales(prev => [...newSales, ...prev].slice(0, 500));
      }
    });
  };

  const generateInsights = async () => {
    setIsAnalyzing(true);
    const insights = await getERPInsights(sales, inventory);
    if (insights) setAiInsights(insights);
    setIsAnalyzing(false);
  };

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, item) => sum + item.revenue, 0);
    const lowStockItems = inventory.filter(p => p.currentStock <= p.reorderPoint).length;
    const avgOrder = totalRevenue / sales.length;
    
    const dailyRevenue = sales.reduce((acc: any, sale) => {
      acc[sale.date] = (acc[sale.date] || 0) + sale.revenue;
      return acc;
    }, {});

    const chartData = Object.entries(dailyRevenue).map(([date, revenue]) => ({
      date: date.split('-').slice(1).join('/'),
      revenue
    })).sort((a,b) => a.date.localeCompare(b.date));

    return { totalRevenue, lowStockItems, avgOrder, chartData };
  }, [sales, inventory]);

  return (
    <div className="min-h-screen bg-[#020617] text-[#f8fafc] font-sans selection:bg-sky-500/30">
      {/* Sidebar Command Rail - High Tech Aesthetic */}
      <aside className="fixed left-0 top-0 h-full w-20 bg-[#0f172a]/80 backdrop-blur-xl border-r border-sky-500/20 flex flex-col items-center py-8 z-50">
        <div className="w-10 h-10 bg-sky-500/20 border border-sky-500/40 rounded-lg flex items-center justify-center text-sky-400 mb-12 shadow-[0_0_15px_rgba(56,189,248,0.3)]">
          <FileBox size={24} strokeWidth={2.5} />
        </div>
        <nav className="flex flex-col gap-8">
          {[
            { id: 'overview', icon: Activity },
            { id: 'inventory', icon: Package },
            { id: 'sales', icon: LineChart },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "p-3 rounded-xl transition-all duration-300 group relative",
                activeTab === item.id 
                  ? "bg-sky-500/10 text-sky-400" 
                  : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
              )}
            >
              <item.icon size={22} />
              {activeTab === item.id && (
                <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-sky-500 rounded-r-full shadow-[0_0_10px_#38bdf8]" />
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-4">
          <div className="w-8 h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-sky-500 animate-pulse" />
          </div>
          <button className="p-3 text-slate-500 hover:text-sky-400 transition-colors">
            <RefreshCw size={20} />
          </button>
        </div>
      </aside>

      {/* Main Control Panel */}
      <main className="pl-20 min-h-screen">
        {/* Superior Navigation - Translucent Glass */}
        <header className="h-20 bg-[#020617]/50 backdrop-blur-md border-b border-sky-500/10 sticky top-0 flex items-center justify-between px-8 z-40">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <span className="text-sky-400">APEIRON</span> System
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Real-time Operations Intelligence • v4.2.1</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center bg-slate-900/50 rounded-full px-4 py-2 border border-sky-500/10 focus-within:border-sky-500/40 transition-all">
              <Search size={16} className="text-slate-500 mr-2" />
              <input 
                type="text" 
                placeholder="Query Operational Vector..." 
                className="bg-transparent border-none outline-none text-sm w-64 text-slate-300 placeholder:text-slate-600"
              />
            </div>
            <label className="cursor-pointer bg-sky-500/10 border border-sky-500/20 text-sky-400 px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-sky-500/20 transition-all active:scale-95">
              <Upload size={14} /> 
              <span>Import ERP</span>
              <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} />
            </label>
            <div className="bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
              Lead BA / Eng
            </div>
          </div>
        </header>

        <section className="p-8 max-w-[1600px] mx-auto space-y-8">
          {/* Executive KPI Grid - Neon Borders */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard 
              label="Turnover Ratio" 
              value="8.42" 
              trend="+14.2%" 
              trendUp={true}
              icon={TrendingUp}
              color="sky"
            />
            <KPICard 
              label="Forecast Accuracy" 
              value="91.8%" 
              trend="LSTM v2" 
              trendUp={true}
              icon={Activity}
              color="indigo"
            />
            <KPICard 
              label="Capital Optimized" 
              value="$412.5k" 
              trend="Current Cycle" 
              trendUp={true}
              icon={ArrowUpRight}
              color="emerald"
            />
            <KPICard 
              label="System Latency" 
              value="142ms" 
              trend="AWS-L4" 
              trendUp={false}
              icon={RefreshCw}
              color="slate"
              warning={stats.lowStockItems > 0}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sales Landscape Chart - Dark Neumorphism */}
            <div className="lg:col-span-2 bg-[#0f172a]/40 rounded-2xl p-8 border border-sky-500/10 shadow-[inset_0_0_20px_rgba(56,189,248,0.02)]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-sm font-bold text-sky-400 uppercase tracking-widest">Demand Forecast</h2>
                  <p className="text-[10px] font-medium text-slate-500 mt-1 uppercase tracking-wider">7-Day Rolling Cycle</p>
                </div>
                <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800">
                  <button className="px-3 py-1 rounded-md text-[10px] font-black bg-sky-500 text-slate-950 uppercase">Live</button>
                  <button className="px-3 py-1 rounded-md text-[10px] font-black text-slate-500 hover:text-slate-300 uppercase">Hist.</button>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 9, fill: '#64748b', fontWeight: 700}}
                      interval={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 9, fill: '#64748b', fontWeight: 700}} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid rgba(56,189,248,0.2)', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                      itemStyle={{ color: '#38bdf8', fontSize: '12px', fontWeight: 'bold' }}
                      formatter={(val: number) => [formatCurrency(val), 'Level']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#38bdf8" 
                      strokeWidth={2} 
                      fillOpacity={1} 
                      fill="url(#colorRev)" 
                      animationDuration={2000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Insight Engine - Glow Panel */}
            <div className="bg-[#1e293b]/40 rounded-2xl p-8 border border-indigo-500/20 shadow-[inset_0_0_20px_rgba(129,140,248,0.05)] flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-indigo-500/10 rounded-full flex items-center justify-center">
                  <Activity size={16} className="text-indigo-400" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">AI Insight Engine</span>
              </div>
              <h2 className="text-lg font-bold mb-6 text-white uppercase tracking-tight">Next 24h Strategy</h2>
              <div className="space-y-6 flex-1">
                {aiInsights ? (
                  aiInsights.recommendations.map((rec: any, idx: number) => (
                    <InsightItem 
                      key={idx}
                      type={rec.type} 
                      title={rec.title} 
                      desc={rec.desc} 
                    />
                  ))
                ) : (
                  <>
                    <InsightItem 
                      type="CRITICAL" 
                      title="Liquidate SKU-402 (Electronics)" 
                      desc="Excess inventory reaching depreciation threshold. Projecting $12,400 recovery." 
                      status="critical"
                    />
                    <InsightItem 
                      type="MEDIUM" 
                      title="Bulk Buy Zinc Oxide" 
                      desc="Price dip detected in EMEA region. Locking in $4,100 early procurement savings." 
                      status="medium"
                    />
                    <InsightItem 
                      type="MEDIUM" 
                      title="Re-route Shipment Alpha" 
                      desc="Logistics bottleneck at Genoa. Munich route upgrade reduces lead time by 18h." 
                      status="medium"
                    />
                  </>
                )}
              </div>
              <button 
                onClick={generateInsights}
                disabled={isAnalyzing}
                className="mt-8 py-3.5 rounded-xl bg-sky-500/10 border border-sky-500/30 hover:bg-sky-500/20 disabled:opacity-50 transition-all font-black text-[10px] uppercase tracking-[0.2em] text-sky-400 flex items-center justify-center gap-3"
              >
                {isAnalyzing ? <RefreshCw size={14} className="animate-spin" /> : <Activity size={14} />}
                {isAnalyzing ? "Processing..." : "Compute Neural Audit"}
              </button>
            </div>
          </div>

          {/* Context Layer - Business Analyst Insights */}
          <div className="bg-[#0f172a]/20 border border-white/5 rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-4 gap-12">
            <div className="lg:col-span-1">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Business Analyst Context</h4>
              <p className="text-xs leading-relaxed text-slate-400">
                Implementation of <span className="text-slate-200 font-bold">LSTM-based forecasting</span> has reduced safety stock requirements by 18%. This directly impacts the Current Ratio and frees up working capital for R&D expansion.
              </p>
            </div>
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
              <ContextStat label="Inventory Value" value="$1.28M" progress={65} color="sky" />
              <ContextStat label="Operating Margin" value="24.1%" progress={82} color="indigo" />
              <ContextStat label="Supplier Reliability" value="94.8%" progress={94} color="emerald" />
            </div>
          </div>

          {/* Inventory Registry Table - Restored and Themed */}
          <div className="bg-[#0f172a]/30 rounded-2xl border border-sky-500/10 overflow-hidden shadow-[inset_0_0_30px_rgba(56,189,248,0.02)]">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-sky-400 uppercase tracking-widest">Inventory Intelligence</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Current stock vectors and reliability metrics</p>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-slate-400 border border-white/5 rounded-lg hover:bg-white/5 transition-colors uppercase tracking-widest">
                  <FileText size={14} /> Audit Trail
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/30 text-[9px] uppercase font-bold tracking-[0.2em] text-slate-500">
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Designation</th>
                    <th className="px-8 py-4">Category</th>
                    <th className="px-8 py-4">Vector Stock</th>
                    <th className="px-8 py-4">Unit Cost</th>
                    <th className="px-8 py-4">Procurement</th>
                  </tr>
                </thead>
                <tbody className="text-[11px] divide-y divide-white/5">
                  {inventory.map((item) => (
                    <tr key={item.sku} className="hover:bg-sky-500/5 transition-colors">
                      <td className="px-8 py-4">
                        <StatusChip status={item.currentStock <= item.reorderPoint ? 'Critical' : 'Healthy'} />
                      </td>
                      <td className="px-8 py-4">
                        <div className="font-bold text-slate-200">{item.name}</div>
                        <div className="text-[9px] text-slate-600 font-mono tracking-tighter uppercase">{item.sku}</div>
                      </td>
                      <td className="px-8 py-4 text-slate-500 font-bold uppercase tracking-wider">{item.category}</td>
                      <td className="px-8 py-4 font-mono">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-200 font-bold">{item.currentStock}</span>
                          <span className="text-[9px] text-slate-600">LIMIT {item.reorderPoint}</span>
                        </div>
                      </td>
                      <td className="px-8 py-4 font-mono text-slate-400">{formatCurrency(item.unitCost)}</td>
                      <td className="px-8 py-4">
                        {item.currentStock <= item.reorderPoint ? (
                          <button className="text-[9px] font-black text-sky-400 hover:text-sky-300 uppercase tracking-widest flex items-center gap-1 group">
                            INIT_REORDER <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform" />
                          </button>
                        ) : (
                          <span className="text-[9px] text-slate-700 uppercase tracking-widest">Optimized</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function KPICard({ label, value, trend, trendUp, icon: Icon, color, warning }: any) {
  const colors: any = {
    sky: "bg-sky-500/10 border-sky-500/20 text-sky-400",
    indigo: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    slate: "bg-slate-500/10 border-slate-500/20 text-slate-400",
  };

  return (
    <div className={cn(
      "bg-[#0f172a]/60 p-6 rounded-xl border border-sky-500/10 transition-all hover:bg-[#0f172a]/80 group",
      warning && "border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
    )}>
      <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] block mb-4">{label}</span>
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white tracking-tight font-mono">{value}</h3>
        <div className={cn("p-2 rounded-lg border", colors[color])}>
          <Icon size={16} />
        </div>
      </div>
      <div className={cn(
        "mt-4 text-[9px] font-black uppercase tracking-wider flex items-center",
        trendUp ? "text-emerald-400" : "text-slate-500"
      )}>
        {trendUp && <ArrowUpRight size={10} className="mr-1" />}
        {trend}
      </div>
    </div>
  );
}

function InsightItem({ type, title, desc, status }: any) {
  const statusColors: any = {
    critical: "bg-red-500/10 text-red-400 border-red-500/20",
    medium: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    low: "bg-slate-500/10 text-slate-400 border-slate-500/20"
  };

  return (
    <div className="group cursor-pointer">
      <div className="flex items-center gap-3 mb-2">
        <span className={cn("text-[8px] font-black px-2 py-0.5 rounded border", statusColors[status || 'low'])}>{type}</span>
        <div className="h-[1px] flex-1 bg-white/5 group-hover:bg-sky-500/20 transition-colors" />
      </div>
      <h4 className="font-bold text-xs text-slate-200 mb-1 group-hover:text-sky-400 transition-colors">{title}</h4>
      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

function ContextStat({ label, value, progress, color }: any) {
  const barColors: any = {
    sky: "bg-sky-500",
    indigo: "bg-indigo-500",
    emerald: "bg-emerald-500"
  };
  return (
    <div className="border border-white/5 p-4 rounded-xl bg-white/2 cursor-default hover:bg-white/5 transition-colors">
      <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</div>
      <div className="text-lg font-bold text-white mb-3">{value}</div>
      <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-1000", barColors[color])} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function StatusChip({ status }: { status: 'Healthy' | 'Critical' }) {
  return (
    <div className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest border",
      status === 'Healthy' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
    )}>
      {status}
    </div>
  );
}
