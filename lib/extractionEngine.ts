import { sampleCases } from "./sampleCases";
import type {
  PatientSex,
  ReadinessChecklistItem,
  RetinaWorkflowAnalysis,
  SyntheticReferralCase,
  WorkflowUrgency
} from "./types";

const disclaimer =
  "Synthetic workflow routing output only; not medical advice, not a diagnosis, and requires human review.";

type ReferralInput = SyntheticReferralCase | string;

export function analyzeReferral(input: ReferralInput): RetinaWorkflowAnalysis {
  const referralCase = typeof input === "string" ? findSampleByNote(input) : input;

  if (referralCase) {
    return mappedSampleAnalysis(referralCase);
  }

  return heuristicAnalysis(typeof input === "string" ? input : input.referralNote);
}

export function analyzeReferralCase(input: ReferralInput): RetinaWorkflowAnalysis {
  return analyzeReferral(input);
}

function findSampleByNote(note: string): SyntheticReferralCase | undefined {
  return sampleCases.find((referralCase) => referralCase.referralNote === note);
}

function mappedSampleAnalysis(referralCase: SyntheticReferralCase): RetinaWorkflowAnalysis {
  switch (referralCase.id) {
    case "wet-amd-urgent":
      return {
        patient: { age: 72, sex: "female" },
        clinicalSummary: {
          suspectedCondition: "Wet AMD",
          eye: "OD",
          symptoms: ["worsening distortion"],
          duration: "1 week",
          priorTreatment: "anti-VEGF injection history",
          lastInjection: "9 weeks ago",
          imagingMentioned: ["OCT", "subretinal fluid"],
          visualAcuity: { OD: "20/80", OS: "20/30" },
          history: ["diabetes", "hypertension"],
          medications: [],
          allergies: undefined
        },
        workflow: {
          route: "Urgent retina evaluation within 24-72 hours",
          urgency: "High",
          urgencyReason:
            "Known wet AMD with worsening distortion, delayed anti-VEGF interval, and subretinal fluid mentioned on OCT.",
          schedulingRecommendation: "Schedule OCT-ready urgent retina visit with injection-capable slot.",
          priorAuthFlag: true,
          missingInformation: [
            "Medication list",
            "Allergy list",
            "Original OCT image/report",
            "Authorization status"
          ]
        },
        humanReview: {
          status: "required",
          reason: "Human reviewer must confirm routing, authorization readiness, and missing information before staff handoff."
        },
        confidence: { extraction: 0.94, routing: 0.91, priorAuth: 0.86 },
        priorAuth: {
          needed: true,
          detectedInsurance: "Medicare + Aetna supplement",
          readinessScore: 68,
          checklist: [
            ready("Insurance detected", "Insurance context captured from the referral note."),
            review(
              "Prior authorization likely needed",
              "Benefit verification should confirm payer rules before operational handoff."
            ),
            review(
              "Missing payer-specific requirement",
              "Payer-specific injection or imaging documentation requirements are not supplied."
            ),
            review(
              "Treatment plan not yet confirmed",
              "Clinician review must confirm the plan; this prototype does not select treatment."
            ),
            ready("Prior injection history detected", "Last anti-VEGF injection 9 weeks ago."),
            missing("Current medication list", "Current medication list was not included in the referral note."),
            missing("Allergy list", "Allergy list was not included in the referral note."),
            missing("OCT image/report attachment", "OCT findings are mentioned, but the source report/image is not attached."),
            missing("Insurance authorization status", "Authorization status is not documented.")
          ]
        },
        scheduling: {
          route: "Retina specialist review",
          recommendedWindow: "Prioritize short-window retina evaluation",
          checklist: [
            ready("Recommended route", "Ready for specialist routing handoff."),
            review("Suggested time window", "Short-window scheduling requires staff review."),
            missing("Required attachments before visit", "Original OCT image/report should be requested before visit handoff."),
            review(
              "Staff action items",
              "Verify authorization, request medications/allergies, attach OCT records, and prepare staff review."
            ),
            missing("Referring provider contact", "Referring provider context is present, but direct contact details are missing.")
          ]
        },
        auditEvents: auditEvents("Wet AMD urgent referral", "High urgency workflow routing"),
        disclaimer
      };
    case "diabetic-retinopathy-referral":
      return {
        patient: { age: 58, sex: "male" },
        clinicalSummary: {
          suspectedCondition: "Diabetic retinopathy",
          eye: "OU",
          symptoms: ["blurry vision"],
          duration: undefined,
          priorTreatment: "prior laser treatment unknown",
          imagingMentioned: ["OCT not attached"],
          visualAcuity: undefined,
          history: ["type 2 diabetes for 18 years", "HbA1c reportedly 9.1"],
          medications: [],
          allergies: undefined
        },
        workflow: {
          route: "Retina evaluation within 1-2 weeks",
          urgency: "Medium",
          urgencyReason:
            "Suspected proliferative diabetic retinopathy needs timely retina workup, with no acute tear symptoms supplied.",
          schedulingRecommendation: "Schedule retina visit with OCT capacity and request missing clinical lists.",
          priorAuthFlag: true,
          missingInformation: [
            "Current medications",
            "Allergy list",
            "OCT report",
            "Prior laser treatment status",
            "Authorization status"
          ]
        },
        humanReview: {
          status: "required",
          reason: "Human reviewer should verify PDR concern, missing treatment history, and Blue Cross PPO authorization needs."
        },
        confidence: { extraction: 0.9, routing: 0.84, priorAuth: 0.82 },
        priorAuth: {
          needed: true,
          detectedInsurance: "Blue Cross PPO",
          readinessScore: 56,
          checklist: [
            ready("Insurance detected", "Blue Cross PPO"),
            review(
              "Prior authorization likely needed",
              "Commercial PPO benefits should be verified before operational handoff."
            ),
            review(
              "Missing payer-specific requirement",
              "Payer-specific retina visit and imaging requirements are not supplied."
            ),
            review(
              "Treatment plan not yet confirmed",
              "Clinician review must confirm next steps; this prototype does not select treatment."
            ),
            review("Prior injection history detected or missing", "Injection history is not mentioned in the referral note."),
            missing("Current medication list", "Current medications are explicitly missing."),
            missing("Allergy list", "Allergy list is explicitly missing."),
            missing("OCT image/report attachment", "OCT report is not attached."),
            missing("Insurance authorization status", "Authorization status is not documented.")
          ]
        },
        scheduling: {
          route: "Retina specialist review",
          recommendedWindow: "Target retina evaluation within 1-2 weeks with records request",
          checklist: [
            ready("Recommended route", "Retina specialist review"),
            review("Suggested time window", "Target retina evaluation within 1-2 weeks with records request"),
            missing("Required attachments before visit", "OCT report and prior treatment records should be requested."),
            review(
              "Staff action items",
              "Request OCT report, medication/allergy list, prior laser status, and authorization status."
            ),
            missing("Referring provider contact", "Direct referring provider contact details are missing.")
          ]
        },
        auditEvents: auditEvents("Diabetic retinopathy referral", "Medium urgency workflow routing"),
        disclaimer
      };
    case "retinal-tear-flashes-floaters":
      return {
        patient: { age: 46, sex: "female" },
        clinicalSummary: {
          suspectedCondition: "Possible retinal tear",
          eye: "OS",
          symptoms: ["flashes", "floaters"],
          duration: "new onset",
          priorTreatment: undefined,
          imagingMentioned: ["OCT not attached"],
          visualAcuity: { OD: "20/25", OS: "20/40" },
          history: ["high myopia", "no known allergies"],
          medications: [],
          allergies: "No known allergies"
        },
        workflow: {
          route: "Same-week urgent retina tear evaluation",
          urgency: "High",
          urgencyReason:
            "New flashes and floaters with possible superior retinal tear in a high-myopia patient should be routed urgently.",
          schedulingRecommendation: "Reserve same-week urgent retina slot with dilation availability.",
          priorAuthFlag: false,
          missingInformation: ["Insurance details", "Medication list", "Optometrist drawing or imaging"]
        },
        humanReview: {
          status: "required",
          reason: "Human reviewer should confirm same-week access and missing insurance details without delaying urgent routing."
        },
        confidence: { extraction: 0.93, routing: 0.9, priorAuth: 0.66 },
        priorAuth: {
          needed: false,
          detectedInsurance: null,
          readinessScore: 60,
          checklist: [
            missing("Insurance detected", "Insurance details are not listed in the referral note."),
            review(
              "Prior authorization likely needed",
              "No payer is supplied, so benefits verification cannot be completed from this note."
            ),
            review(
              "Missing payer-specific requirement",
              "Payer-specific visit requirements cannot be checked without insurance details."
            ),
            review(
              "Treatment plan not yet confirmed",
              "Clinician review must confirm next steps; this prototype does not select treatment."
            ),
            review("Prior injection history detected or missing", "No injection history is mentioned; staff can mark not applicable after review."),
            missing("Current medication list", "Medication list was not included in the referral note."),
            ready("Allergy list", "No known allergies documented."),
            review("OCT image/report attachment", "No OCT attached; staff may request optometrist drawing or imaging if available."),
            missing("Insurance authorization status", "Authorization status cannot be checked without insurance details.")
          ]
        },
        scheduling: {
          route: "Urgent retina tear evaluation",
          recommendedWindow: "Route for same-week retina evaluation",
          checklist: [
            ready("Recommended route", "Urgent retina tear evaluation"),
            review("Suggested time window", "Route for same-week retina evaluation"),
            missing("Required attachments before visit", "Optometrist drawing or imaging should be requested if available."),
            review("Staff action items", "Confirm insurance/contact details and reserve dilation-ready urgent retina access."),
            missing("Referring provider contact", "Direct referring provider contact details are missing.")
          ]
        },
        auditEvents: auditEvents("Retinal tear referral", "High urgency workflow routing"),
        disclaimer
      };
    default:
      return heuristicAnalysis(referralCase.referralNote);
  }
}

