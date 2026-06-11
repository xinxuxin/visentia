"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { motion } from "framer-motion";
import { AuditTimeline } from "@/components/AuditTimeline";
import { ExtractionPanel } from "@/components/ExtractionPanel";
import { FhirPreview } from "@/components/FhirPreview";
import { GuidedDemoCard } from "@/components/GuidedDemoCard";
import { HumanReviewPanel } from "@/components/HumanReviewPanel";
import { PriorAuthSchedulingPanel } from "@/components/PriorAuthSchedulingPanel";
import { ProcessingPipeline } from "@/components/ProcessingPipeline";
import { ReferralInput } from "@/components/ReferralInput";
import { WorkflowPanel } from "@/components/WorkflowPanel";
import { analyzeReferral } from "@/lib/extractionEngine";
import { sampleCases } from "@/lib/sampleCases";
import type {
  AnalysisMode,
  AuditActor,
  EditableReviewField,
  EditableReviewFields,
  GuidedDemoStage,
  HumanReviewStatus,
  RetinaWorkflowAnalysis,
  ReviewAction
} from "@/lib/types";

export function DemoControls() {
  const defaultCaseId = sampleCases[0].id;
  const guidedTimers = useRef<number[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(defaultCaseId);
  const [mode, setMode] = useState<AnalysisMode>("idle");
  const [activeStep, setActiveStep] = useState(-1);
  const [analysis, setAnalysis] = useState<RetinaWorkflowAnalysis | null>(null);
  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null);
  const [reviewStatus, setReviewStatus] = useState<HumanReviewStatus>("Draft AI Output");
  const [editedFields, setEditedFields] = useState<EditableReviewField[]>([]);
  const [guidedStage, setGuidedStage] = useState<GuidedDemoStage>("idle");

  const selectedCase = useMemo(
    () => sampleCases.find((referralCase) => referralCase.id === selectedCaseId) ?? sampleCases[0],
    [selectedCaseId]
  );

  useEffect(() => {
    if (mode !== "analyzing") {
      return;
    }

    const timers = [0, 1, 2, 3].map((step) =>
      window.setTimeout(() => setActiveStep(step), step * 700)
    );

    timers.push(
      window.setTimeout(() => {
        setAnalysis(withReviewStatus(analyzeReferral(selectedCase), "Draft AI Output"));
        setActiveStep(3);
        setMode("analyzed");
      }, 3000)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [mode, selectedCase]);

  useEffect(() => {
    return () => clearGuidedTimers(guidedTimers.current);
  }, []);

  function handleCaseChange(caseId: string) {
    clearGuidedTimers(guidedTimers.current);
    setSelectedCaseId(caseId);
    setMode("idle");
    setActiveStep(-1);
    setAnalysis(null);
    setReviewAction(null);
    setReviewStatus("Draft AI Output");
    setEditedFields([]);
    setGuidedStage("idle");
  }

  function handleReset() {
    clearGuidedTimers(guidedTimers.current);
    setSelectedCaseId(defaultCaseId);
    setMode("idle");
    setActiveStep(-1);
    setAnalysis(null);
    setReviewAction(null);
    setReviewStatus("Draft AI Output");
    setEditedFields([]);
    setGuidedStage("idle");
  }

  function handleAnalyze() {
    clearGuidedTimers(guidedTimers.current);
    setMode("analyzing");
    setActiveStep(0);
    setAnalysis(null);
    setReviewAction(null);
    setReviewStatus("Draft AI Output");
    setEditedFields([]);
    setGuidedStage("idle");
  }

  function handleGuidedDemo() {
    clearGuidedTimers(guidedTimers.current);
    setSelectedCaseId(defaultCaseId);
    setMode("idle");
    setActiveStep(-1);
    setAnalysis(null);
    setReviewAction(null);
    setReviewStatus("Draft AI Output");
    setEditedFields([]);
    setGuidedStage("loading");

    guidedTimers.current = [
      window.setTimeout(() => {
        setGuidedStage("processing");
        setMode("analyzing");
        setActiveStep(0);
      }, 650),
      window.setTimeout(() => setGuidedStage("extraction"), 3850),
      window.setTimeout(() => setGuidedStage("workflow"), 4550),
      window.setTimeout(() => setGuidedStage("priorAuth"), 5250),
      window.setTimeout(() => setGuidedStage("humanReview"), 5950),
      window.setTimeout(() => {
        setGuidedStage("audit");
        setAnalysis((current) =>
          current
            ? appendAuditEvents(current, [
                {
                  actor: "system",
                  event: "Guided demo playback completed",
                  detail: "Presenter mode highlighted extraction, routing, prior-auth readiness, and human review."
                }
              ])
            : current
        );
      }, 6650),
      window.setTimeout(() => setGuidedStage("complete"), 7600)
    ];
  }

  function handleSaveReview(fields: EditableReviewFields) {
    if (!analysis) return;

    const missingInformation = normalizeMissingInformation(fields.missingInformation);
    const nextAnalysis: RetinaWorkflowAnalysis = {
      ...analysis,
      clinicalSummary: {
        ...analysis.clinicalSummary,
        suspectedCondition: fields.suspectedCondition.trim(),
        eye: fields.eye.trim()
      },
      workflow: {
        ...analysis.workflow,
        urgency: fields.urgency,
        route: fields.route.trim(),
        missingInformation
      },
      scheduling: {
        ...analysis.scheduling,
        route: fields.route.trim()
      },
      humanReview: {
        status: "Staff Reviewed",
        reason: "Staff reviewer saved structured corrections for workflow handoff."
      }
    };

    const changedFields = changedReviewFields(analysis, nextAnalysis);
    const events =
      changedFields.length > 0
        ? correctionEvents(analysis, nextAnalysis, changedFields)
        : [
            {
              actor: "staff" as const,
              event: "Staff confirmed AI routing recommendation",
              detail: "No structured fields were changed during staff review."
            }
          ];

    setAnalysis(appendAuditEvents(nextAnalysis, events));
    setEditedFields((current) => uniqueFields([...current, ...changedFields]));
    setReviewStatus("Staff Reviewed");
    setReviewAction(null);
  }

  function handleApprove() {
    if (!analysis) return;

    setAnalysis(
      appendAuditEvents(withReviewStatus(analysis, "Staff Reviewed"), [
        {
          actor: "staff",
          event: "Staff confirmed AI routing recommendation",
          detail: "Staff reviewer approved the workflow draft for staff handoff."
        }
      ])
    );
    setReviewStatus("Staff Reviewed");
    setReviewAction("approve");
  }

  function handleRequestInfo() {
    if (!analysis) return;

    setAnalysis(
      appendAuditEvents(withReviewStatus(analysis, "Missing Info Requested"), [
        {
          actor: "staff",
          event: "Requested missing information follow-up",
          detail: "Staff reviewer requested missing information before workflow handoff."
        }
      ])
    );
    setReviewStatus("Missing Info Requested");
    setReviewAction("request-info");
  }

  function handleEscalate() {
    if (!analysis) return;

    setAnalysis(
      appendAuditEvents(withReviewStatus(analysis, "Escalated to Specialist"), [
        {
          actor: "staff",
          event: "Escalated to Retina Specialist",
          detail: "Staff reviewer escalated the case to retina specialist review."
        }
      ])
    );
    setReviewStatus("Escalated to Specialist");
    setReviewAction("escalate");
  }

  return (
    <div className="grid gap-5">
      <GuidedDemoCard stage={guidedStage} onRun={handleGuidedDemo} onReset={handleReset} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <GuidedFrame active={guidedStage === "loading"}>
          <ReferralInput
            cases={sampleCases}
            selectedCase={selectedCase}
            selectedCaseId={selectedCaseId}
            mode={mode}
            onCaseChange={handleCaseChange}
            onAnalyze={handleAnalyze}
            onReset={handleReset}
          />
        </GuidedFrame>
        <GuidedFrame active={guidedStage === "processing"}>
          <ProcessingPipeline mode={mode} activeStep={activeStep} />
        </GuidedFrame>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.06fr)_minmax(360px,0.94fr)]">
        <GuidedFrame active={guidedStage === "extraction"}>
          <ExtractionPanel
            analysis={analysis}
            mode={mode}
            reviewStatus={reviewStatus}
            editedFields={editedFields}
            onSaveReview={handleSaveReview}
          />
        </GuidedFrame>
        <GuidedFrame active={guidedStage === "workflow"}>
          <WorkflowPanel analysis={analysis} mode={mode} />
        </GuidedFrame>
      </div>

      <GuidedFrame active={guidedStage === "priorAuth"}>
        <PriorAuthSchedulingPanel analysis={analysis} mode={mode} />
      </GuidedFrame>

      <div className="grid gap-5 xl:grid-cols-2">
        <GuidedFrame active={guidedStage === "humanReview"}>
          <HumanReviewPanel
            analysis={analysis}
            mode={mode}
            reviewAction={reviewAction}
            reviewStatus={reviewStatus}
            onApprove={handleApprove}
            onRequestInfo={handleRequestInfo}
            onEscalate={handleEscalate}
          />
        </GuidedFrame>
        <GuidedFrame active={guidedStage === "audit"}>
          <AuditTimeline entries={analysis?.auditEvents ?? []} />
        </GuidedFrame>
      </div>

      <FhirPreview analysis={analysis} />
    </div>
  );
}

