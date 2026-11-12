export interface ComparativeMetric {
  name: string;
  category: "Performance" | "UX & Core Vitals" | "Architecture" | "Automation";
  currentValue: string;
  currentScore: number; // 0-100
  currentStatus: "Critical" | "Warning" | "Good";
  dplsValue: string;
  dplsScore: number; // 90-100
  improvement: string;
  explanation: string;
}

export interface BottleneckItem {
  title: string;
  impact: "Critical" | "High" | "Medium";
  category: string;
  currentIssue: string;
  dplsFix: string;
}

export interface ArchitectureLayerComparison {
  layer: string;
  currentStack: string;
  dplsEngineered: string;
  benefit: string;
}

export interface RoadmapPhase {
  phase: string;
  days: string;
  focus: string;
  deliverables: string[];
}

export interface LighthouseCategories {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

export interface CoreWebVitalsSummary {
  fcp: string;
  lcp: string;
  tbt: string;
  cls: string;
  speedIndex: string;
  ttfb: string;
}

export type AuditSource = "google-psi" | "dom-simulation";

export interface SecurityHeadersCheck {
  hasHsts: boolean;
  hasCsp: boolean;
  hasXFrameOptions: boolean;
  hasXContentTypeOptions: boolean;
  hasReferrerPolicy: boolean;
  exposedPoweredBy: string | null;
  securityScore: number;
}

export interface SeoAuditCheck {
  hasTitle: boolean;
  titleLength: number;
  hasMetaDescription: boolean;
  metaDescriptionLength: number;
  h1Count: number;
  hasCanonical: boolean;
  hasViewport: boolean;
  hasOpenGraph: boolean;
  hasRobotsTxt: boolean;
  hasSitemapXml: boolean;
  schemaTypes: string[];
}

export interface DetectedTechProfile {
  framework: string;
  hosting: string;
  database: string;
  cmsOrBuilder: string | null;
  scriptsCount: number;
  blockingScriptsCount: number;
  unoptimizedImagesCount: number;
  totalImagesCount: number;
  htmlSizeKb: number;
  securityHeaders: SecurityHeadersCheck;
  seoAudit: SeoAuditCheck;
}

export interface WorkflowRecommendation {
  leakId: string;
  leakLabel: string;
  shortLabel: string;
  currentManualProcess: string;
  dplsAutomationSolution: string;
  weeklyHoursSaved: number;
}

export interface WorkflowAuditSummary {
  manualLeaks: string[];
  estimatedWeeklyHoursWasted: number;
  estimatedAnnualSavingsUsd: string;
  recommendedAutomations: WorkflowRecommendation[];
}

export interface ArchitectureBlueprint {
  summary: string;
  generatedBy: "gemini-ai" | "deterministic-engine";
  dbSchemaCode: string;
  apiPatternCode: string;
  envVarsNeeded: string[];
}

export interface ComparativeAuditResult {
  id: string;
  url: string;
  domain: string;
  strategy: "desktop" | "mobile";
  scannedAt: string;
  auditSource: AuditSource;
  auditSourceNote: string;
  overallScoreCurrent: number;
  overallScoreDpls: number;
  gradeCurrent: string;
  gradeDpls: string;
  categories: LighthouseCategories;
  coreWebVitals: CoreWebVitalsSummary;
  businessImpact: {
    conversionLift: string;
    bounceRateReduction: string;
    pageSpeedMultiplier: string;
    annualTimeSavedHours: string;
  };
  detectedStack: DetectedTechProfile;
  workflowAudit: WorkflowAuditSummary;
  architectureBlueprint: ArchitectureBlueprint;
  metrics: ComparativeMetric[];
  bottlenecks: BottleneckItem[];
  architectureComparison: ArchitectureLayerComparison[];
  roadmap14Day: RoadmapPhase[];
  roadmapPlan1: RoadmapPhase[];
  roadmapPlan2: RoadmapPhase[];
  shareToken?: string;
}

export type LeadStatus = "New" | "Pitched" | "Booked" | "Closed";

export interface LeadCapturePayload {
  name: string;
  email: string;
  company?: string;
  url: string;
  auditId?: string;
  currentScore?: number;
  dplsScore?: number;
  bottlenecks?: BottleneckItem[];
  selectedPlan?: "sprint" | "retainer";
  manualLeaks?: string[];
  weeklyHoursWasted?: number;
  shareToken?: string;
  shareUrl?: string;
  auditResult?: ComparativeAuditResult;
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  company: string;
  url: string;
  domain: string;
  auditId: string;
  currentScore: number;
  dplsScore: number;
  selectedPlan: "sprint" | "retainer";
  bottlenecksCount: number;
  topBottleneck: string;
  manualLeaks: string[];
  weeklyHoursWasted: number;
  emailSent: boolean;
  emailProvider: string;
  shareUrl: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}