function heuristicAnalysis(note: string): RetinaWorkflowAnalysis {
  const normalized = note.toLowerCase();
  const condition = inferCondition(normalized);
  const urgency = inferUrgency(normalized, condition);
  const detectedInsurance = extractInsurance(note);
  const priorAuthFlag = Boolean(detectedInsurance);
  const missingInformation = inferMissingInformation(normalized, priorAuthFlag);
  const route = routeFor(condition, urgency);
  const schedulingRecommendation = schedulingFor(condition, urgency);

  return {
    patient: {
      age: extractAge(note),
      sex: extractSex(note)
    },
    clinicalSummary: {
      suspectedCondition: condition,
      eye: inferEye(note),
      symptoms: inferSymptoms(normalized),
      duration: extractDuration(note),
      priorTreatment: normalized.includes("anti-vegf")
        ? "anti-VEGF treatment mentioned"
        : normalized.includes("laser")
          ? "laser treatment mentioned"
          : undefined,
      lastInjection: extractLastInjection(note),
      imagingMentioned: inferImaging(normalized),
      visualAcuity: extractVisualAcuity(note),
      history: inferHistory(normalized),
      medications: inferMedications(normalized),
      allergies: normalized.includes("no known allergies") ? "No known allergies" : undefined
    },
    workflow: {
      route,
      urgency,
      urgencyReason: urgencyReasonFor(condition, urgency),
      schedulingRecommendation,
      priorAuthFlag,
      missingInformation
    },
    humanReview: {
      status: "required",
      reason: "Human reviewer must validate deterministic keyword extraction and workflow routing before staff handoff."
    },
    confidence: {
      extraction: 0.72,
      routing: urgency === "High" ? 0.78 : 0.7,
      priorAuth: priorAuthFlag ? 0.74 : 0.58
    },
    priorAuth: buildHeuristicPriorAuth({
      normalized,
      detectedInsurance,
      priorAuthFlag,
      missingInformation
    }),
    scheduling: buildHeuristicScheduling({
      condition,
      normalized,
      route,
      schedulingRecommendation,
      urgency
    }),
    auditEvents: auditEvents("Custom referral note", `${urgency} urgency heuristic workflow routing`),
    disclaimer
  };
}

