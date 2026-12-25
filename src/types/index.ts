export type Language = 'en' | 'ar';

export type NavigationTab =
  | 'assistant'
  | 'checker'
  | 'call_scam'
  | 'sms_message'
  | 'link_checker'
  | 'knowledge'
  | 'reports'
  | 'family_safety'
  | 'safety_tips'
  | 'privacy'
  | 'settings'
  | 'soc_operations';

export type ScamCategory =
  | 'bank_impersonation'
  | 'government_authority'
  | 'delivery_customs'
  | 'job_visa_fraud'
  | 'investment_crypto'
  | 'phishing_credentials'
  | 'urgency_threat'
  | 'safe_likely_legitimate';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface DetectedIndicator {
  id: string;
  title: string;
  detail: string;
  severity: 'high' | 'medium' | 'low';
}

export interface AssessmentResult {
  id: string;
  timestamp: number;
  inputType: 'voice' | 'text';
  rawInput: string;
  category: ScamCategory;
  categoryLabel: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0 to 100 heuristic
  detectedIndicators: DetectedIndicator[];
  whyItMatters: string;
  safeNextSteps: string[];
  additionalInfoNeeded: string[];
  uaeContextNote: string;
  engineVersion: string;
  isAiGenerated: boolean; // False for built-in local assessments
  disclaimer: string;
}

export interface PresetScenario {
  id: string;
  title: string;
  category: ScamCategory;
  categoryLabel: string;
  text: string;
  expectedRisk: RiskLevel;
  sourceType: 'sms' | 'whatsapp' | 'call' | 'email';
}

export interface KnowledgeArticle {
  id: string;
  category: ScamCategory;
  title: string;
  summary: string;
  redFlags: string[];
  commonTactics: string[];
  safePractices: string[];
  uaeSpecificNote: string;
  verifiedOfficialContact: string;
}

export interface ServiceStatus {
  id: string;
  name: string;
  readiness: 'available' | 'preview';
  status: 'active' | 'not_connected' | 'fallback_ready';
  description: string;
  technicalNote: string;
}
