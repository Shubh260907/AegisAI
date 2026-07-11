import React from 'react';
import { 
  Cpu, ShieldCheck, ShieldAlert, FileKey, CheckCircle2, XCircle, 
  User, RefreshCw, BarChart3, ChevronRight, Lock, KeyRound 
} from 'lucide-react';
import { Agent } from '../types';

interface AgentMgmtViewProps {
  agents: Agent[];
}

export default function AgentMgmtView({ agents }: AgentMgmtViewProps) {
  return (
    <div className="space-y-6">
      {/* Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            AI Assistant Registry & Certificate Authority
          </h2>
          <p className="text-xs text-slate-400 mt-1">Configure structural credentials, dynamic trust scores, and ledger limits for authorized AI agents.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-lg bg-[#0f172a]/40 border border-blue-900/30 hover:bg-[#0f172a]/80 text-xs font-semibold text-slate-300 transition-all flex items-center gap-2 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" />
            Recalibrate Trust
          </button>
          <button className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            <FileKey className="w-3.5 h-3.5" />
            Register Agent
          </button>
        </div>
      </div>

      {/* Agents Grid List */}
      <div className="grid lg:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div 
            key={agent.id}
            className={`bg-[#0f172a]/40 border rounded-xl p-6 relative overflow-hidden flex flex-col justify-between ${
              agent.certificateStatus === 'Valid' 
                ? 'border-blue-900/20 hover:border-blue-500/30' 
                : 'border-red-500/20 hover:border-red-500/40'
            } transition-all duration-300`}
          >
            {/* Top Glow */}
            <div className={`absolute -top-12 -right-12 w-28 h-28 rounded-full blur-2xl pointer-events-none ${
              agent.certificateStatus === 'Valid' ? 'bg-blue-500/5' : 'bg-red-500/5'
            }`} />

            {/* Core Info */}
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-blue-400 uppercase tracking-widest">{agent.id}</span>
                    <span className="text-[9px] font-mono text-slate-500">v{agent.version}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white leading-tight">{agent.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-0.5">
                    <User className="w-3 h-3 text-slate-500" />
                    <span>Dev: {agent.developer}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase flex items-center gap-1 ${
                  agent.certificateStatus === 'Valid'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {agent.certificateStatus === 'Valid' ? (
                    <ShieldCheck className="w-3 h-3" />
                  ) : (
                    <ShieldAlert className="w-3 h-3" />
                  )}
                  {agent.certificateStatus}
                </span>
              </div>

              {/* Dynamic Metrics */}
              <div className="grid grid-cols-2 gap-4 bg-black/30 border border-white/5 rounded-xl p-3">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Agent Trust Score</span>
                  <span className={`text-xl font-bold font-mono ${
                    agent.trustScore >= 80 ? 'text-blue-400' : 'text-red-400'
                  }`}>{agent.trustScore}%</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Integrity Index</span>
                  <span className={`text-xl font-bold font-mono ${
                    agent.integrityScore >= 80 ? 'text-emerald-400' : 'text-red-400'
                  }`}>{agent.integrityScore}%</span>
                </div>
              </div>

              {/* Integrity Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Authenticity Handshake</span>
                  <span>{agent.integrityScore}/100</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      agent.integrityScore >= 80 ? 'bg-emerald-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${agent.integrityScore}%` }}
                  />
                </div>
              </div>

              {/* Permissions List */}
              <div className="border-t border-white/5 pt-3 space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Active Capability Policies</span>
                <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    {agent.permissions.makeTransfers ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    )}
                    <span>Direct Transfer</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    {agent.permissions.addNewBeneficiaries ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    )}
                    <span>Add Recipients</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300 col-span-2">
                    <KeyRound className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Auto-threshold cap: <b className="text-white font-mono">₹{agent.permissions.autoApproveBelowAmount}</b></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scope Boundaries */}
            <div className="border-t border-white/5 pt-3.5 mt-4 space-y-2.5">
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Last Compliant Sync:</span>
                <span className="text-slate-300 font-mono">
                  {new Date(agent.lastCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 bg-emerald-950/10 border border-emerald-500/10 p-2 rounded-lg">
                  <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase block tracking-wider mb-1">✓ Permitted Classes</span>
                  <div className="flex flex-wrap gap-1">
                    {agent.allowedCategories.map((c, i) => (
                      <span key={i} className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] font-mono border border-white/5 text-slate-300">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex-1 bg-red-950/10 border border-red-500/10 p-2 rounded-lg">
                  <span className="text-[9px] font-mono text-red-400 font-bold uppercase block tracking-wider mb-1">✕ Restricted Actions</span>
                  <div className="flex flex-wrap gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] font-mono border border-white/5 text-slate-400">CryptoAsset</span>
                    {!agent.permissions.addNewBeneficiaries && (
                      <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] font-mono border border-white/5 text-slate-400">NewRecipients</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Security Advisory Warning */}
      <div className="bg-[#19150b]/40 border border-amber-500/20 rounded-xl p-4 flex gap-3.5 items-start">
        <Lock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-amber-400 font-mono uppercase tracking-wider">AI Registry Audit Directive</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Autonomous assistants are bound by cryptographically verified sandboxes. Revoking an assistant's certificate in this console instantly terminates all socket connections to the banking API gateways, securing the accounts within milliseconds.
          </p>
        </div>
      </div>
    </div>
  );
}