function GuidedFrame({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      animate={
        active
          ? {
              boxShadow: [
                "0 0 0 0 rgba(20,184,166,0)",
                "0 0 0 5px rgba(20,184,166,0.14)",
                "0 0 0 0 rgba(20,184,166,0)"
              ]
            }
          : { boxShadow: "0 0 0 0 rgba(20,184,166,0)" }
      }
      transition={active ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
      className={active ? "rounded-xl ring-2 ring-cyan-200/80" : "rounded-xl"}
    >
      {children}
    </motion.div>
  );
}

function clearGuidedTimers(timers: number[]) {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers.length = 0;
}

function withReviewStatus(
  analysis: RetinaWorkflowAnalysis,
  status: HumanReviewStatus
): RetinaWorkflowAnalysis {
  return {
    ...analysis,
    humanReview: {
      ...analysis.humanReview,
      status
    }
  };
}

function normalizeMissingInformation(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function changedReviewFields(
  previous: RetinaWorkflowAnalysis,
  next: RetinaWorkflowAnalysis
): EditableReviewField[] {
  const changed: EditableReviewField[] = [];

  if (previous.clinicalSummary.suspectedCondition !== next.clinicalSummary.suspectedCondition) {
    changed.push("suspectedCondition");
  }
  if (previous.clinicalSummary.eye !== next.clinicalSummary.eye) {
    changed.push("eye");
  }
  if (previous.workflow.urgency !== next.workflow.urgency) {
    changed.push("urgency");
  }
  if (previous.workflow.route !== next.workflow.route) {
    changed.push("route");
  }
  if (previous.workflow.missingInformation.join("|") !== next.workflow.missingInformation.join("|")) {
    changed.push("missingInformation");
  }

  return changed;
}

function correctionEvents(
  previous: RetinaWorkflowAnalysis,
  next: RetinaWorkflowAnalysis,
  changedFields: EditableReviewField[]
) {
  return changedFields.map((field) => {
    if (field === "suspectedCondition") {
      return staffEvent(
        `Staff updated suspected condition from ${previous.clinicalSummary.suspectedCondition} to ${next.clinicalSummary.suspectedCondition}`,
        "Structured clinical summary corrected by staff reviewer."
      );
    }
    if (field === "eye") {
      return staffEvent(
        `Staff updated eye from ${previous.clinicalSummary.eye} to ${next.clinicalSummary.eye}`,
        "Laterality corrected during human review."
      );
    }
    if (field === "urgency") {
      return staffEvent(
        `Staff updated urgency from ${previous.workflow.urgency} to ${next.workflow.urgency}`,
        "Workflow urgency corrected by staff reviewer."
      );
    }
    if (field === "route") {
      return staffEvent(
        `Staff updated route from ${previous.workflow.route} to ${next.workflow.route}`,
        "Routing recommendation corrected during human review."
      );
    }

    return staffEvent(
      "Staff updated missing information list",
      "Missing information checklist corrected during staff review."
    );
  });
}

function staffEvent(event: string, detail: string) {
  return {
    actor: "staff" as const,
    event,
    detail
  };
}

function appendAuditEvents(
  analysis: RetinaWorkflowAnalysis,
  events: Array<{ actor: AuditActor; event: string; detail: string }>
): RetinaWorkflowAnalysis {
  const startIndex = analysis.auditEvents.length;
  const auditEvents = events.map((event, index) => ({
    id: `audit-${event.actor}-${startIndex + index}`,
    time: `T+${String(startIndex + index).padStart(2, "0")}:00`,
    ...event
  }));

  return {
    ...analysis,
    auditEvents: [...analysis.auditEvents, ...auditEvents]
  };
}

function uniqueFields(fields: EditableReviewField[]) {
  return Array.from(new Set(fields));
}