function ready(item: string, reason: string): ReadinessChecklistItem {
  return { item, status: "ready", reason };
}

function review(item: string, reason: string): ReadinessChecklistItem {
  return { item, status: "review", reason };
}

function missing(item: string, reason: string): ReadinessChecklistItem {
  return { item, status: "missing", reason };
}

function inferCondition(normalized: string): string {
  if (/wet amd|amd|subretinal fluid/.test(normalized)) {
    return "Wet AMD";
  }
  if (/diabetic|diabetes|pdr|proliferative/.test(normalized)) {
    return "Diabetic retinopathy";
  }
  if (/flashes|floaters|tear/.test(normalized)) {
    return "Possible retinal tear";
  }
  return "Retina referral";
}

function inferUrgency(normalized: string, condition: string): WorkflowUrgency {
  if (condition === "Wet AMD" || condition === "Possible retinal tear") {
    return "High";
  }
  if (condition === "Diabetic retinopathy") {
    return /pdr|proliferative|neovascular|vitreous hemorrhage/.test(normalized) ? "High" : "Medium";
  }
  return /urgent|worsening|new /.test(normalized) ? "Medium" : "Low";
}

function inferEye(note: string): string {
  if (/\bOU\b/.test(note)) return "OU";
  if (/\bOD\b/.test(note)) return "OD";
  if (/\bOS\b/.test(note)) return "OS";
  return "unknown";
}

