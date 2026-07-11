import React, { useState, useEffect } from 'react';
import { 
  Fingerprint, CheckCircle2, ShieldX, KeyRound, AlertTriangle, 
  UserCheck, Loader2, ArrowRight, ShieldCheck, HelpCircle, Lock 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction } from '../types';

interface VerificationViewProps {
  transactions: Transaction[];
  onVerifyTransaction: (txId: string, action: 'Approved' | 'Blocked') => void;
}

export default function VerificationView({ transactions, onVerifyTransaction }: VerificationViewProps) {
  const flaggedTransactions = transactions.filter((t) => t.status === 'Flagged');
  const [selectedTxId, setSelectedTxId] = useState<string>('');
  const [biometricState, setBiometricState] = useState<'idle' | 'scanning' | 'matched' | 'failed'>('idle');
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStatus, setScanStatus] = useState<string>('');

  const activeTx = flaggedTransactions.find((t) => t.id === selectedTxId) || flaggedTransactions[0];

  useEffect(() => {
    if (flaggedTransactions.length > 0 && !selectedTxId) {
      setSelectedTxId(flaggedTransactions[0].id);
    }
  }, [flaggedTransactions, selectedTxId]);

  // Handle fingerprint scanning animation loop
  const handleStartScan = () => {
    if (biometricState === 'matched') return;
    setBiometricState('scanning');
    setScanProgress(0);
    setScanStatus('Aligning dermal surface...');
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (biometricState === 'scanning') {
      interval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setBiometricState('matched');
            setScanStatus('Biometrics Verified Cryptographically!');
            return 100;
          }
          const next = prev + 4;
          if (next === 20) setScanStatus('Calibrating hardware sensors...');
          if (next === 50) setScanStatus('Extracting minutiae feature vectors...');
          if (next === 80) setScanStatus('Matching signed user keys...');
          return next;
        });
      }, 80);
    }
    return () => clearInterval(interval);
  }, [biometricState]);

  const handleActionComplete = (action: 'Approved' | 'Blocked') => {
    if (!activeTx) return;
    onVerifyTransaction(activeTx.id, action);
    // Reset state for next
    setBiometricState('idle');
    setScanProgress(0);
    setScanStatus('');
    setSelectedTxId('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Fingerprint className="text-blue-400 w-5 h-5" />
          Customer Biometric Authentication Gateway
        </h2>
        <p className="text-xs text-slate-400 mt-1">Multi-factor secure clearance. Approve or terminate agent actions using on-device biometric security simulation.</p>
      </div>

      {flaggedTransactions.length === 0 ? (
        <div className="bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full w-fit mx-auto text-emerald-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">All Gateways Secure</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              No pending autonomous transfers require manual biometric confirmation. The firewall has automatically processed all regular instructions.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* List of pending items */}
          <div className="lg:col-span-4 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase block">Pending Clearances</span>
            <div className="space-y-2">
              {flaggedTransactions.map((tx) => (
                <button
                  key={tx.id}
                  onClick={() => {
                    setSelectedTxId(tx.id);
                    setBiometricState('idle');
                    setScanProgress(0);
                    setScanStatus('');
                  }}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                    activeTx && activeTx.id === tx.id
                      ? 'bg-amber-600/10 border-amber-500/40'
                      : 'bg-black/20 border-white/5 hover:border-blue-900/40'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono text-[10px] text-amber-400 font-bold">{tx.id}</span>
                    <span className="text-[9px] font-mono text-slate-500">MFA Required</span>
                  </div>
                  <p className="text-xs text-white truncate font-medium">{tx.command}</p>
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-1">
                    <span>Value: <b className="text-slate-200 font-mono">₹{tx.amount}</b></span>
                    <span className="text-red-400 font-mono">Risk: {tx.riskScore}%</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Biometric Panel */}
          {activeTx && (
            <div className="lg:col-span-8 bg-[#0f172a]/40 border border-blue-900/20 rounded-xl p-6 relative overflow-hidden grid md:grid-cols-12 gap-6">
              {/* Left detail column */}
              <div className="md:col-span-6 space-y-4 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Awaiting Authorization</span>
                  <h3 className="text-base font-semibold text-white leading-tight mt-1">Transaction Identity</h3>
                  
                  <div className="mt-4 space-y-3 bg-black/30 border border-white/5 p-4 rounded-xl text-xs">
                    <div className="flex justify-between text-[11px] border-b border-white/5 pb-1.5">
                      <span className="text-slate-500 font-mono">Reference ID:</span>
                      <span className="text-white font-mono">{activeTx.id}</span>
                    </div>
                    <div className="flex justify-between text-[11px] border-b border-white/5 pb-1.5">
                      <span className="text-slate-500 font-mono">Agent:</span>
                      <span className="text-white">{activeTx.agentName}</span>
                    </div>
                    <div className="flex justify-between text-[11px] border-b border-white/5 pb-1.5">
                      <span className="text-slate-500 font-mono">Recipient:</span>
                      <span className="text-white font-medium">{activeTx.recipient}</span>
                    </div>
                    <div className="flex justify-between text-[11px] border-b border-white/5 pb-1.5">
                      <span className="text-slate-500 font-mono">Value:</span>
                      <span className="text-blue-400 font-bold font-mono">₹{activeTx.amount}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500 font-mono">Risk index:</span>
                      <span className="text-red-400 font-bold font-mono">{activeTx.riskScore}%</span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-black/10 border border-white/5 rounded-xl text-[11px] text-slate-400 leading-normal flex gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span><b>Anomaly:</b> {activeTx.explanation}</span>
                  </div>
                </div>

                {/* Direct Action overrides */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleActionComplete('Blocked')}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <ShieldX className="w-4 h-4" />
                    Reject Transaction
                  </button>
                </div>
              </div>

              {/* Right scanner visual column */}
              <div className="md:col-span-6 bg-black/30 border border-white/5 rounded-xl p-6 flex flex-col items-center justify-between min-h-[340px]">
                <div className="text-center">
                  <span className="text-[10px] font-mono tracking-widest text-blue-500 uppercase block">Biometric Gateway</span>
                  <span className="text-xs text-slate-400">Press & hold finger icon to scan</span>
                </div>

                {/* Scanning Hub Visual */}
                <div className="relative my-4 flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {/* Ripple animation during scan */}
                    {biometricState === 'scanning' && (
                      <div className="absolute inset-0 w-28 h-28 rounded-full border-2 border-blue-500/30 animate-ping pointer-events-none" />
                    )}
                  </AnimatePresence>

                  <button
                    onMouseDown={handleStartScan}
                    onTouchStart={handleStartScan}
                    className={`w-28 h-28 rounded-full border flex items-center justify-center transition-all duration-300 relative overflow-hidden cursor-pointer ${
                      biometricState === 'matched'
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)]'
                        : biometricState === 'scanning'
                        ? 'bg-blue-600/10 border-blue-500/50 text-blue-400'
                        : 'bg-[#0f172a]/60 hover:bg-[#0f172a] border-blue-900/30 hover:border-blue-500/30 text-slate-400 shadow-md'
                    }`}
                  >
                    {/* Visual glowing scanner bar during scan */}
                    {biometricState === 'scanning' && (
                      <div 
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_8px_rgba(96,165,250,1)] animate-scan-y"
                        style={{ top: `${scanProgress}%` }}
                      />
                    )}

                    <Fingerprint className="w-14 h-14" />
                  </button>
                </div>

                {/* Progress bar or feedback text */}
                <div className="w-full space-y-2 text-center">
                  {biometricState === 'scanning' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono text-blue-400">
                        <span>SCANNING ENVELOPE...</span>
                        <span>{scanProgress}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all duration-150" style={{ width: `${scanProgress}%` }} />
                      </div>
                    </div>
                  )}

                  {biometricState === 'matched' && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      Verification Approved
                    </motion.div>
                  )}

                  <p className="text-[10px] font-mono text-slate-500 min-h-[14px]">
                    {scanStatus || 'IDLE_GATEWAY_AWAITING_TOUCH'}
                  </p>

                  {/* Complete Approval Action trigger */}
                  {biometricState === 'matched' && (
                    <button
                      onClick={() => handleActionComplete('Approved')}
                      className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] mt-2"
                    >
                      Complete Authorization
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
