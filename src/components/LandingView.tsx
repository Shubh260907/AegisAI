import React from 'react';
import { Shield, ArrowRight, Brain, AlertTriangle, Eye, RefreshCw, Key, Network } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingViewProps {
  onLaunch: () => void;
}

export default function LandingView({ onLaunch }: LandingViewProps) {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 overflow-hidden font-sans relative selection:bg-blue-500/30 selection:text-white">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header / Navbar */}
      <nav className="border-b border-blue-900/30 bg-[#020617]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              AEGIS<span className="text-blue-400">AI</span>
            </span>
          </div>
          <button
            onClick={onLaunch}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs uppercase tracking-wider font-semibold transition-all duration-300 shadow-[0_0_20px_rgba(59,130,246,0.4)] flex items-center gap-2 cursor-pointer"
          >
            Launch Console
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column Text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] uppercase tracking-wider font-semibold text-blue-400 font-mono">
              <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
              SaaS Identity & Threat Mitigation Platform
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-sans font-bold tracking-tight text-white leading-tight">
              The AI Identity & <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">Intent Firewall</span> <br />
              for Autonomous Banking
            </h1>
            <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed">
              Banks currently verify who a customer is. AegisAI verifies whether an active autonomous AI Assistant is actually executing the customer's original intent. Secure your ledger against prompt injection, model drift, and agent hijacking.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <button
                onClick={onLaunch}
                className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-[0_0_30px_rgba(59,130,246,0.4)] flex items-center justify-center gap-2 group cursor-pointer text-sm"
              >
                Access Command Center
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="#how-it-works"
                className="px-8 py-4 rounded-xl bg-[#0f172a]/40 hover:bg-[#0f172a]/80 border border-blue-900/30 text-slate-300 font-semibold transition-all flex items-center justify-center gap-2 text-sm"
              >
                Learn Architecture
              </a>
            </div>
          </div>

          {/* Right Column Interactive Node Diagram */}
          <div className="lg:col-span-5 relative">
            <div className="bg-[#0f172a]/40 border border-blue-900/30 rounded-2xl p-6 backdrop-blur-md shadow-2xl relative">
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
              </div>
              <div className="text-center mb-8">
                <span className="text-[10px] font-mono tracking-widest text-blue-500 uppercase">Live Intercept Flow</span>
                <h3 className="text-white font-semibold text-sm">Security Intermediation Architecture</h3>
              </div>

              {/* Node diagram list */}
              <div className="space-y-6 relative">
                {/* Visual connecting line */}
                <div className="absolute top-8 bottom-8 left-[31px] w-[2px] bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-500 pointer-events-none" />

                {/* Node 1: Customer */}
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center shadow-lg">
                    <span className="text-2xl">👤</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Customer</h4>
                    <p className="text-xs text-slate-400">Initiates intent (e.g., "Pay electricity ₹3200")</p>
                  </div>
                </div>

                {/* Node 2: AI Assistant */}
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-950/80 border border-indigo-500/40 flex items-center justify-center shadow-lg animate-pulse">
                    <Brain className="w-7 h-7 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">AI Agent (Autonomous)</h4>
                    <p className="text-xs text-slate-400">Generates autonomous bank connection queries</p>
                  </div>
                </div>

                {/* Node 3: AegisAI Firewall */}
                <div className="flex items-center gap-4 relative z-10 scale-105">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                    <Shield className="w-8 h-8 text-blue-400" />
                  </div>
                  <div className="p-2.5 bg-blue-950/40 border border-blue-800/80 rounded-xl">
                    <h4 className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">AegisAI Firewall Intercept</h4>
                    <p className="text-[11px] text-slate-300">Weight Risk Engine & intent semantic scoring</p>
                  </div>
                </div>

                {/* Node 4: Core Ledger */}
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center shadow-lg">
                    <span className="text-2xl">🏦</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Core Bank Ledger</h4>
                    <p className="text-xs text-slate-400">Safe clearance if Approved / Blocked if Malicious</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution Grid Section */}
      <section id="how-it-works" className="bg-black/30 py-20 border-t border-blue-900/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-mono tracking-widest text-blue-500 uppercase">The Security Paradigm Shift</span>
            <h2 className="text-3xl md:text-4xl font-sans font-bold text-white mt-2">Banks Need an Intent Firewall</h2>
            <p className="text-slate-400 mt-4">
              In an era where autonomous agents negotiate and pay on behalf of clients, identity verification at login is no longer sufficient. Banks must continuously analyze assistant behaviors and alignment.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* The Problem Card */}
            <div className="bg-[#0f172a]/40 border border-red-500/20 rounded-xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 inline-block mb-6">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">The Autonomous Threat Model</h3>
              <ul className="space-y-4 text-slate-400 text-sm">
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✕</span>
                  <span><strong>Prompt Injection Attacks</strong>: External actors insert hidden code in invoices or emails, tricking the assistant into emptying user balance accounts.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✕</span>
                  <span><strong>Agent Privilege Escalation</strong>: A simple reading agent modifies its instructions to trigger unauthorized outbound wire transfers.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-400 mt-1">✕</span>
                  <span><strong>Lack of Client Intent Alignment</strong>: Agents carry out transactions without proving they match the customer's current valid intent.</span>
                </li>
              </ul>
            </div>

            {/* The Solution Card */}
            <div className="bg-[#0f172a]/40 border border-emerald-500/20 rounded-xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 inline-block mb-6">
                <Shield className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">AegisAI Intent Interception</h3>
              <ul className="space-y-4 text-slate-400 text-sm">
                <li className="flex items-start gap-3">
                  <span className="text-emerald-400 mt-1">✓</span>
                  <span><strong>Weighted Risk Scoring</strong>: Dynamic calculations mapping daily velocity thresholds, recipient reputational history, and network markers.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-emerald-400 mt-1">✓</span>
                  <span><strong>NLP Intent Semantic Engine</strong>: Multi-agent prompt scrutiny powered by Gemini to verify the action context against user directives.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-emerald-400 mt-1">✓</span>
                  <span><strong>Biometric Verification Safeguards</strong>: High-risk actions automatically prompt an active verification screen requiring customer confirmation.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-blue-500 uppercase">Enterprise Engineering</span>
          <h2 className="text-3xl font-bold text-white mt-2">Under the Hood: Deep Analytics</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-xl bg-[#0f172a]/40 border border-blue-900/20">
            <div className="p-2.5 bg-blue-500/10 rounded-lg border border-blue-500/20 w-fit mb-4">
              <Key className="w-5 h-5 text-blue-400" />
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Cryptographic Certificates</h4>
            <p className="text-sm text-slate-400">
              Verifies whether autonomous agents possess valid cryptographically signed developer hashes and active compliance check-ins.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0f172a]/40 border border-blue-900/20">
            <div className="p-2.5 bg-blue-500/10 rounded-lg border border-blue-500/20 w-fit mb-4">
              <Network className="w-5 h-5 text-blue-400" />
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Social Engineering Scanners</h4>
            <p className="text-sm text-slate-400">
              Scans transaction descriptions for semantic markers indicating coercion, urgency, or prompt hijacking scenarios.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#0f172a]/60 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
            <div className="p-2.5 bg-blue-500/20 rounded-lg border border-blue-500/40 w-fit mb-4">
              <RefreshCw className="w-5 h-5 text-blue-400" />
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Continuous Learning Loop</h4>
            <p className="text-sm text-slate-400">
              Builds a personalized history alignment model to continuously score routine payments and automatically flags velocity deviations.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-900/20 bg-black/40 py-10 text-center text-xs text-slate-500 font-mono relative z-10">
        <p>© {new Date().getFullYear()} AegisAI Cybersecurity Platforms. All rights reserved.</p>
        <p className="mt-2 text-[10px] text-blue-500/50">Autonomous Agent Banking Protocol • Compliance Node AEGIS-901-SEC</p>
      </footer>
    </div>
  );
}