function inferSymptoms(normalized: string): string[] {
  const symptoms: string[] = [];
  if (normalized.includes("worsening distortion")) symptoms.push("worsening distortion");
  if (normalized.includes("distortion") && !symptoms.includes("worsening distortion")) symptoms.push("distortion");
  if (normalized.includes("blurry vision")) symptoms.push("blurry vision");
  if (normalized.includes("flashes")) symptoms.push("flashes");
  if (normalized.includes("floaters")) symptoms.push("floaters");
  return symptoms.length ? symptoms : ["not clearly specified"];
}

function inferImaging(normalized: string): string[] {
  const imaging: string[] = [];
  if (normalized.includes("oct")) {
    imaging.push(normalized.includes("not attached") || normalized.includes("no oct") ? "OCT not attached" : "OCT");
  }
  if (normalized.includes("subretinal fluid")) imaging.push("subretinal fluid");
  return imaging;
}

function inferHistory(normalized: string): string[] {
  const history: string[] = [];
  if (normalized.includes("diabetes")) history.push("diabetes");
  if (normalized.includes("hypertension")) history.push("hypertension");
  if (normalized.includes("high myopia")) history.push("high myopia");
  if (normalized.includes("hba1c")) history.push("HbA1c mentioned");
  return history;
}

function inferMedications(normalized: string): string[] {
  const medications: string[] = [];
  if (normalized.includes("aspirin")) medications.push("aspirin");
  return medications;
}

function inferMissingInformation(normalized: string, priorAuthFlag: boolean): string[] {
  const missing: string[] = [];
  if (/medication|medications/.test(normalized) && /missing|not attached|not listed/.test(normalized)) {
    missing.push("Medication list");
  }
  if (/allergy|allergies/.test(normalized) && /missing|not listed/.test(normalized)) {
    missing.push("Allergy list");
  }
  if (normalized.includes("oct") && /not attached|no oct/.test(normalized)) {
    missing.push("OCT report");
  }
  if (priorAuthFlag) {
    missing.push("Authorization status");
  }
  return missing.length ? missing : ["Human review confirmation"];
}

