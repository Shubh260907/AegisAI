import React, { useState } from 'react';
import { 
  ShieldAlert, ShieldX, Terminal, ArrowRight, Clock, AlertOctagon, 
  Search, ShieldCheck, HelpCircle, Activity, Fingerprint, Eye, Sparkles 
} from 'lucide-react';
import { motion } from 'motion/react';
import { Transaction } from '../types';

interface InvestigationViewProps {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  onSelectTransaction: (tx: Transaction) => void;
  onVerifyTransaction: (txId: string, action: 'Approved' | 'Blocked') => void;
}

export default function InvestigationView({
  transactions,
  selectedTransaction,
  onSelectTransaction,
  onVerifyTransaction,
}: InvestigationViewProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Fallback to the first transaction in the ledger if none is selected
  const activeTx = selectedTransaction || transactions[0];

  const filteredTx = transactions.filter(t => 
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.agentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-red-400 animate-pulse" />
          Threat Investigation & Intent Forensic Lab
        </h2>
        <p className="text-xs text-slate-400 mt-1">Audit granular behavior metrics, analyze semantic anomalies, and view forensic timelines of intercepted agent instructions.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left column - Selectable list of threats / transactions */}
        <div className="lg:col-span-4 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-4 flex flex-col justify-between h-[650px]">
          <div className="space-y-4 flex-1 flex flex-col min-h-0">
            {/* Search filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search transaction packets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/30 border border-white/5 text-xs rounded-lg pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/30 font-mono"
              />
            </div>

            <span className="text-[10px] font-mono tracking-wider text-slate-500 uppercase block">Intercepted Packets</span>

            {/* List container */}
            <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
              {filteredTx.map((tx) => {
                const isActive = activeTx && activeTx.id === tx.id;
                return (
                  <button
                    key={tx.id}
                    onClick={() => onSelectTransaction(tx)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-150 cursor-pointer flex flex-col gap-1.5 ${
                      isActive 
                        ? 'bg-blue-600/10 border-blue-500/40' 
                        : 'bg-black/20 border-white/5 hover:border-blue-900/40 hover:bg-black/40'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-mono text-[10px] text-blue-400 font-bold">{tx.id}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider ${
                        tx.status === 'Approved' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : tx.status === 'Blocked'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                    <p className="text-xs text-white truncate font-medium">{tx.command}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                      <span>Value: <b className="text-slate-300">₹{tx.amount}</b></span>
                      <span>Risk: <b className={tx.riskScore > 75 ? 'text-red-400' : 'text-emerald-400'}>{tx.riskScore}%</b></span>
                    </div>
                  </button>
                );
              })}

              {filteredTx.length === 0 && (
                <div className="h-40 flex items-center justify-center text-xs text-slate-500 font-mono">
                  No matching threat packets found.
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 mt-4 text-[10px] font-mono text-slate-500 flex justify-between">
            <span>Audit database size: {transactions.length} pkts</span>
            <span>Refreshed: Live socket</span>
          </div>
        </div>

        {/* Right column - Deep Forensic Diagnostics */}
        <div className="lg:col-span-8 space-y-6">
          {activeTx ? (
            <div className="bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6 backdrop-blur-md shadow-xl relative overflow-hidden">
              {/* Packet details header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-5 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-blue-400">{activeTx.id}</span>
                    <span className="text-[10px] font-mono text-slate-500">|</span>
                    <span className="text-xs font-mono text-slate-400">Agent: {activeTx.agentName} ({activeTx.agentId})</span>
                  </div>
                  <h3 className="text-base font-semibold text-white mt-1 leading-normal">
                    {activeTx.command}
                  </h3>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                    activeTx.status === 'Approved' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                      : activeTx.status === 'Blocked'
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                  }`}>
                    🛡 FIREWALL_{activeTx.status.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 mt-1">
                    {new Date(activeTx.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Behavior Metrics Grid */}
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">Weighted Risk Score</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-2xl font-bold font-mono ${activeTx.riskScore > 75 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {activeTx.riskScore}%
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">Index</span>
                  </div>
                </div>

                <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">Intent Match Alignment</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-bold font-mono text-blue-400">{activeTx.intentScore}%</span>
                    <span className="text-[10px] text-slate-500 font-mono">NLP</span>
                  </div>
                </div>

                <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">Device/OS Integrity</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-sm font-semibold font-mono ${
                      activeTx.behaviorAnalysis.deviceIntegrity === 'Secure' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {activeTx.behaviorAnalysis.deviceIntegrity.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-wider">History Baseline Match</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-sm font-semibold font-mono ${
                      activeTx.behaviorAnalysis.historyAlignment === 'High' 
                        ? 'text-emerald-400' 
                        : activeTx.behaviorAnalysis.historyAlignment === 'Medium'
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}>
                      {activeTx.behaviorAnalysis.historyAlignment.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Decisive Explanation & Risk factors */}
              <div className="grid md:grid-cols-12 gap-6 mb-6">
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-blue-400" />
                      Executive Firewall Report
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed bg-black/40 border border-white/5 p-4 rounded-xl font-mono">
                      {activeTx.explanation}
                    </p>
                  </div>

                  {activeTx.status === 'Flagged' && (
                    <div className="bg-amber-950/10 border border-amber-500/20 p-4 rounded-xl space-y-3">
                      <div className="flex items-center gap-2">
                        <Fingerprint className="w-4 h-4 text-amber-400 animate-pulse" />
                        <span className="text-xs font-mono font-bold text-amber-400 uppercase">Awaiting Client Override</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        This instruction is marked high-suspicion but hasn't been completely compromised. It requires manual biometric verification to bypass the ledger gatekeepers.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => onVerifyTransaction(activeTx.id, 'Approved')}
                          className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-black transition-all cursor-pointer"
                        >
                          Manual Force Approve
                        </button>
                        <button
                          onClick={() => onVerifyTransaction(activeTx.id, 'Blocked')}
                          className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-[10px] font-bold text-white transition-all cursor-pointer"
                        >
                          Revoke & Block Action
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="md:col-span-5 space-y-3">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Risk Vectors Extracted</h4>
                  <div className="space-y-2">
                    {activeTx.riskFactors.map((factor, idx) => (
                      <div key={idx} className="flex gap-2.5 text-xs text-red-400 bg-red-950/10 border border-red-500/15 p-2.5 rounded-lg">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{factor}</span>
                      </div>
                    ))}
                    {activeTx.riskFactors.length === 0 && (
                      <div className="text-xs text-emerald-400 bg-emerald-950/10 border border-emerald-500/15 p-2.5 rounded-lg flex gap-2.5">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>All structural rules passed cleanly.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Forensic Timeline Section */}
              <div className="border-t border-white/5 pt-5">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-4">Granular Processing Timeline</h4>
                
                <div className="space-y-5 relative pl-4 border-l border-white/5">
                  {/* Timeline Point 1 */}
                  <div className="relative">
                    <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-[#020617]" />
                    <div className="flex justify-between items-baseline gap-4">
                      <h5 className="text-xs font-semibold text-white">T+0ms — Socket Intercepted</h5>
                      <span className="text-[10px] font-mono text-slate-500">API Gateway</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Intercepted autonomous sequence packet from agent ID <b>{activeTx.agentId}</b>. Cryptographic verification initialized.
                    </p>
                  </div>

                  {/* Timeline Point 2 */}
                  <div className="relative">
                    <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-[#020617]" />
                    <div className="flex justify-between items-baseline gap-4">
                      <h5 className="text-xs font-semibold text-white">T+8ms — Certificate Handshake Verified</h5>
                      <span className="text-[10px] font-mono text-slate-500">Signature Authority</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Checked client public key signature. Integrity rating calculated at <b>{activeTx.trustScore}%</b>. 
                      Location state matches: <b>{activeTx.behaviorAnalysis.locationMatch ? 'CORRECT' : 'OUTLIER'}</b>.
                    </p>
                  </div>

                  {/* Timeline Point 3 */}
                  <div className="relative">
                    <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-[#020617]" />
                    <div className="flex justify-between items-baseline gap-4">
                      <h5 className="text-xs font-semibold text-white">T+25ms — NLP Intent Analysis Completed</h5>
                      <span className="text-[10px] font-mono text-slate-500">Gemini Neural Core</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Analyzed command prompt structure. Intent matching index calculated at <b>{activeTx.intentScore}%</b>. 
                      Anomalies found: <b>{activeTx.behaviorAnalysis.historyAlignment === 'Anomaly' ? 'YES' : 'NONE'}</b>.
                    </p>
                  </div>

                  {/* Timeline Point 4 */}
                  <div className="relative">
                    <span className={`absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-[#020617] ${
                      activeTx.status === 'Approved' ? 'bg-emerald-500' : activeTx.status === 'Blocked' ? 'bg-red-500' : 'bg-amber-500'
                    }`} />
                    <div className="flex justify-between items-baseline gap-4">
                      <h5 className="text-xs font-semibold text-white">T+50ms — Core Security Decision Locked</h5>
                      <span className="text-[10px] font-mono text-slate-500">Decision Engine</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      Weighted Risk computed at <b>{activeTx.riskScore}%</b>. Packet state finalized as <b>{activeTx.status.toUpperCase()}</b>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[500px] bg-[#0b1329]/20 border border-white/5 rounded-xl flex flex-col items-center justify-center text-slate-500 font-mono text-xs">
              <Search className="w-10 h-10 mb-2 opacity-30 text-blue-500" />
              <span>Select a packet from the security list to perform deep threat forensics.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
