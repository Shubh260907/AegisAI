export interface BehaviorAnalysis {
  historyAlignment: 'High' | 'Medium' | 'Low' | 'Anomaly';
  locationMatch: boolean;
  deviceIntegrity: 'Secure' | 'Compromised' | 'Unknown';
  velocityLimitPassed: boolean;
}

export interface Transaction {
  id: string;
  agentId: string;
  agentName: string;
  command: string;
  amount: number;
  currency: string;
  recipient: string;
  category: string;
  timestamp: string;
  status: 'Approved' | 'Blocked' | 'Flagged';
  intentScore: number;
  riskScore: number;
  trustScore: number;
  explanation: string;
  riskFactors: string[];
  behaviorAnalysis: BehaviorAnalysis;
}

export interface AgentPermissions {
  makeTransfers: boolean;
  readBalance: boolean;
  addNewBeneficiaries: boolean;
  autoApproveBelowAmount: number;
}

export interface Agent {
  id: string;
  name: string;
  version: string;
  developer: string;
  certificateStatus: 'Valid' | 'Revoked' | 'Expired';
  trustScore: number;
  allowedCategories: string[];
  maxDailyLimit: number;
  integrityScore: number;
  lastCheckIn: string;
  permissions: AgentPermissions;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  severity: 'Info' | 'Warning' | 'Critical';
  title: string;
  description: string;
  agentId?: string;
  transactionId?: string;
}

export interface AnalysisResponse {
  intentScore: number;
  riskScore: number;
  trustScore: number;
  status: 'Approved' | 'Blocked' | 'Flagged';
  explanation: string;
  riskFactors: string[];
  behaviorAnalysis: BehaviorAnalysis;
}