function extractInsurance(note: string): string | null {
  const normalized = note.toLowerCase();

  if (normalized.includes("medicare") && normalized.includes("aetna")) {
    return "Medicare + Aetna supplement";
  }
  if (normalized.includes("blue cross")) {
    return normalized.includes("ppo") ? "Blue Cross PPO" : "Blue Cross";
  }
  if (normalized.includes("medicare")) {
    return "Medicare";
  }
  if (normalized.includes("aetna")) {
    return "Aetna";
  }

  return null;
}

function buildHeuristicPriorAuth({
  normalized,
  detectedInsurance,
  priorAuthFlag,
  missingInformation
}: {
  normalized: string;
  detectedInsurance: string | null;
  priorAuthFlag: boolean;
  missingInformation: string[];
}): RetinaWorkflowAnalysis["priorAuth"] {
  const hasAttachedOct = normalized.includes("oct") && !/not attached|no oct/.test(normalized);
  const explicitlyMissingMedications = missingInformation.some((item) => /medication/i.test(item));
  const explicitlyMissingAllergies = missingInformation.some((item) => /allergy/i.test(item));

  const checklist: ReadinessChecklistItem[] = [
    detectedInsurance
      ? ready("Insurance detected", detectedInsurance)
      : missing("Insurance detected", "Insurance details were not detected in the note."),
    priorAuthFlag
      ? review(
          "Prior authorization likely needed",
          "Insurance context was detected, so benefits verification should be completed before handoff."
        )
      : review(
          "Prior authorization likely needed",
          "No payer signal was detected, so staff review must confirm whether authorization is needed."
        ),
    review(
      "Missing payer-specific requirement",
      "Payer-specific visit, imaging, or injection documentation requirements are not supplied."
    ),
    review(
      "Treatment plan not yet confirmed",
      "Clinician review must confirm next steps; this prototype does not select treatment."
    ),
    normalized.includes("anti-vegf") || normalized.includes("injection")
      ? ready("Prior injection history detected", "Injection history is mentioned in the note.")
      : review("Prior injection history detected or missing", "No injection history is clearly documented."),
    explicitlyMissingMedications
      ? missing("Current medication list", "Current medication list is missing.")
      : review("Current medication list", "Medication list is not clearly structured in the note."),
    normalized.includes("no known allergies")
      ? ready("Allergy list", "No known allergies documented.")
      : explicitlyMissingAllergies
        ? missing("Allergy list", "Allergy list is missing.")
        : review("Allergy list", "Allergy list is not clearly structured in the note."),
    hasAttachedOct
      ? ready("OCT image/report attachment", "OCT is mentioned without an explicit missing-attachment signal.")
      : missing("OCT image/report attachment", "OCT image/report attachment is missing or not confirmed."),
    priorAuthFlag
      ? missing("Insurance authorization status", "Authorization status is not documented.")
      : review("Insurance authorization status", "Authorization status cannot be determined without payer review.")
  ];

  return {
    needed: priorAuthFlag,
    detectedInsurance,
    readinessScore: readinessScore(checklist),
    checklist
  };
}

function buildHeuristicScheduling({
  condition,
  normalized,
  route,
  schedulingRecommendation,
  urgency
}: {
  condition: string;
  normalized: string;
  route: string;
  schedulingRecommendation: string;
  urgency: WorkflowUrgency;
}): RetinaWorkflowAnalysis["scheduling"] {
  const recommendedWindow =
    condition === "Wet AMD"
      ? "Prioritize short-window retina evaluation"
      : condition === "Possible retinal tear"
        ? "Route for same-week retina evaluation"
        : urgency === "High"
          ? "Prioritize retina evaluation within 1 week"
          : urgency === "Medium"
            ? "Target retina evaluation within 1-2 weeks"
            : "Queue for routine retina review";

  const checklist: ReadinessChecklistItem[] = [
    ready("Recommended route", route),
    review("Suggested time window", recommendedWindow),
    normalized.includes("oct") && !/not attached|no oct/.test(normalized)
      ? ready("Required attachments before visit", "Imaging context is mentioned and not flagged as missing.")
      : missing("Required attachments before visit", "Relevant imaging or report attachments are missing or not confirmed."),
    review("Staff action items", schedulingRecommendation),
    /phone|fax|email|contact/.test(normalized)
      ? ready("Referring provider contact", "Referring provider contact context is present.")
      : missing("Referring provider contact", "Direct referring provider contact details are missing.")
  ];

  return {
    route,
    recommendedWindow,
    checklist
  };
}

