"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ClipboardCheck, FileSearch, Loader2, Route, UserRoundCheck } from "lucide-react";

import type { AnalysisMode } from "@/lib/types";

type ProcessingPipelineProps = {
  mode: AnalysisMode;
  activeStep: number;
};

const steps = [
  {
    label: "Parsing referral note",
    detail: "Normalizing intake language and source context",
    icon: ClipboardCheck
  },
  {
    label: "Extracting retina-specific fields",
    detail: "Identifying laterality, symptoms, acuity, imaging, and history",
    icon: FileSearch
  },
  {
    label: "Checking imaging and prior-auth readiness",
    detail: "Reviewing OCT references, payer signals, and missing items",
    icon: Route
  },
  {
    label: "Preparing human-review workflow",
    detail: "Building staff handoff, confidence scores, and audit trail",
    icon: UserRoundCheck
  }
];

export function ProcessingPipeline({ mode, activeStep }: ProcessingPipelineProps) {
  const isAnalyzing = mode === "analyzing";
  const isAnalyzed = mode === "analyzed";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
      className="relative overflow-hidden rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur"
    >
      {isAnalyzing ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan-100/50 via-cyan-50/20 to-transparent"
          initial={{ y: -96, opacity: 0 }}
          animate={{ y: 260, opacity: [0, 1, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-clinical-violet">Workflow Status</p>
          <h2 className="mt-2 text-2xl font-semibold text-navy-950">Processing pipeline</h2>
        </div>
        <span
          className={[
            "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
            isAnalyzing
              ? "border-cyan-200 bg-cyan-50 text-cyan-800"
              : isAnalyzed
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-50 text-slate-600"
          ].join(" ")}
        >
          {isAnalyzing ? "Running" : isAnalyzed ? "Ready for review" : "Waiting"}
        </span>
      </div>

      <ol className="space-y-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const complete = isAnalyzed || (isAnalyzing && index < activeStep);
          const active = isAnalyzing && index === activeStep;

          return (
            <li key={step.label} className="relative flex gap-3">
              {index < steps.length - 1 ? (
                <span className="absolute left-5 top-11 h-8 w-px bg-slate-200" aria-hidden="true" />
              ) : null}
              <motion.span
                animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={active ? { duration: 1, repeat: Infinity, ease: "easeInOut" } : undefined}
                className={[
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border",
                  active
                    ? "border-cyan-300 bg-cyan-50 text-cyan-700 shadow-sm"
                    : complete
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                ].join(" ")}
              >
                {complete ? (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                ) : active ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Icon className="h-5 w-5" aria-hidden="true" />
                )}
              </motion.span>
              <div className="min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-navy-950">{step.label}</p>
                  {active ? (
                    <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-xs font-semibold text-cyan-800">
                      In progress
                    </span>
                  ) : complete ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      Complete
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-5 text-slate-600">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-clinical-teal via-clinical-cyan to-clinical-violet"
          animate={{ width: isAnalyzed ? "100%" : isAnalyzing ? `${(activeStep + 1) * 25}%` : "0%" }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>
    </motion.section>
  );
}
