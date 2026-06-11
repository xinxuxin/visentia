"use client";

import { useEffect, useState } from "react";

import { motion } from "framer-motion";
import { Check, Edit3, Eye, FileHeart, ScanLine, ShieldAlert, UserRound } from "lucide-react";

import type {
  AnalysisMode,
  EditableReviewField,
  EditableReviewFields,
  HumanReviewStatus,
  RetinaWorkflowAnalysis,
  WorkflowUrgency
} from "@/lib/types";

type ExtractionPanelProps = {
  analysis: RetinaWorkflowAnalysis | null;
  mode: AnalysisMode;
  reviewStatus: HumanReviewStatus;
  editedFields: EditableReviewField[];
  onSaveReview: (fields: EditableReviewFields) => void;
};

export function ExtractionPanel({
  analysis,
  mode,
  reviewStatus,
  editedFields,
  onSaveReview
}: ExtractionPanelProps) {
  const isAnalyzing = mode === "analyzing";
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<EditableReviewFields>(() => emptyDraft());

  useEffect(() => {
    if (!analysis) {
      setIsEditing(false);
      setDraft(emptyDraft());
      return;
    }

    setDraft(draftFromAnalysis(analysis));
    setIsEditing(false);
  }, [analysis]);

  function handleSaveReview() {
    onSaveReview(draft);
    setIsEditing(false);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
      className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-clinical-cyan">
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            Structured Extraction
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">Clinical and retina fields</h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
            {reviewStatus}
          </span>
          {analysis ? (
            isEditing ? (
              <button
                type="button"
                onClick={handleSaveReview}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-navy-950 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Save Review
              </button>
            ) : (
              <button
                type="button"
                aria-label="Edit structured review fields"
                onClick={() => setIsEditing(true)}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-900"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit
              </button>
            )
          ) : null}
        </div>
      </div>

      {analysis ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.05 }}
          className="space-y-5"
        >
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-950">
              <UserRound className="h-4 w-4 text-clinical-teal" aria-hidden="true" />
              Patient
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <Field label="Age" value={analysis.patient.age ? `${analysis.patient.age}` : "Not provided"} />
              <Field label="Sex" value={analysis.patient.sex ?? "unknown"} />
            </dl>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-950">
              <FileHeart className="h-4 w-4 text-rose-500" aria-hidden="true" />
              Clinical summary
            </div>
            {isEditing ? (
              <ReviewEditForm draft={draft} onChange={setDraft} />
            ) : (
              <>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <Field
                    label="Suspected condition"
                    value={analysis.clinicalSummary.suspectedCondition}
                    edited={editedFields.includes("suspectedCondition")}
                  />
                  <Field label="Eye" value={analysis.clinicalSummary.eye} edited={editedFields.includes("eye")} />
                  <Field label="Urgency" value={analysis.workflow.urgency} edited={editedFields.includes("urgency")} />
                  <Field label="Route" value={analysis.workflow.route} edited={editedFields.includes("route")} />
                  <Field label="Duration" value={analysis.clinicalSummary.duration ?? "Not provided"} />
                  <Field label="Last injection" value={analysis.clinicalSummary.lastInjection ?? "Not provided"} />
                  <Field label="Prior treatment" value={analysis.clinicalSummary.priorTreatment ?? "Not provided"} />
                  <Field label="Allergies" value={analysis.clinicalSummary.allergies ?? "Not provided"} />
                </dl>
                <TokenList items={analysis.clinicalSummary.symptoms} tone="cyan" />
              </>
            )}
          </div>

          {!isEditing ? (
            <div className="border-t border-slate-100 pt-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-950">
                <ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Missing information
                {editedFields.includes("missingInformation") ? <EditedBadge /> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.workflow.missingInformation.map((item) => (
                  <span key={item} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-950">
              <Eye className="h-4 w-4 text-clinical-violet" aria-hidden="true" />
              Retina-specific extraction
            </div>
            <dl className="space-y-3 text-sm">
              <Field label="Visual acuity" value={formatRecord(analysis.clinicalSummary.visualAcuity)} />
              <Field label="Imaging mentioned" value={joinOrFallback(analysis.clinicalSummary.imagingMentioned)} />
              <Field label="History" value={joinOrFallback(analysis.clinicalSummary.history)} />
              <Field label="Medications" value={joinOrFallback(analysis.clinicalSummary.medications)} />
            </dl>
          </div>

          <div className="flex gap-2 rounded-md border border-cyan-100 bg-cyan-50/70 px-3 py-2 text-sm leading-5 text-cyan-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{analysis.disclaimer} Designed for workflow assistance. Final clinical judgment remains with licensed clinicians.</span>
          </div>
        </motion.div>
      ) : (
        <EmptyExtraction isAnalyzing={isAnalyzing} />
      )}
    </motion.section>
  );
}

function emptyDraft(): EditableReviewFields {
  return {
    suspectedCondition: "",
    eye: "",
    urgency: "Low",
    route: "",
    missingInformation: ""
  };
}

function draftFromAnalysis(analysis: RetinaWorkflowAnalysis): EditableReviewFields {
  return {
    suspectedCondition: analysis.clinicalSummary.suspectedCondition,
    eye: analysis.clinicalSummary.eye,
    urgency: analysis.workflow.urgency,
    route: analysis.workflow.route,
    missingInformation: analysis.workflow.missingInformation.join("\n")
  };
}

function joinOrFallback(items: string[]) {
  return items.length ? items.join(", ") : "Not provided";
}

function formatRecord(record?: Record<string, string>) {
  if (!record) return "Not provided";
  return Object.entries(record)
    .map(([key, value]) => `${key} ${value}`)
    .join(", ");
}

function Field({ label, value, edited = false }: { label: string; value: string; edited?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
        {label}
        {edited ? <EditedBadge /> : null}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium leading-5 text-navy-950">{value}</dd>
    </div>
  );
}

function EditedBadge() {
  return (
    <span className="rounded-full border border-violet-100 bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-800">
      Edited by staff
    </span>
  );
}

function ReviewEditForm({
  draft,
  onChange
}: {
  draft: EditableReviewFields;
  onChange: (draft: EditableReviewFields) => void;
}) {
  function update<Key extends keyof EditableReviewFields>(key: Key, value: EditableReviewFields[Key]) {
    onChange({ ...draft, [key]: value });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="grid gap-3 rounded-md border border-cyan-100 bg-cyan-50/50 p-3 sm:grid-cols-2"
    >
      <ReviewInput
        label="Suspected condition"
        value={draft.suspectedCondition}
        onChange={(value) => update("suspectedCondition", value)}
      />
      <ReviewInput label="Eye / laterality" value={draft.eye} onChange={(value) => update("eye", value)} />
      <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
        Urgency
        <select
          value={draft.urgency}
          onChange={(event) => update("urgency", event.target.value as WorkflowUrgency)}
          className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-950 shadow-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </label>
      <ReviewInput label="Workflow route" value={draft.route} onChange={(value) => update("route", value)} />
      <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700 sm:col-span-2">
        Missing information
        <textarea
          value={draft.missingInformation}
          onChange={(event) => update("missingInformation", event.target.value)}
          className="min-h-28 resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-navy-950 shadow-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
        />
      </label>
    </motion.div>
  );
}

function ReviewInput({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-950 shadow-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
      />
    </label>
  );
}

function TokenList({ items, tone }: { items: string[]; tone: "amber" | "cyan" }) {
  const toneClass =
    tone === "amber" ? "bg-amber-50 text-amber-800" : "bg-cyan-50 text-cyan-800";

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className={`rounded-full px-3 py-1 text-xs font-semibold ${toneClass}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

function EmptyExtraction({ isAnalyzing }: { isAnalyzing: boolean }) {
  return (
    <div className="space-y-4 border-t border-slate-100 pt-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="space-y-2">
          <div className="h-3 w-32 rounded-full bg-slate-100" />
          <motion.div
            className="h-4 rounded-full bg-slate-100"
            animate={isAnalyzing ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.65 }}
            transition={{ duration: 1.2, repeat: isAnalyzing ? Infinity : 0, ease: "easeInOut" }}
          />
          <div className="h-4 w-4/5 rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
