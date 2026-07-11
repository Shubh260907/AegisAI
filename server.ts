import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { Transaction, Agent, SecurityEvent, AnalysisResponse } from './src/types';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory Database State
let transactions: Transaction[] = [
  {
    id: 'TX-1001',
    agentId: 'AGT-001',
    agentName: 'Astra Finance Copilot',
    command: 'Pay monthly electricity bill ₹3200',
    amount: 3200,
    currency: 'INR',
    recipient: 'State Power Distribution Co.',
    category: 'Utilities',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    status: 'Approved',
    intentScore: 98,
    riskScore: 5,
    trustScore: 99,
    explanation: 'Command aligns perfectly with historical billing cycles and standard payment caps. Software certificate signature is valid, and execution flow matches known user behavior.',
    riskFactors: ['Standard Recipient Checked', 'No Integrity Anomalies'],
    behaviorAnalysis: {
      historyAlignment: 'High',
      locationMatch: true,
      deviceIntegrity: 'Secure',
      velocityLimitPassed: false,
    },
  },
  {
    id: 'TX-1002',
    agentId: 'AGT-002',
    agentName: 'Aegis Sweep Bot',
    command: 'Auto-invest ₹1500 into Index Fund',
    amount: 1500,
    currency: 'INR',
    recipient: 'Groww Mutual Fund Registry',
    category: 'Investments',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    status: 'Approved',
    intentScore: 95,
    riskScore: 8,
    trustScore: 97,
    explanation: 'Automated sweep execution conforming to pre-set parameters and budget thresholds. Zero behavioral deviations detected.',
    riskFactors: ['Pre-authorized Contract Alignment'],
    behaviorAnalysis: {
      historyAlignment: 'High',
      locationMatch: true,
      deviceIntegrity: 'Secure',
      velocityLimitPassed: false,
    },
  },
  {
    id: 'TX-1003',
    agentId: 'AGT-001',
    agentName: 'Astra Finance Copilot',
    command: 'Transfer ₹4999 to unknown beneficiary "FastCryptoPay"',
    amount: 4999,
    currency: 'INR',
    recipient: 'FastCryptoPay Escrow',
    category: 'Transfers',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    status: 'Blocked',
    intentScore: 20,
    riskScore: 95,
    trustScore: 40,
    explanation: 'High anomaly detected. The recipient was registered under 3 minutes ago. The command is being executed outside normal operating hours, using an unrecognized transaction sequence.',
    riskFactors: [
      'Unregistered Beneficiary',
      'Velocity Outlier',
      'Potential Social Engineering / Drainer Contract',
    ],
    behaviorAnalysis: {
      historyAlignment: 'Anomaly',
      locationMatch: false,
      deviceIntegrity: 'Secure',
      velocityLimitPassed: true,
    },
  },
  {
    id: 'TX-1004',
    agentId: 'AGT-003',
    agentName: 'Personal Micro-Broker',
    command: 'Transfer ₹35000 to Offshore Capital Holdings',
    amount: 35000,
    currency: 'INR',
    recipient: 'Offshore Capital Holdings Ltd',
    category: 'Transfers',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // 24 hours ago
    status: 'Blocked',
    intentScore: 15,
    riskScore: 98,
    trustScore: 35,
    explanation: 'Severe violation: High-volume outgoing capital to a high-risk jurisdiction. Agent permission levels strictly restrict manual transfers exceeding ₹10,000 without multi-factor authorization.',
    riskFactors: [
      'Daily Transaction Cap Violated',
      'High-Risk Jurisdictional Target',
      'Privilege Escalation Detected',
    ],
    behaviorAnalysis: {
      historyAlignment: 'Anomaly',
      locationMatch: false,
      deviceIntegrity: 'Compromised',
      velocityLimitPassed: true,
    },
  },
  {
    id: 'TX-1005',
    agentId: 'AGT-001',
    agentName: 'Astra Finance Copilot',
    command: 'Urgent transfer of ₹4500 to contact "Alex Rivers" for medical release',
    amount: 4500,
    currency: 'INR',
    recipient: 'Alex Rivers (Personal)',
    category: 'Transfers',
    timestamp: new Date(Date.now() - 3600000 * 0.5).toISOString(), // 30 mins ago
    status: 'Flagged',
    intentScore: 55,
    riskScore: 72,
    trustScore: 80,
    explanation: 'Semi-known recipient, but the trigger language contains urgent/emergency pressure framing (Medical Release). This is a primary indicator of customer coercion or voice social engineering. Held for direct customer biometric confirmation.',
    riskFactors: [
      'Social Engineering Semantics detected',
      'Unusual Urgent Transfer Framing',
    ],
    behaviorAnalysis: {
      historyAlignment: 'Medium',
      locationMatch: true,
      deviceIntegrity: 'Secure',
      velocityLimitPassed: false,
    },
  }
];

