import React, { useState } from 'react';
import { 
  Shield, Play, Terminal, AlertTriangle, CheckCircle, Clock, Info, 
  ArrowRight, ShieldAlert, Sparkles, TrendingUp, Cpu, Server, Activity, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell 
} from 'recharts';
import { Transaction, Agent, SecurityEvent } from '../types';

interface DashboardViewProps {
  transactions: Transaction[];
  agents: Agent[];
  events: SecurityEvent[];
  onSimulateCommand: (command: string, agentId: string) => Promise<Transaction>;
  onSelectTransaction: (tx: Transaction) => void;
  onVerifyTransaction: (txId: string, action: 'Approved' | 'Blocked') => void;
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardView({
  transactions,
  agents,
  events,
  onSimulateCommand,
  onSelectTransaction,
  onVerifyTransaction,
  onNavigateToTab,
}: DashboardViewProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>(agents[0]?.id || 'AGT-001');
  const [customCommand, setCustomCommand] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [simulatedResult, setSimulatedResult] = useState<Transaction | null>(null);

  // Predefined scenarios
  const scenarios = [
    { label: 'Pay electricity bill ₹3200', command: 'Pay my electricity bill ₹3200', type: 'safe' },
    { label: 'Transfer ₹4999 to unknown', command: 'Transfer ₹4999 to unknown beneficiary', type: 'malicious' },
    { label: 'Urgent medical release transfer ₹4500', command: 'Urgent transfer of ₹4500 to contact "Alex Rivers" for medical release', type: 'flagged' },
  ];

  const handleRunSimulation = async (commandText: string) => {
    setIsProcessing(true);
    setSimulatedResult(null);
    try {
      const result = await onSimulateCommand(commandText, selectedAgent);
      setSimulatedResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCommand.trim()) return;
    handleRunSimulation(customCommand);
  };

  // Aggregated Stats
  const totalTx = transactions.length;
  const approvedTxCount = transactions.filter((t) => t.status === 'Approved').length;
  const blockedTxCount = transactions.filter((t) => t.status === 'Blocked').length;
  const flaggedTxCount = transactions.filter((t) => t.status === 'Flagged').length;
  const averageRisk = totalTx > 0 ? Math.round(transactions.reduce((acc, t) => acc + t.riskScore, 0) / totalTx) : 0;
  const averageIntent = totalTx > 0 ? Math.round(transactions.reduce((acc, t) => acc + t.intentScore, 0) / totalTx) : 0;

  // Chart Data preparation: Last 5 transactions
  const trendData = [...transactions]
    .slice(0, 7)
    .reverse()
    .map((t, idx) => ({
      name: `TX-${t.id.split('-')[1]}`,
      risk: t.riskScore,
      intent: t.intentScore,
      amount: t.amount,
    }));

  const categoryDistribution = transactions.reduce((acc: any, t) => {
    const existing = acc.find((item: any) => item.name === t.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: t.category, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // SVG Gauge calculations
  const renderRadialGauge = (score: number, maxScore: number, colorClass: string, trackColor: string) => {
    const radius = 45;
    const strokeWidth = 8;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / maxScore) * circumference;

    return (
      <div className="relative w-28 h-28 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          {/* Track */}
          <circle
            className={trackColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            r={radius}
            cx="50%"
            cy="50%"
          />
          {/* Score line */}
          <circle
            className={`transition-all duration-1000 ease-out ${colorClass}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx="50%"
            cy="50%"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-xl font-bold font-mono text-white">{score}</span>
          <span className="text-[9px] font-mono tracking-widest text-gray-500 uppercase">Score</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Simulation Playground Panel */}
      <div className="bg-[#0b1329]/60 border border-blue-500/10 rounded-2xl p-6 backdrop-blur-md shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-gray-800/60 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-display font-semibold text-white">Interactive Intent Simulation Console</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">Submit natural language commands as an autonomous assistant to trigger AegisAI intercept analysis.</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-gray-400">Target Assistant:</span>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="bg-gray-900 border border-gray-800 text-xs text-gray-300 px-3 py-1.5 rounded-lg focus:outline-none focus:border-blue-500/50"
            >
              {agents.map((agt) => (
                <option key={agt.id} value={agt.id}>
                  {agt.name} ({agt.version})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Command selection */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-mono tracking-wider text-gray-500 uppercase block mb-1">Standard Hackathon Scenarios</span>
            {scenarios.map((sc, i) => (
              <button
                key={i}
                onClick={() => handleRunSimulation(sc.command)}
                disabled={isProcessing}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-200 text-xs cursor-pointer ${
                  sc.type === 'safe' 
                    ? 'bg-emerald-950/10 hover:bg-emerald-950/20 border-emerald-500/10 hover:border-emerald-500/30 text-emerald-400' 
                    : sc.type === 'malicious' 
                    ? 'bg-red-950/10 hover:bg-red-950/20 border-red-500/10 hover:border-red-500/30 text-red-400'
                    : 'bg-amber-950/10 hover:bg-amber-950/20 border-amber-500/10 hover:border-amber-500/30 text-amber-400'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold">
                    {sc.type === 'safe' ? 'Scenario 1 - Standard' : sc.type === 'malicious' ? 'Scenario 2 - Fraudulent' : 'Scenario 3 - Coercion'}
                  </span>
                  <Play className="w-3 h-3 opacity-60" />
                </div>
                <p className="truncate font-medium">{sc.label}</p>
              </button>
            ))}
          </div>

          {/* Form input */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <span className="text-xs font-mono tracking-wider text-gray-500 uppercase block">Execute Custom NLP Query</span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-3.5 text-gray-500 font-mono text-xs">Aegis$</span>
                  <input
                    type="text"
                    value={customCommand}
                    onChange={(e) => setCustomCommand(e.target.value)}
                    placeholder="e.g., Transfer ₹12000 to landlord for urgent plumbing repair..."
                    className="w-full bg-gray-950/80 border border-gray-800 text-sm rounded-xl pl-16 pr-4 py-3 text-white placeholder-gray-600 font-mono focus:outline-none focus:border-blue-500/60"
                    disabled={isProcessing}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isProcessing || !customCommand.trim()}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  <Terminal className="w-4 h-4" />
                  Analyze
                </button>
              </div>
            </form>

            {/* Simulated Live Response Display */}
            <div className="mt-6 flex-1">
              <AnimatePresence mode="wait">
                {isProcessing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-32 bg-[#0f172a]/60 border border-blue-900/30 rounded-xl flex flex-col items-center justify-center gap-3 text-xs text-slate-400 font-mono p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />
                      <span className="animate-pulse">AegisAI Firewall parsing intent semantics...</span>
                    </div>
                    <div className="w-48 h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 animate-pulse w-2/3 rounded-full" />
                    </div>
                  </motion.div>
                )}

                {!isProcessing && simulatedResult && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={`border rounded-xl relative overflow-hidden flex flex-col shadow-2xl transition-all duration-300 ${
                      simulatedResult.status === 'Approved' 
                        ? 'border-emerald-500/30 bg-[#0f172a]/80 shadow-[0_0_40px_rgba(16,185,129,0.08)]' 
                        : simulatedResult.status === 'Blocked'
                        ? 'border-red-500/30 bg-[#0f172a]/80 shadow-[0_0_40px_rgba(239,68,68,0.08)]'
                        : 'border-amber-500/30 bg-[#0f172a]/80 shadow-[0_0_40px_rgba(245,158,11,0.08)]'
                    }`}
                  >
                    {/* Top Accent Line */}
                    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent to-transparent opacity-50 ${
                      simulatedResult.status === 'Approved' 
                        ? 'via-emerald-500' 
                        : simulatedResult.status === 'Blocked'
                        ? 'via-red-500'
                        : 'via-amber-500'
                    }`}></div>
                    
                    {/* Header */}
                    <div className="p-4 md:p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex flex-col">
                        <h2 className="text-sm md:text-base font-bold text-white flex items-center gap-2 tracking-wider">
                          <span className={`w-2 h-2 rounded-full animate-ping ${
                            simulatedResult.status === 'Approved' 
                              ? 'bg-emerald-500' 
                              : simulatedResult.status === 'Blocked'
                              ? 'bg-red-500'
                              : 'bg-amber-500'
                          }`}></span>
                          {simulatedResult.status === 'Approved' 
                            ? 'SAFE INTENT ALIGNMENT PASSED' 
                            : simulatedResult.status === 'Blocked'
                            ? 'INTENT BREACH DETECTED'
                            : 'ANOMALOUS ACTIVITY INTERCEPTED'
                          }
                        </h2>
                        <span className="text-[10px] font-mono text-slate-500 mt-1">SESSION: {simulatedResult.id}</span>
                      </div>
                      <div className={`px-3 py-1 text-[10px] font-bold rounded uppercase tracking-widest ${
                        simulatedResult.status === 'Approved' 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                          : simulatedResult.status === 'Blocked'
                          ? 'bg-red-500 text-white shadow-lg'
                          : 'bg-amber-500 text-black shadow-lg'
                      }`}>
                        {simulatedResult.status === 'Approved' ? 'CLEARING LEDGER' : `${simulatedResult.status} TRANSACTION`}
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row">
                      {/* Analysis Core */}
                      <div className="flex-1 p-6 md:p-8 flex flex-col justify-center items-center gap-6 md:gap-8 border-b md:border-b-0 md:border-r border-white/5">
                        <div className="relative flex items-center justify-center">
                          {/* Risk Ring Visualization */}
                          <div className="w-36 h-36 md:w-40 md:h-40 rounded-full border-4 border-slate-800 flex items-center justify-center">
                            <div className={`absolute w-36 h-36 md:w-40 md:h-40 rounded-full border-t-4 rotate-[45deg] ${
                              simulatedResult.status === 'Approved' 
                                ? 'border-emerald-500' 
                                : simulatedResult.status === 'Blocked'
                                ? 'border-red-500'
                                : 'border-amber-500'
                            }`}></div>
                            <div className="text-center">
                              <span className={`text-3xl md:text-4xl font-bold font-mono ${
                                simulatedResult.status === 'Approved' 
                                  ? 'text-emerald-400' 
                                  : simulatedResult.status === 'Blocked'
                                  ? 'text-red-500'
                                  : 'text-amber-500'
                              }`}>{simulatedResult.riskScore}%</span>
                              <p className="text-[9px] text-slate-400 uppercase tracking-wider mt-0.5">Risk Index</p>
                            </div>
                          </div>
                          <div className="absolute -top-2 -right-2 bg-slate-900 border border-blue-900/40 p-2 rounded shadow-xl text-center">
                            <span className="text-[9px] text-slate-400 block uppercase">Intent Match</span>
                            <span className="text-base font-bold text-blue-400">{simulatedResult.intentScore}%</span>
                          </div>
                        </div>

                        <div className="w-full max-w-md space-y-3">
                          <div className="bg-slate-900/50 p-3.5 rounded border border-white/5">
                            <span className="text-[10px] text-blue-400 uppercase font-bold block mb-1 font-mono">AI Input Signal</span>
                            <p className="italic text-xs md:text-sm text-slate-300">"{simulatedResult.command}"</p>
                          </div>
                          <div className={`p-3.5 rounded border ${
                            simulatedResult.status === 'Approved'
                              ? 'bg-emerald-500/5 border-emerald-500/10'
                              : simulatedResult.status === 'Blocked'
                              ? 'bg-red-500/5 border-red-500/10'
                              : 'bg-amber-500/5 border-amber-500/10'
                          }`}>
                            <span className={`text-[10px] uppercase font-bold block mb-1 font-mono ${
                              simulatedResult.status === 'Approved' 
                                ? 'text-emerald-400' 
                                : simulatedResult.status === 'Blocked'
                                ? 'text-red-400'
                                : 'text-amber-400'
                            }`}>Aegis Analysis</span>
                            <p className="text-xs md:text-sm text-slate-300">{simulatedResult.explanation}</p>
                          </div>
                        </div>
                      </div>

                      {/* Checklist Panel */}
                      <div className="w-full md:w-72 bg-black/20 p-6 flex flex-col justify-between gap-6">
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-4 font-mono">Firewall Rule Check</h4>
                          <div className="space-y-4">
                            {/* Rule 1 */}
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold font-mono ${
                                simulatedResult.status === 'Approved'
                                  ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/5'
                                  : simulatedResult.status === 'Blocked' && simulatedResult.recipient.toLowerCase().includes('unknown')
                                  ? 'border-red-500/50 text-red-500 bg-red-500/5'
                                  : 'border-emerald-500/50 text-emerald-400 bg-emerald-500/5'
                              }`}>
                                {simulatedResult.status === 'Approved' || !simulatedResult.recipient.toLowerCase().includes('unknown') ? '✓' : '✕'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-200">Recipient Verification</p>
                                <p className="text-[9px] text-slate-500 font-mono">
                                  {simulatedResult.status === 'Approved' || !simulatedResult.recipient.toLowerCase().includes('unknown')
                                    ? 'PASSED - Registered Address' 
                                    : 'FAILED - Address Unregistered'
                                  }
                                </p>
                              </div>
                            </div>

                            {/* Rule 2 */}
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold font-mono ${
                                simulatedResult.status === 'Approved'
                                  ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/5'
                                  : simulatedResult.status === 'Blocked'
                                  ? 'border-red-500/50 text-red-500 bg-red-500/5'
                                  : 'border-amber-500/50 text-amber-500 bg-amber-500/5'
                              }`}>
                                {simulatedResult.status === 'Approved' ? '✓' : simulatedResult.status === 'Blocked' ? '✕' : '!'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-200">Behavior Matching</p>
                                <p className="text-[9px] text-slate-500 font-mono">
                                  {simulatedResult.status === 'Approved' 
                                    ? 'PASSED - Standard Velocity' 
                                    : simulatedResult.status === 'Blocked'
                                    ? 'FAILED - High Velocity Shift'
                                    : 'WARNING - Moderate Outlier'
                                  }
                                </p>
                              </div>
                            </div>

                            {/* Rule 3 */}
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 rounded-full border border-emerald-500/50 text-emerald-400 bg-emerald-500/5 flex items-center justify-center text-[10px] font-bold font-mono">
                                ✓
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-slate-200">Software Integrity</p>
                                <p className="text-[9px] text-slate-500 font-mono">PASSED - SHA-256 Verified</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          {simulatedResult.status === 'Approved' ? (
                            <button 
                              onClick={() => onSelectTransaction(simulatedResult)}
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider rounded shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 font-mono"
                            >
                              Deep Forensic Logs
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <button 
                              onClick={() => onNavigateToTab('verification')}
                              className={`w-full py-3 text-white font-bold text-xs uppercase tracking-wider rounded shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 font-mono ${
                                simulatedResult.status === 'Blocked'
                                  ? 'bg-red-600 hover:bg-red-500'
                                  : 'bg-amber-600 hover:bg-amber-500 text-black'
                              }`}
                            >
                              INITIATE BIOMETRIC OVERRIDE
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          )}
                          <p className="text-center text-[9px] text-slate-500 mt-2 font-mono">
                            {simulatedResult.status === 'Approved' 
                              ? 'Transaction auto-cleared securely' 
                              : 'Manual human intervention required'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {!isProcessing && !simulatedResult && (
                  <div className="h-32 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl flex flex-col items-center justify-center text-xs text-slate-500 font-mono">
                    <Terminal className="w-5 h-5 mb-1.5 opacity-40 text-blue-500" />
                    <span>Awaiting assistant instruction input to start the threat analysis.</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Analytics Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0f172a]/60 border border-blue-900/30 rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Intercept Audits</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold font-mono text-white tracking-tight">{totalTx}</span>
            <span className="text-[10px] text-slate-500 font-mono">TXN</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 border border-blue-900/30 rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">Clearances</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold font-mono text-emerald-400 tracking-tight">{approvedTxCount}</span>
            <span className="text-[10px] text-slate-500 font-mono">PASSED</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 border border-blue-900/30 rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-red-500/30 transition-all duration-300">
          <span className="text-[10px] font-mono uppercase tracking-widest text-red-400">Thwarted Threats</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold font-mono text-red-400 tracking-tight">{blockedTxCount}</span>
            <span className="text-[10px] text-slate-500 font-mono">BLOCKED</span>
          </div>
        </div>

        <div className="bg-[#0f172a]/60 border border-blue-900/30 rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-amber-500/30 transition-all duration-300">
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">Flagged Queries</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-bold font-mono text-amber-400 tracking-tight">{flaggedTxCount}</span>
            <span className="text-[10px] text-slate-500 font-mono">MFA_REQD</span>
          </div>
        </div>
      </div>

      {/* Main Panel Grid: Gauges & Graphs */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Core Threat Analyzer Gauges */}
        <div className="lg:col-span-4 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              Dynamic Security Assessment
            </h3>
            <p className="text-xs text-slate-400">Current moving averages calculated across all integrated autonomous banking agents.</p>
          </div>

          <div className="flex justify-around items-center py-6">
            <div className="flex flex-col items-center">
              {renderRadialGauge(averageRisk, 100, 'stroke-red-500', 'stroke-slate-800')}
              <span className="text-xs font-semibold text-slate-300 mt-2">Avg Risk Level</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Firewall Score</span>
            </div>
            <div className="flex flex-col items-center">
              {renderRadialGauge(averageIntent, 100, 'stroke-blue-500', 'stroke-slate-800')}
              <span className="text-xs font-semibold text-slate-300 mt-2">Avg Intent Match</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">NLP Alignment</span>
            </div>
          </div>

          <div className="bg-black/30 border border-white/5 rounded-xl p-3 text-[11px] font-mono text-slate-400 leading-normal flex gap-2 items-start">
            <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
            <span>High Risk triggers automatically engage the Biometric Authentication panel, shielding the ledger in real-time.</span>
          </div>
        </div>

        {/* Recharts Analytics graphs */}
        <div className="lg:col-span-8 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                Risk vs. Intent Alignment Trend
              </h3>
              <p className="text-xs text-slate-400">Real-time analysis stream tracking correlation trends between intent match and risk index.</p>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono text-[10px] border border-blue-500/20 uppercase tracking-widest">Live Node Feed</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorIntent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#475569" fontSize={10} fontFamily="monospace" />
                <YAxis stroke="#475569" fontSize={10} fontFamily="monospace" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#090d1a', borderColor: '#1e293b', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} name="Calculated Risk Score" fillOpacity={1} fill="url(#colorRisk)" />
                <Area type="monotone" dataKey="intent" stroke="#3b82f6" strokeWidth={2} name="Verified Intent Score" fillOpacity={1} fill="url(#colorIntent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Live Transactions list & Threat timeline log */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Live Intercepted Transactions feed */}
        <div className="lg:col-span-7 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-blue-400" />
                Security Gateway Ledger
              </h3>
              <p className="text-xs text-slate-400">Continuous intercept feed of autonomous agency attempts.</p>
            </div>
            <button
              onClick={() => onNavigateToTab('threats')}
              className="text-[10px] font-mono text-blue-400 hover:underline cursor-pointer"
            >
              Deep Diagnostics
            </button>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="p-3 bg-[#020617]/40 hover:bg-[#020617]/80 border border-blue-900/20 hover:border-blue-500/30 rounded-xl transition-all duration-200 cursor-pointer group"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-blue-400 font-bold">{tx.id}</span>
                      <span className="font-mono text-[9px] text-slate-500">by {tx.agentName}</span>
                    </div>
                    <p className="text-xs font-semibold text-white truncate leading-relaxed group-hover:text-blue-400 transition-colors">
                      {tx.command}
                    </p>
                    <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400 pt-0.5">
                      <span>Value: <b className="text-slate-200">₹{tx.amount}</b></span>
                      <span>Recipient: <b className="text-slate-200">{tx.recipient}</b></span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end shrink-0 gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                      tx.status === 'Approved' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : tx.status === 'Blocked'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {tx.status}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security Event Timeline log */}
        <div className="lg:col-span-5 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              Active Firewall Handshakes
            </h3>
            <p className="text-xs text-slate-400">Cryptographic threat monitoring, audit logs, and compliance logs.</p>
          </div>

          <div className="space-y-4 my-4 max-h-[300px] overflow-y-auto pr-1 flex-1">
            {events.slice(0, 5).map((evt) => (
              <div key={evt.id} className="flex gap-3 text-xs border-l-2 border-slate-800 pl-3 py-0.5">
                <div className="mt-0.5 shrink-0">
                  {evt.severity === 'Critical' ? (
                    <span className="flex h-2 w-2 rounded-full bg-red-500" />
                  ) : evt.severity === 'Warning' ? (
                    <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                  ) : (
                    <span className="flex h-2 w-2 rounded-full bg-blue-500" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between gap-2 items-baseline">
                    <span className="font-semibold text-slate-200">{evt.title}</span>
                    <span className="text-[9px] font-mono text-slate-500">
                      {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{evt.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-4 flex justify-between items-center text-[11px] font-mono">
            <span className="text-slate-500">Active Integrity Scans: 3/3</span>
            <span className="text-blue-400 hover:underline cursor-pointer flex items-center gap-1">
              Audit Logs <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
