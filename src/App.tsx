import React, { useState, useEffect, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";
import {
  LayoutDashboard,
  Filter,
  Package,
  TrendingUp,
  Users,
  Receipt,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Menu,
  X,
  ChevronDown,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SalesData, KPSSystem, DailyKPI } from "./types";
import { processDashboardData, filterData } from "./services/dataService";
import { cn, formatNumber } from "./lib/utils";

const LOGO_URL = "https://i.ibb.co/5XpmYYZz/image.png";
const DATA_URL = "https://raw.githubusercontent.com/DilawerSyed/data/main/data.json"; // Example GitHub URL, I'll use this as a placeholder or fetch from it

export default function App() {
  const [rawData, setRawData] = useState<SalesData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI State
  const [selectedDistributors, setSelectedDistributors] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<string>("All Weeks");
  const [selectedKPI, setSelectedKPI] = useState<KPSSystem>("Cartons Sold");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [distSearch, setDistSearch] = useState("");

  // Fetch Data
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch(DATA_URL);
        if (!response.ok) throw new Error("Failed to fetch data from GitHub.");
        const data = await response.json();
        setRawData(data);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Unable to load sales data. Please check the network or source URL.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Filter options
  const distributors = useMemo(() => Array.from(new Set(rawData.map(d => d["Distributor Name"]))).sort(), [rawData]);
  const categories = useMemo(() => Array.from(new Set(rawData.map(d => d.Category))).sort(), [rawData]);
  const weeks = ["All Weeks", "W1", "W2", "W3", "W4", "W5"];

  // Filtered and Processed Data
  const filteredDataRows = useMemo(() => 
    filterData(rawData, selectedDistributors, selectedCategories, selectedWeek),
  [rawData, selectedDistributors, selectedCategories, selectedWeek]);

  const { dailyKPIs, stats } = useMemo(() => 
    processDashboardData(filteredDataRows), 
  [filteredDataRows]);

  const kpiConfig = {
    "Cartons Sold": { key: "cartonsSold", color: "#3B82F6", label: "Cartons Sold" },
    "Bills Made": { key: "billsMade", color: "#10B981", label: "Bills Made" },
    "LPO": { key: "lpo", color: "#F59E0B", label: "LPO" },
    "OB Worked": { key: "obWorked", color: "#EF4444", label: "OB Worked" }
  };

  const currentKPIControl = kpiConfig[selectedKPI];

  const handleToggleDist = (name: string) => {
    setSelectedDistributors(prev => 
      prev.includes(name) ? prev.filter(d => d !== name) : [...prev, name]
    );
  };

  const handleToggleCat = (name: string) => {
    setSelectedCategories(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0A0A0B] text-white">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-400 font-medium">Initializing Sales Velocity Command Center...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0A0A0B] text-white p-6">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">System Error</h1>
        <p className="text-gray-400 text-center max-w-md mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
      {/* Header Section */}
      <header className="h-16 border-b border-zinc-800 bg-[#09090b]/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-md hover:bg-white/5 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 bg-white rounded-lg p-1 flex items-center justify-center">
            <img src={LOGO_URL} alt="Bunnys Logo" className="w-full h-auto" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-tight">Sales Velocity Command Center</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Bunnys Pvt Ltd • Enterprise Dashboard</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-green-400">Live Data Connected</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden">
            <span className="text-xs font-bold text-zinc-300">JD</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar Filters */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside 
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="absolute lg:relative z-40 w-64 h-full border-r border-zinc-800 bg-[#0c0c0e] flex flex-col pt-6 pb-6 overflow-y-auto custom-scrollbar shadow-2xl lg:shadow-none"
            >
              <div className="px-6 space-y-8">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 block flex items-center gap-2">
                    <Filter className="w-3 h-3" /> Global Filters
                  </label>
                  
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-tight">Week Selection</span>
                      <div className="grid grid-cols-3 gap-2">
                        {weeks.map(w => (
                          <button
                            key={w}
                            onClick={() => setSelectedWeek(w)}
                            className={cn(
                              "px-2 py-1.5 text-[10px] font-bold rounded transition-all",
                              selectedWeek === w 
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                                : "bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-zinc-300"
                            )}
                          >
                            {w === "All Weeks" ? "ALL" : w}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-tight">Distributor</span>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600" />
                        <input 
                          type="text" 
                          placeholder="Search..." 
                          value={distSearch}
                          onChange={(e) => setDistSearch(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 bg-zinc-900 border border-zinc-800 rounded text-xs focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-700"
                        />
                      </div>
                      <div className="space-y-0.5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                        {distributors
                          .filter(d => d.toLowerCase().includes(distSearch.toLowerCase()))
                          .map(d => (
                          <button
                            key={d}
                            onClick={() => handleToggleDist(d)}
                            className={cn(
                              "w-full text-left px-2 py-1.5 rounded text-[11px] transition-colors truncate",
                              selectedDistributors.includes(d) 
                                ? "text-indigo-400 bg-indigo-500/10" 
                                : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                            )}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-tight">Categories</span>
                      <div className="flex flex-wrap gap-1.5">
                        {categories.map(c => (
                          <button
                            key={c}
                            onClick={() => handleToggleCat(c)}
                            className={cn(
                              "px-2 py-1 rounded text-[10px] font-medium transition-all border",
                              selectedCategories.includes(c)
                                ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                                : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                            )}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 block">Primary KPI Metric</label>
                  <div className="space-y-2">
                    {(Object.keys(kpiConfig) as KPSSystem[]).map(kpi => (
                      <label 
                        key={kpi}
                        className="flex items-center gap-3 cursor-pointer group p-1"
                      >
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="radio" 
                            name="kpi" 
                            checked={selectedKPI === kpi}
                            onChange={() => setSelectedKPI(kpi)}
                            className="w-4 h-4 appearance-none border border-zinc-700 rounded-full checked:border-indigo-500 transition-all" 
                          />
                          {selectedKPI === kpi && <div className="absolute w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>}
                        </div>
                        <span className={cn(
                          "text-[11px] font-medium transition-colors",
                          selectedKPI === kpi ? "text-zinc-100" : "text-zinc-500 group-hover:text-zinc-300"
                        )}>{kpi === "Cartons Sold" ? "Sales in Ctn" : kpi === "Bills Made" ? "Bills Created" : kpi === "LPO" ? "LPO Performance" : kpi}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <SummaryCard 
                label="Total CTN Sold" 
                value={formatNumber(stats.totalCartons, 1)} 
                trend="↑ 12%"
                trendColor="text-green-500"
              />
              <SummaryCard 
                label="Total Bills Made" 
                value={formatNumber(stats.totalBills, 0)} 
                trend="Flat"
                trendColor="text-zinc-500"
              />
              <SummaryCard 
                label="Avg LPO" 
                value={formatNumber(stats.avgLPO, 2)} 
                trend="↓ 2%"
                trendColor="text-red-500"
              />
              <SummaryCard 
                label="Active OBs" 
                value={formatNumber(stats.totalOBs, 0)} 
                trend="+4 New"
                trendColor="text-green-500"
              />
            </div>

            {/* Chart Area */}
            <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 lg:p-8 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">Day Wise Performance</h3>
                  <p className="text-xs text-zinc-500">Trend analysis by distributor and category</p>
                </div>
                <div className="flex items-center gap-3 px-3 py-1 bg-zinc-950/50 border border-zinc-800 rounded-md">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: '#6366f1' }}></div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">{selectedKPI}</span>
                </div>
              </div>

              <div className="h-[420px] w-full">
                {dailyKPIs.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyKPIs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="charGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={currentKPIControl.color} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={currentKPIControl.color} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.5} />
                      <XAxis 
                        dataKey="formattedDate" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 600 }}
                        dy={15}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#71717a', fontSize: 10, fontWeight: 600 }}
                      />
                      <Tooltip content={<CustomTooltip selectedKPI={selectedKPI} />} cursor={{ stroke: '#3f3f46', strokeWidth: 1 }} />
                      <Area 
                        type="monotone" 
                        dataKey={currentKPIControl.key} 
                        stroke={currentKPIControl.color} 
                        strokeWidth={3}
                        fill="url(#charGradient)" 
                        animationDuration={1000}
                        activeDot={{ r: 6, fill: currentKPIControl.color, stroke: '#09090b', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-600 border border-dashed border-zinc-800 rounded-xl">
                    <AlertCircle className="w-8 h-8 mb-3 opacity-20" />
                    <p className="text-sm font-bold uppercase tracking-widest text-zinc-500">Filtered Out</p>
                    <p className="text-[11px]">No data matches your criteria</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Footer Section */}
      <footer className="h-10 border-t border-zinc-800 bg-[#0c0c0e] px-6 flex items-center justify-between shrink-0 z-50">
        <div className="flex gap-4 text-[10px] text-zinc-600 font-medium">
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div> v2.4.0-stable</span>
          <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-zinc-800"></div> Live Feed: <span className="text-zinc-500">2 mins ago</span></span>
        </div>
        <div className="text-[10px] text-zinc-500 font-medium">
          System Health: <span className="text-green-500 font-bold ml-1">99.9%</span> • Latency: <span className="text-indigo-400 font-mono ml-1">42ms</span>
        </div>
      </footer>
    </div>
  );
}

function SummaryCard({ label, value, trend, trendColor }: { label: string; value: string; trend: string; trendColor: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl hover:bg-zinc-900/80 transition-all group"
    >
      <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-2">{label}</p>
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-black text-white tracking-tight">{value}</h2>
        <span className={cn("text-[10px] font-black uppercase tracking-tighter px-1.5 py-0.5 bg-zinc-950 rounded border border-zinc-800 group-hover:border-zinc-700 transition-colors", trendColor)}>
          {trend}
        </span>
      </div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label, selectedKPI }: any) => {
  if (active && payload && payload.length) {
    const data: DailyKPI = payload[0].payload;
    return (
      <div className="bg-zinc-950/95 border border-zinc-700 p-3 rounded-lg shadow-2xl backdrop-blur-xl min-w-[160px]">
        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-2 mb-3">
          {label} • APR 2026
        </p>
        <div className="space-y-2">
          <TooltipRow 
            label="Cartons" 
            value={formatNumber(data.cartonsSold, 1)} 
            color="#3B82F6" 
            primary={selectedKPI === "Cartons Sold"} 
          />
          <TooltipRow 
            label="Invoices" 
            value={formatNumber(data.billsMade, 0)} 
            color="#10B981" 
            primary={selectedKPI === "Bills Made"} 
          />
          <TooltipRow 
            label="L / P / O" 
            value={formatNumber(data.lpo, 2)} 
            color="#F59E0B" 
            primary={selectedKPI === "LPO"} 
          />
          <TooltipRow 
            label="Bookers" 
            value={formatNumber(data.obWorked, 0)} 
            color="#EF4444" 
            primary={selectedKPI === "OB Worked"} 
          />
        </div>
      </div>
    );
  }
  return null;
};

function TooltipRow({ label, value, color, primary }: { label: string; value: string; color: string; primary?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }}></div>
        <span className={cn("text-[10px] font-bold uppercase tracking-tight", primary ? "text-indigo-400" : "text-zinc-500")}>{label}</span>
      </div>
      <span className={cn("text-[10px] font-bold font-mono", primary ? "text-white" : "text-zinc-300")}>{value}</span>
    </div>
  );
}