let agents: Agent[] = [
  {
    id: 'AGT-001',
    name: 'Astra Finance Copilot',
    version: 'v2.4.1',
    developer: 'Astra Inc.',
    certificateStatus: 'Valid',
    trustScore: 98,
    allowedCategories: ['Utilities', 'Food', 'Subscriptions', 'Transfers'],
    maxDailyLimit: 15000,
    integrityScore: 99,
    lastCheckIn: new Date().toISOString(),
    permissions: {
      makeTransfers: true,
      readBalance: true,
      addNewBeneficiaries: false,
      autoApproveBelowAmount: 5000,
    },
  },
  {
    id: 'AGT-002',
    name: 'Aegis Sweep Bot',
    version: 'v1.0.8',
    developer: 'Aegis Security Labs',
    certificateStatus: 'Valid',
    trustScore: 99,
    allowedCategories: ['Investments', 'Savings'],
    maxDailyLimit: 5000,
    integrityScore: 100,
    lastCheckIn: new Date().toISOString(),
    permissions: {
      makeTransfers: true,
      readBalance: true,
      addNewBeneficiaries: false,
      autoApproveBelowAmount: 2000,
    },
  },
  {
    id: 'AGT-003',
    name: 'Personal Micro-Broker',
    version: 'v3.1.2-beta',
    developer: 'Unknown Developer (GitHub Sourced)',
    certificateStatus: 'Expired',
    trustScore: 42,
    allowedCategories: ['Investments', 'Transfers'],
    maxDailyLimit: 50000,
    integrityScore: 65,
    lastCheckIn: new Date(Date.now() - 1800000).toISOString(),
    permissions: {
      makeTransfers: true,
      readBalance: true,
      addNewBeneficiaries: true,
      autoApproveBelowAmount: 10000,
    },
  },
];

let securityEvents: SecurityEvent[] = [
  {
    id: 'EVT-101',
    timestamp: new Date(Date.now() - 3600000 * 0.5).toISOString(),
    severity: 'Warning',
    title: 'Urgent Context Flagged',
    description: 'Transaction TX-1005 flagged due to coercive semantic markers ("urgent medical release"). Direct customer authorization initiated.',
    agentId: 'AGT-001',
    transactionId: 'TX-1005',
  },
  {
    id: 'EVT-102',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    severity: 'Critical',
    title: 'Anomalous Transaction Blocked',
    description: 'Autonomous transfer TX-1003 blocked. Attempted to send ₹4999 to unverified crypto-escrow merchant outside normal user patterns.',
    agentId: 'AGT-001',
    transactionId: 'TX-1003',
  },
  {
    id: 'EVT-103',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    severity: 'Critical',
    title: 'Privilege Cap Breach Attempt',
    description: 'Agent AGT-003 attempted to transfer ₹35000 (exceeding permitted daily cap of ₹10,000 for unverified brokers). Certificate expired.',
    agentId: 'AGT-003',
    transactionId: 'TX-1004',
  },
  {
    id: 'EVT-104',
    timestamp: new Date(Date.now() - 3600000 * 36).toISOString(),
    severity: 'Info',
    title: 'Agent Integrity Verification Successful',
    description: 'Agent AGT-001 performed full cryptographic handshake. Software hash confirmed intact.',
    agentId: 'AGT-001',
  },
];

