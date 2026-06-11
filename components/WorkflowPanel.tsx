"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CalendarCheck, ClipboardCheck, Route } from "lucide-react";

import type { AnalysisMode, RetinaWorkflowAnalysis, WorkflowUrgency } from "@/lib/types";

type WorkflowPanelProps = {
  analysis: RetinaWorkflowAnalysis | null;
  mode: AnalysisMode;
};

const urgencyStyles: Record<WorkflowUrgency, string> = {
  Low: "border-sky-200 bg-sky-50 text-sky-800",
  Medium: "border-amber-200 bg-amber-50 text-amber-800",
  High: "border-red-200 bg-red-50 text-red-700"
};

export function WorkflowPanel({ analysis, mode }: WorkflowPanelProps) {
  const isAnalyzing = mode === "analyzing";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.16, ease: "easeOut" }}
      className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-clinical-teal">
            <Route className="h-4 w-4" aria-hidden="true" />
            Workflow Recommendation
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">Routing and readiness</h2>
        </div>
        {analysis ? (
          <span
            className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${urgencyStyles[analysis.workflow.urgency]}`}
          >
            {analysis.workflow.urgency}
          </span>
        ) : null}
      </div>

      {analysis ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.22 }}
          className="space-y-5"
        >
          <div className="border-t border-slate-100 pt-4">
            <p className="text-sm font-semibold text-navy-950">{analysis.workflow.route}</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">{analysis.workflow.urgencyReason}</p>
            <p className="mt-3 text-xs font-semibold text-slate-500">
              Scheduling: {analysis.workflow.schedulingRecommendation}
            </p>
          </div>

          <div className="grid gap-5 border-t border-slate-100 pt-4 md:grid-cols-2">
            <ListBlock
              icon={<ClipboardCheck className="h-4 w-4 text-clinical-violet" aria-hidden="true" />}
              title="Prior authorization"
              status={analysis.workflow.priorAuthFlag ? "flagged" : "not flagged"}
              items={[
                analysis.workflow.priorAuthFlag
                  ? "Insurance context suggests prior-auth or benefits verification workflow."
                  : "No payer signal detected for prior-auth workflow in this synthetic note."
              ]}
            />
            <ListBlock
              icon={<CalendarCheck className="h-4 w-4 text-clinical-teal" aria-hidden="true" />}
              title="Human review"
              status={analysis.humanReview.status}
              items={[analysis.humanReview.reason]}
            />
          </div>

          <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <ConfidenceBar label="Extraction" value={analysis.confidence.extraction} />
            <ConfidenceBar label="Routing" value={analysis.confidence.routing} />
            <ConfidenceBar label="Prior Auth" value={analysis.confidence.priorAuth} />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-950">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Missing information flags
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.workflow.missingInformation.map((item) => (
                <span key={item} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <WorkflowPlaceholder isAnalyzing={isAnalyzing} />
      )}
    </motion.section>
  );
}

function ConfidenceBar({ label, value }: { label: string; value: number }) {
  const percentage = Math.round(value * 100);

  return (
    <div className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
        <span>{label}</span>
        <span>{percentage}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-clinical-teal to-clinical-violet"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function ListBlock({
  icon,
  title,
  status,
  items
}: {
  icon: React.ReactNode;
  title: string;
  status?: string;
  items: string[];
}) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {icon}
        <h3 className="text-sm font-semibold text-navy-950">{title}</h3>
        {status ? (
          <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800">
            {status}
          </span>
        ) : null}
      </div>
      <ul className="space-y-2 text-sm leading-5 text-slate-700">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clinical-cyan" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WorkflowPlaceholder({ isAnalyzing }: { isAnalyzing: boolean }) {
  return (
    <div className="space-y-4 border-t border-slate-100 pt-4">
      {[0, 1, 2, 3].map((item) => (
        <motion.div
          key={item}
          className="h-4 rounded-full bg-slate-100"
          animate={isAnalyzing ? { opacity: [0.4, 1, 0.4] } : { opacity: 0.65 }}
          transition={{ duration: 1.15, delay: item * 0.08, repeat: isAnalyzing ? Infinity : 0 }}
          style={{ width: `${92 - item * 12}%` }}
        />
      ))}
    </div>
  );
}