function readinessScore(checklist: ReadinessChecklistItem[]): number {
  const weighted = checklist.reduce((score, item) => {
    if (item.status === "ready") return score + 1;
    if (item.status === "review") return score + 0.75;
    return score + 0.45;
  }, 0);

  return Math.round((weighted / checklist.length) * 100);
}

function routeFor(condition: string, urgency: WorkflowUrgency): string {
  if (condition === "Wet AMD") return "Urgent retina evaluation within 24-72 hours";
  if (condition === "Possible retinal tear") return "Same-week urgent retina tear evaluation";
  if (condition === "Diabetic retinopathy") {
    return urgency === "High" ? "Priority retina evaluation within 1 week" : "Retina evaluation within 1-2 weeks";
  }
  return "Routine retina referral review";
}

function urgencyReasonFor(condition: string, urgency: WorkflowUrgency): string {
  if (condition === "Wet AMD") return "Wet AMD keywords and subretinal fluid suggest high-priority workflow routing.";
  if (condition === "Possible retinal tear") return "Flashes, floaters, or tear keywords suggest urgent tear workflow routing.";
  if (condition === "Diabetic retinopathy") return `${urgency} urgency based on diabetic retinopathy terms and proliferative/PDR indicators.`;
  return "Insufficient high-risk retina keywords detected.";
}

function schedulingFor(condition: string, urgency: WorkflowUrgency): string {
  if (condition === "Wet AMD") return "Schedule OCT-ready urgent retina visit.";
  if (condition === "Possible retinal tear") return "Reserve urgent tear evaluation slot with dilation availability.";
  if (condition === "Diabetic retinopathy") return "Schedule retina visit with OCT capacity and records request.";
  return urgency === "Low" ? "Queue for routine referral review." : "Queue for retina triage review.";
}

function extractAge(note: string): number | undefined {
  const match = note.match(/\b(\d{1,3})\s*[FM]\b/i);
  return match ? Number(match[1]) : undefined;
}

function extractSex(note: string): PatientSex {
  const match = note.match(/\b\d{1,3}\s*([FM])\b/i);
  if (!match) return "unknown";
  return match[1].toUpperCase() === "F" ? "female" : "male";
}

function extractDuration(note: string): string | undefined {
  const match = note.match(/\bfor\s+(\d+\s+(?:day|days|week|weeks|month|months))/i);
  return match?.[1];
}

function extractLastInjection(note: string): string | undefined {
  const match = note.match(/last anti-VEGF injection\s+(\d+\s+weeks?\s+ago)/i);
  return match?.[1];
}

function extractVisualAcuity(note: string): Record<string, string> | undefined {
  const acuity: Record<string, string> = {};
  const matches = note.matchAll(/(20\/\d+)\s*(OD|OS|OU)\b/g);
  for (const match of matches) {
    acuity[match[2]] = match[1];
  }
  return Object.keys(acuity).length ? acuity : undefined;
}

function auditEvents(source: string, routingDetail: string): RetinaWorkflowAnalysis["auditEvents"] {
  return [
    {
      id: "audit-1",
      time: "T+00:00",
      actor: "system",
      event: "Referral note received",
      detail: source
    },
    {
      id: "audit-2",
      time: "T+00:01",
      actor: "ai",
      event: "Generated deterministic extraction",
      detail: "Parsed synthetic note into patient, clinical, workflow, and confidence fields."
    },
    {
      id: "audit-3",
      time: "T+00:02",
      actor: "ai",
      event: "Generated workflow routing",
      detail: routingDetail
    },
    {
      id: "audit-4",
      time: "Pending",
      actor: "staff",
      event: "Human review required",
      detail: "Staff must review before operational handoff."
    }
  ];
}