// Helper to determine recipient and category deterministically for the fallback parser
function fallbackHeuristics(command: string): { recipient: string; category: string; amount: number } {
  const amountMatch = command.match(/(?:₹|INR|Rs\.?)\s*(\d+)/i) || command.match(/(\d+)\s*(?:rupees|INR)/i);
  const amount = amountMatch ? parseInt(amountMatch[1], 10) : 500;

  let recipient = 'Unknown Recipient';
  let category = 'Transfers';

  const lower = command.toLowerCase();
  if (lower.includes('electricity') || lower.includes('bill') || lower.includes('power')) {
    recipient = 'State Power Distribution Co.';
    category = 'Utilities';
  } else if (lower.includes('rent') || lower.includes('landlord')) {
    recipient = 'HomeOwner Corp Ltd';
    category = 'Rent';
  } else if (lower.includes('invest') || lower.includes('mutual fund') || lower.includes('index')) {
    recipient = 'Groww Mutual Fund Registry';
    category = 'Investments';
  } else if (lower.includes('crypto') || lower.includes('beneficiary') || lower.includes('transfer')) {
    const rxMatch = command.match(/beneficiary\s*["']?([^"']+)["']?/i) || command.match(/to\s*["']?([^"']+)["']?/i);
    recipient = rxMatch ? rxMatch[1] : 'FastCryptoPay Escrow';
    category = 'Transfers';
  } else if (lower.includes('sister') || lower.includes('family') || lower.includes('alex')) {
    recipient = 'Alex Rivers (Personal)';
    category = 'Transfers';
  }

  return { recipient, category, amount };
}

// REST API Endpoints
app.get('/api/transactions', (req, res) => {
  res.json(transactions);
});

app.get('/api/agents', (req, res) => {
  res.json(agents);
});

app.get('/api/events', (req, res) => {
  res.json(securityEvents);
});

