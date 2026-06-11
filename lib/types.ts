export type WorkflowUrgency = "Low" | "Medium" | "High";

export type PatientSex = "female" | "male" | "unknown";

export type AuditActor = "system" | "ai" | "staff";

export type AnalysisMode = "idle" | "analyzing" | "analyzed";

export type ReviewAction = "approve" | "request-info" | "escalate";

export type GuidedDemoStage =
  | "idle"
  | "loading"
  | "processing"
  | "extraction"
  | "workflow"
  | "priorAuth"
  | "humanReview"
  | "audit"
  | "complete";

export type HumanReviewStatus =
  | "Draft AI Output"
  | "Staff Reviewed"
  | "Missing Info Requested"
  | "Escalated to Specialist";

export type ReadinessStatus = "ready" | "missing" | "review";

export type ReadinessChecklistItem = {
  item: string;
  status: ReadinessStatus;
  reason: string;
};

export type EditableReviewField =
  | "suspectedCondition"
  | "eye"
  | "urgency"
  | "route"
  | "missingInformation";

export type EditableReviewFields = {
  suspectedCondition: string;
  eye: string;
  urgency: WorkflowUrgency;
  route: string;
  missingInformation: string;
};

export type SyntheticReferralCase = {
  id: string;
  title: string;
  shortDescription: string;
  patientInitials: string;
  age: number;
  source: string;
  receivedAt: string;
  referralNote: string;
  insurance: string;
  expectedUrgency: WorkflowUrgency;
  tags: string[];
  syntheticPatient: true;
  patientMetadata: {
    displayName: string;
    age: number;
    sex: "F" | "M";
    laterality?: string;
    insurance: string;
    referralSource: string;
  };
};

export type RetinaWorkflowAnalysis = {
  patient: {
    age?: number;
    sex?: PatientSex;
  };
  clinicalSummary: {
    suspectedCondition: string;
    eye: string;
    symptoms: string[];
    duration?: string;
    priorTreatment?: string;
    lastInjection?: string;
    imagingMentioned: string[];
    visualAcuity?: Record<string, string>;
    history: string[];
    medications: string[];
    allergies?: string;
  };
  workflow: {
    route: string;
    urgency: WorkflowUrgency;
    urgencyReason: string;
    schedulingRecommendation: string;
    priorAuthFlag: boolean;
    missingInformation: string[];
  };
  humanReview: {
    status: string;
    reason: string;
  };
  confidence: {
    extraction: number;
    routing: number;
    priorAuth: number;
  };
  priorAuth: {
    needed: boolean;
    detectedInsurance: string | null;
    readinessScore: number;
    checklist: ReadinessChecklistItem[];
  };
  scheduling: {
    route: string;
    recommendedWindow: string;
    checklist: ReadinessChecklistItem[];
  };
  auditEvents: Array<{
    id: string;
    time: string;
    actor: AuditActor;
    event: string;
    detail: string;
  }>;
  disclaimer: string;
};
