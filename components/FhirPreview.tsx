"use client";

import { useMemo, useState } from "react";

import { motion } from "framer-motion";
import { Braces, Check, Copy, Database } from "lucide-react";

import type { RetinaWorkflowAnalysis } from "@/lib/types";

type FhirPreviewProps = {
  analysis: RetinaWorkflowAnalysis | null;
};

export function FhirPreview({ analysis }: FhirPreviewProps) {
  const [copied, setCopied] = useState(false);
  const preview = useMemo(() => buildPreview(analysis), [analysis]);
  const previewJson = useMemo(() => JSON.stringify(preview, null, 2), [preview]);

  async function handleCopy() {
    if (!navigator.clipboard) return;

    await navigator.clipboard.writeText(previewJson);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur">
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div role="tablist" aria-label="Structured data preview views">
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-sm font-semibold text-clinical-violet"
            >
              <Braces className="h-4 w-4" aria-hidden="true" />
              Structured Data Preview
            </button>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">FHIR-style operational payload</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Lightweight preview of how the referral note can become auditable data for downstream routing,
            authorization, and staff handoff.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy structured data preview"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-900"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {["Patient-like object", "Condition-like object", "Observation-like objects", "ServiceRequest-like object", "Task-like objects"].map(
          (label) => (
            <span key={label} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
              {label}
            </span>
          )
        )}
      </div>

      <motion.div
        initial={analysis ? { opacity: 0, y: 14 } : false}
        animate={analysis ? { opacity: 1, y: 0 } : undefined}
        transition={{ type: "spring", stiffness: 230, damping: 24, delay: 0.68 }}
        className="overflow-hidden rounded-md border border-navy-900 bg-navy-950 shadow-panel"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-200">
            <Database className="h-4 w-4" aria-hidden="true" />
            Demo payload
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-cyan-100">
            FHIR-inspired
          </span>
        </div>
        <pre className="max-h-[30rem] overflow-auto p-4 text-xs leading-5 text-slate-100">
          <code aria-label="FHIR-style JSON preview">
            {previewJson.split("\n").map((line, index) => (
              <SyntaxLine key={`${line}-${index}`} line={line} />
            ))}
          </code>
        </pre>
      </motion.div>

      <p className="mt-3 rounded-md border border-cyan-100 bg-cyan-50 px-3 py-2 text-sm leading-5 text-cyan-900">
        FHIR-style preview for demo purposes only. Not a full FHIR implementation.
      </p>
    </section>
  );
}

function buildPreview(analysis: RetinaWorkflowAnalysis | null) {
  if (!analysis) {
    return {
      Patient: null,
      Condition: null,
      Observation: [],
      ServiceRequest: null,
      Task: []
    };
  }

  return {
    Patient: {
      age: analysis.patient.age ?? null,
      sex: analysis.patient.sex ?? "unknown"
    },
    Condition: {
      text: `Suspected ${analysis.clinicalSummary.suspectedCondition}`,
      laterality: analysis.clinicalSummary.eye,
      verificationStatus: "unconfirmed"
    },
    Observation: buildObservations(analysis),
    ServiceRequest: {
      specialty: "Retina",
      priority: priorityFor(analysis.workflow.urgency),
      route: analysis.scheduling.route,
      requestedWindow: analysis.scheduling.recommendedWindow,
      reason: "Referral routing support"
    },
    Task: buildTasks(analysis),
    Meta: {
      source: "synthetic-demo",
      humanReviewRequired: true,
      disclaimer: "FHIR-style preview for demo purposes only. Not a full FHIR implementation."
    }
  };
}

function buildObservations(analysis: RetinaWorkflowAnalysis) {
  const acuityObservations = Object.entries(analysis.clinicalSummary.visualAcuity ?? {}).map(
    ([eye, value]) => ({
      type: "Visual Acuity",
      eye,
      value
    })
  );

  const imagingObservations = analysis.clinicalSummary.imagingMentioned.map((mention, index, mentions) => {
    const modality = mention.toLowerCase().includes("oct") ? "OCT" : "Referral note";
    const finding =
      mention.toLowerCase() === "oct" && mentions[index + 1]
        ? mentions[index + 1]
        : mention;

    return {
      type: "Imaging Mention",
      modality,
      finding
    };
  });

  return [...acuityObservations, ...imagingObservations];
}

function buildTasks(analysis: RetinaWorkflowAnalysis) {
  const mappedMissing = analysis.workflow.missingInformation.map((item) => ({
    description: taskDescriptionFor(item),
    status: item.toLowerCase().includes("authorization") ? "review" : "missing"
  }));

  const readinessTasks = analysis.priorAuth.checklist
    .filter((item) => item.status !== "ready")
    .slice(0, 4)
    .map((item) => ({
      description: item.item,
      status: item.status
    }));

  return uniqueTasks([
    ...mappedMissing,
    { description: "Verify prior authorization status", status: "review" },
    ...readinessTasks
  ]);
}

function taskDescriptionFor(item: string) {
  const normalized = item.toLowerCase();

  if (normalized.includes("oct")) return "Attach OCT report";
  if (normalized.includes("authorization")) return "Verify prior authorization status";
  if (normalized.includes("allergy")) return "Request allergy list";
  if (normalized.includes("medication")) return "Request current medication list";
  if (normalized.includes("insurance")) return "Verify insurance details";
  if (normalized.includes("provider contact")) return "Request referring provider contact";

  return item;
}

function uniqueTasks(tasks: Array<{ description: string; status: string }>) {
  const seen = new Set<string>();
  return tasks.filter((task) => {
    const key = `${task.description}:${task.status}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function priorityFor(urgency: RetinaWorkflowAnalysis["workflow"]["urgency"]) {
  if (urgency === "High") return "urgent";
  if (urgency === "Medium") return "priority";
  return "routine";
}

function SyntaxLine({ line }: { line: string }) {
  const match = line.match(/^(\s*)"([^"]+)":\s?(.*)$/);

  if (!match) {
    return (
      <span className="block whitespace-pre">
        <span className="text-slate-400">{line}</span>
      </span>
    );
  }

  const [, indent, key, value] = match;

  return (
    <span className="block whitespace-pre">
      <span>{indent}</span>
      <span className="text-cyan-300">"{key}"</span>
      <span className="text-slate-400">: </span>
      <ValueToken value={value} />
    </span>
  );
}

function ValueToken({ value }: { value: string }) {
  const trimmed = value.trim();
  const className =
    trimmed.startsWith('"')
      ? "text-amber-200"
      : /^(true|false|null)/.test(trimmed)
        ? "text-violet-200"
        : /^\d/.test(trimmed)
          ? "text-emerald-200"
          : "text-slate-300";

  return <span className={className}>{value}</span>;
}
