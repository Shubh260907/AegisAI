import React, { useState, useEffect } from 'react';
import { 
  Shield, LayoutDashboard, Cpu, AlertOctagon, Fingerprint, 
  ChevronRight, RefreshCw, LogOut, Menu, X, ArrowUpRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, Agent, SecurityEvent } from './types';

// Child Views
import LandingView from './components/LandingView';
import DashboardView from './components/DashboardView';
import AgentMgmtView from './components/AgentMgmtView';
import InvestigationView from './components/InvestigationView';
import VerificationView from './components/VerificationView';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Sync state with full-stack Express backend
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [txRes, agtRes, evtRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/agents'),
        fetch('/api/events')
      ]);

      if (txRes.ok && agtRes.ok && evtRes.ok) {
        const txData = await txRes.json();
        const agtData = await agtRes.json();
        const evtData = await evtRes.json();

        setTransactions(txData);
        setAgents(agtData);
        setEvents(evtData);
      }
    } catch (err) {
      console.error('Failed to synchronize with AegisAI secure ledger:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Triggered when simulating custom or predefined commands
  const handleSimulateCommand = async (command: string, agentId: string): Promise<Transaction> => {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, agentId })
    });

    if (!res.ok) {
      throw new Error('Firewall security analysis communication breach.');
    }

    const newTx: Transaction = await res.json();
    
    // Update local state arrays immediately
    setTransactions(prev => [newTx, ...prev]);
    
    // Append a live event if Blocked or Flagged
    if (newTx.status !== 'Approved') {
      const newEvent: SecurityEvent = {
        id: `EVT-${Math.floor(100 + Math.random() * 900)}`,
        timestamp: new Date().toISOString(),
        severity: newTx.status === 'Blocked' ? 'Critical' : 'Warning',
        title: newTx.status === 'Blocked' ? 'Threat Prevented' : 'Anomalous Activity Flagged',
        description: `Security firewall action: Transaction ${newTx.id} was ${newTx.status.toLowerCase()}. Reason: ${newTx.explanation}`,
        agentId: newTx.agentId,
        transactionId: newTx.id,
      };
      setEvents(prev => [newEvent, ...prev]);
    }

    return newTx;
  };

  // Human verification approval override action
  const handleVerifyTransaction = async (transactionId: string, action: 'Approved' | 'Blocked') => {
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId, action })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          // Re-fetch ledger states to ensure total consistency
          fetchData();
          
          // Clear active selection
          if (selectedTransaction?.id === transactionId) {
            setSelectedTransaction(null);
          }
        }
      }
    } catch (err) {
      console.error('MFA transaction validation error:', err);
    }
  };

  const selectTab = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  // Navigations sidebar configs
  const menuItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { id: 'threats', label: 'Threat Investigation', icon: AlertOctagon },
    { id: 'agents', label: 'AI Agent Registry', icon: Cpu },
    { id: 'verification', label: 'Biometric Clearance', icon: Fingerprint, count: transactions.filter(t => t.status === 'Flagged').length },
  ];

  if (activeTab === 'landing') {
    return <LandingView onLaunch={() => setActiveTab('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col font-sans overflow-x-hidden relative selection:bg-blue-500/30 selection:text-white">
      {/* Immersive glow nodes */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Navigation */}
      <nav className="h-16 border-b border-blue-900/30 bg-[#020617]/80 backdrop-blur-md flex items-center justify-between px-6 md:px-8 flex-none z-50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => selectTab('landing')}>
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            AEGIS<span className="text-blue-400">AI</span>
          </span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex gap-8 text-sm font-medium h-full items-center">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`relative h-full px-1 flex items-center gap-1.5 transition-colors cursor-pointer text-xs uppercase tracking-wider font-semibold ${
                  isActive ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
                {item.count && item.count > 0 ? (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] rounded font-mono font-bold animate-pulse">
                    {item.count}
                  </span>
                ) : null}
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Info Section */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">System Status</span>
            <span className="text-[11px] text-green-400 flex items-center gap-1.5 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              ENCRYPTED NODE-042
            </span>
          </div>
          <div 
            onClick={() => selectTab('landing')}
            title="Exit Command Center"
            className="w-9 h-9 rounded-full bg-blue-950/40 border border-blue-500/30 flex items-center justify-center cursor-pointer hover:bg-red-950/20 hover:border-red-500/40 transition-all text-xs font-bold text-slate-200"
          >
            JD
          </div>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-1.5 bg-[#0f172a]/80 border border-blue-900/30 rounded-lg text-slate-400 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Navigation Drawer overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-[#020617] border-b border-blue-900/30 px-6 py-4 space-y-4 absolute top-16 left-0 right-0 z-40"
          >
            <nav className="space-y-1.5">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold ${
                    activeTab === item.id
                      ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 font-bold'
                      : 'text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count && item.count > 0 ? (
                    <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
                      {item.count}
                    </span>
                  ) : null}
                </button>
              ))}
            </nav>
            <button
              onClick={() => selectTab('landing')}
              className="w-full py-2.5 rounded-xl bg-[#0f172a]/40 border border-blue-900/20 text-xs font-mono text-slate-400 cursor-pointer"
            >
              Exit Command Center
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual Layout Contents Frame */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto relative z-10 flex flex-col min-h-0">
        {isLoading && transactions.length === 0 ? (
          <div className="h-[60vh] flex flex-col items-center justify-center gap-3 text-xs font-mono text-slate-500">
            <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
            <span>Synchronizing AegisAI Ledger and Certificates...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex-1 flex flex-col min-h-0"
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  transactions={transactions}
                  agents={agents}
                  events={events}
                  onSimulateCommand={handleSimulateCommand}
                  onSelectTransaction={(tx) => {
                    setSelectedTransaction(tx);
                    setActiveTab('threats');
                  }}
                  onVerifyTransaction={handleVerifyTransaction}
                  onNavigateToTab={selectTab}
                />
              )}

              {activeTab === 'agents' && (
                <AgentMgmtView agents={agents} />
              )}

              {activeTab === 'threats' && (
                <InvestigationView
                  transactions={transactions}
                  selectedTransaction={selectedTransaction}
                  onSelectTransaction={setSelectedTransaction}
                  onVerifyTransaction={handleVerifyTransaction}
                />
              )}

              {activeTab === 'verification' && (
                <VerificationView
                  transactions={transactions}
                  onVerifyTransaction={handleVerifyTransaction}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Bottom Status Bar */}
      <footer className="h-8 bg-blue-950/20 border-t border-blue-900/30 px-6 flex items-center justify-between text-[10px] font-mono text-slate-500 shrink-0 select-none">
        <div className="flex gap-6">
          <span className="hidden sm:flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> 
            REGIONAL GATEWAY: MUM-01
          </span>
          <span>LATENCY: 12ms</span>
        </div>
        <div className="flex gap-6">
          <span className="hidden sm:inline">ENCRYPTION: AES-256-GCM</span>
          <span className="text-blue-400">v2.4.1-Stable</span>
        </div>
      </footer>
    </div>
  );
}