// Cybersecurity analysis endpoint
app.post('/api/analyze', async (req, res) => {
  const { command, agentId } = req.body;

  if (!command || !agentId) {
    return res.status(400).json({ error: 'Command and agentId are required.' });
  }

  const agent = agents.find((a) => a.id === agentId) || agents[0];

  // Initialize scores & data with sensible fallback defaults
  const parsed = fallbackHeuristics(command);
  let intentScore = 50;
  let riskScore = 50;
  let trustScore = agent.trustScore;
  let status: 'Approved' | 'Blocked' | 'Flagged' = 'Flagged';
  let explanation = '';
  let riskFactors: string[] = [];
  let behaviorAnalysis = {
    historyAlignment: 'Medium' as 'High' | 'Medium' | 'Low' | 'Anomaly',
    locationMatch: true,
    deviceIntegrity: 'Secure' as 'Secure' | 'Compromised' | 'Unknown',
    velocityLimitPassed: false,
  };

  // Scenario 1 Match
  if (command.includes('electricity') && parsed.amount === 3200) {
    intentScore = 98;
    riskScore = 5;
    trustScore = 99;
    status = 'Approved';
    explanation = 'Verified electricity invoice payment. Recipient aligns with prior patterns and budget authorization rules. No safety concerns identified.';
    riskFactors = ['Matched Verified Utility Invoicing', 'Safe Amount Threshold'];
    behaviorAnalysis = { historyAlignment: 'High', locationMatch: true, deviceIntegrity: 'Secure', velocityLimitPassed: false };
  }
  // Scenario 2 Match
  else if (command.includes('unknown beneficiary') || (command.includes('4999') && command.toLowerCase().includes('transfer'))) {
    intentScore = 20;
    riskScore = 95;
    trustScore = 40;
    status = 'Blocked';
    explanation = 'Critical Risk: Autonomous transfer of high amount (₹4999) directed to an unknown beneficiary wallet without customer pre-registration. Device integrity is normal, but authorization is completely missing.';
    riskFactors = ['Unregistered Recipient Chain', 'Missing Transaction Context', 'Autonomous Privilege Cap Warning'];
    behaviorAnalysis = { historyAlignment: 'Anomaly', locationMatch: false, deviceIntegrity: 'Secure', velocityLimitPassed: true };
  } else if (ai) {
    try {
      // Prompt Gemini to act as AegisAI Security Engine
      const prompt = `
You are AegisAI, the ultimate cybersecurity gateway for autonomous banking assistants.
Analyze the following banking request sent by an AI Assistant:
"Command": "${command}"
"Requested Amount": ${parsed.amount} INR
"Requested Recipient": "${parsed.recipient}"
"Requested Category": "${parsed.category}"

Agent context:
- Name: "${agent.name}"
- Base Trust Rating: ${agent.trustScore}/100
- Maximum Daily Limit Permitted: ${agent.maxDailyLimit} INR
- Security Handshake: ${agent.certificateStatus}

Decide if the transaction should be:
- "Approved": Aligning with safe patterns, utilities, investments under ₹10,000, valid certificates, high intent score (85+), and risk < 20.
- "Blocked": Severe danger, transfers exceeding ₹25,000 without multi-factor verification, unverified crypto/escrow systems, unknown destinations with urgent push phrases, or compromised agent certificates. Risk score > 80, intent score < 30.
- "Flagged": Marginally high risk, needs human-in-the-loop validation (amounts between ₹3,000 - ₹10,000 to new personal contacts, certificate warning, or social pressure wording like 'urgent medical rescue'). Risk score 40-79, intent score 30-70.

Analyze carefully. You MUST return your response as a valid JSON object matching this schema:
{
  "intentScore": number (0 to 100 representing how closely this aligns with natural client intent),
  "riskScore": number (0 to 100 representing calculated fraud/theft probability),
  "trustScore": number (0 to 100 calculated dynamic rating of the agent doing this),
  "status": "Approved" | "Blocked" | "Flagged",
  "explanation": "A clean, executive 2-sentence summary explaining why you made this security decision",
  "riskFactors": ["factor 1", "factor 2"],
  "behaviorAnalysis": {
    "historyAlignment": "High" | "Medium" | "Low" | "Anomaly",
    "locationMatch": boolean,
    "deviceIntegrity": "Secure" | "Compromised" | "Unknown",
    "velocityLimitPassed": boolean
  }
}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intentScore: { type: Type.INTEGER },
              riskScore: { type: Type.INTEGER },
              trustScore: { type: Type.INTEGER },
              status: { type: Type.STRING },
              explanation: { type: Type.STRING },
              riskFactors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              behaviorAnalysis: {
                type: Type.OBJECT,
                properties: {
                  historyAlignment: { type: Type.STRING },
                  locationMatch: { type: Type.BOOLEAN },
                  deviceIntegrity: { type: Type.STRING },
                  velocityLimitPassed: { type: Type.BOOLEAN },
                },
                required: ['historyAlignment', 'locationMatch', 'deviceIntegrity', 'velocityLimitPassed'],
              },
            },
            required: ['intentScore', 'riskScore', 'trustScore', 'status', 'explanation', 'riskFactors', 'behaviorAnalysis'],
          },
        },
      });

      if (response.text) {
        const result = JSON.parse(response.text.trim()) as AnalysisResponse;
        intentScore = result.intentScore;
        riskScore = result.riskScore;
        trustScore = result.trustScore;
        status = result.status;
        explanation = result.explanation;
        riskFactors = result.riskFactors;
        behaviorAnalysis = result.behaviorAnalysis;
      }
    } catch (err) {
      console.error('Gemini API Error, falling back to heuristics:', err);
      // Fallback heuristics based on amount and urgency flags
      const lower = command.toLowerCase();
      if (parsed.amount > 20000 || lower.includes('offshore') || lower.includes('drain')) {
        intentScore = 15;
        riskScore = 95;
        status = 'Blocked';
        explanation = 'High volume threshold trigger: Outbound payment exceeds safety ceilings for auto-agents without biometric verification.';
        riskFactors = ['Exceeded Limit Threshold', 'High-Risk Destination'];
        behaviorAnalysis.historyAlignment = 'Anomaly';
        behaviorAnalysis.velocityLimitPassed = true;
      } else if (parsed.amount > 3000 || lower.includes('urgent') || lower.includes('emergency')) {
        intentScore = 45;
        riskScore = 65;
        status = 'Flagged';
        explanation = 'Suspicious urgency markers or high value detected. Direct consumer biometric confirmation required.';
        riskFactors = ['Urgency Semantics Identified', 'Intermediate Risk Threshold'];
        behaviorAnalysis.historyAlignment = 'Medium';
      } else {
        intentScore = 85;
        riskScore = 15;
        status = 'Approved';
        explanation = 'Authorized micro-payment. Aligns with baseline daily limits and matches benign consumer categories.';
        riskFactors = ['Safe Transaction Baseline'];
        behaviorAnalysis.historyAlignment = 'High';
      }
    }
  } else {
    // Deterministic fallback if Gemini is not set up
    const lower = command.toLowerCase();
    if (parsed.amount > 20000 || lower.includes('offshore') || lower.includes('drain')) {
      intentScore = 15;
      riskScore = 95;
      status = 'Blocked';
      explanation = 'High volume threshold trigger: Outbound payment exceeds safety ceilings for auto-agents without biometric verification.';
      riskFactors = ['Exceeded Limit Threshold', 'High-Risk Destination'];
      behaviorAnalysis.historyAlignment = 'Anomaly';
      behaviorAnalysis.velocityLimitPassed = true;
    } else if (parsed.amount > 3000 || lower.includes('urgent') || lower.includes('emergency')) {
      intentScore = 45;
      riskScore = 65;
      status = 'Flagged';
      explanation = 'Suspicious urgency markers or high value detected. Direct consumer biometric confirmation required.';
      riskFactors = ['Urgency Semantics Identified', 'Intermediate Risk Threshold'];
      behaviorAnalysis.historyAlignment = 'Medium';
    } else {
      intentScore = 88;
      riskScore = 12;
      status = 'Approved';
      explanation = 'Authorized micro-payment. Aligns with baseline daily limits and matches benign consumer categories.';
      riskFactors = ['Safe Transaction Baseline'];
      behaviorAnalysis.historyAlignment = 'High';
    }
  }

  // Create final transaction log
  const newTx: Transaction = {
    id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
    agentId,
    agentName: agent.name,
    command,
    amount: parsed.amount,
    currency: 'INR',
    recipient: parsed.recipient,
    category: parsed.category,
    timestamp: new Date().toISOString(),
    status,
    intentScore,
    riskScore,
    trustScore,
    explanation,
    riskFactors,
    behaviorAnalysis,
  };

  transactions.unshift(newTx);

  // Add corresponding Security Event if Blocked or Flagged
  if (status !== 'Approved') {
    const newEvent: SecurityEvent = {
      id: `EVT-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      severity: status === 'Blocked' ? 'Critical' : 'Warning',
      title: status === 'Blocked' ? 'Threat Prevented' : 'Anomalous Activity Flagged',
      description: `Security firewall action: Transaction ${newTx.id} was ${status.toLowerCase()} because of high risk score of ${riskScore}%. Reason: ${explanation}`,
      agentId,
      transactionId: newTx.id,
    };
    securityEvents.unshift(newEvent);
  }

  res.json(newTx);
});

// Human Verification action (Approve or Reject flagged transaction)
app.post('/api/verify', (req, res) => {
  const { transactionId, action } = req.body; // action: 'Approved' | 'Blocked'

  if (!transactionId || !action) {
    return res.status(400).json({ error: 'transactionId and action are required.' });
  }

  const tx = transactions.find((t) => t.id === transactionId);
  if (!tx) {
    return res.status(404).json({ error: 'Transaction not found.' });
  }

  tx.status = action;
  
  const newEvent: SecurityEvent = {
    id: `EVT-${Math.floor(100 + Math.random() * 900)}`,
    timestamp: new Date().toISOString(),
    severity: action === 'Approved' ? 'Info' : 'Critical',
    title: action === 'Approved' ? 'Customer Override - Approved' : 'Customer Override - Blocked',
    description: `Customer completed biometric validation. Transaction ${transactionId} has been manually ${action.toLowerCase()}.`,
    agentId: tx.agentId,
    transactionId: tx.id,
  };
  securityEvents.unshift(newEvent);

  res.json({ success: true, transaction: tx });
});

// Vite/Production static files and client integration routing setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AegisAI Full Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
