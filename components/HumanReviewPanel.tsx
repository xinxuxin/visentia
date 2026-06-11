"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MessageSquareWarning, Send, UserRoundCheck } from "lucide-react";

import type { AnalysisMode, HumanReviewStatus, RetinaWorkflowAnalysis, ReviewAction } from "@/lib/types";

type HumanReviewPanelProps = {
  analysis: RetinaWorkflowAnalysis | null;
  mode: AnalysisMode;
  reviewAction: ReviewAction | null;
  reviewStatus: HumanReviewStatus;
  onApprove: () => void;
  onRequestInfo: () => void;
  onEscalate: () => void;
};

export function HumanReviewPanel({
  analysis,
  mode,
  reviewAction,
  reviewStatus,
  onApprove,
  onRequestInfo,
  onEscalate
}: HumanReviewPanelProps) {
  const canReview = mode === "analyzed" && Boolean(analysis);

  return (
    <section className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-clinical-violet">
            <UserRoundCheck className="h-4 w-4" aria-hidden="true" />
            Human Review
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">Reviewer decision</h2>
        </div>
        <span className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800">
          {reviewStatus}
        </span>
      </div>

      <motion.div
        initial={analysis ? { opacity: 0, y: 18 } : false}
        animate={analysis ? { opacity: 1, y: 0 } : undefined}
        transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.38 }}
        className="border-t border-slate-100 pt-4"
      >
        <p className="text-sm leading-6 text-slate-700">
          {analysis
            ? `${analysis.humanReview.reason} Designed for workflow assistance. Final clinical judgment remains with licensed clinicians.`
            : "Run analysis to prepare a reviewer-ready workflow draft."}
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {["Draft AI Output", "Staff Reviewed", "Missing Info Requested", "Escalated to Specialist"].map(
            (status) => (
              <div
                key={status}
                className={[
                  "rounded-md border px-3 py-2 text-xs font-bold",
                  status === reviewStatus
                    ? "border-cyan-200 bg-cyan-50 text-cyan-900"
                    : "border-slate-100 bg-slate-50 text-slate-500"
                ].join(" ")}
              >
                {status}
              </div>
            )
          )}
        </div>

        <div className="mt-4 grid gap-3 2xl:grid-cols-3">
          <button
            type="button"
            disabled={!canReview}
            onClick={onApprove}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Approve for Staff Review
          </button>
          <button
            type="button"
            disabled={!canReview}
            onClick={onRequestInfo}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
            Request Missing Info
          </button>
          <button
            type="button"
            disabled={!canReview}
            onClick={onEscalate}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Escalate to Retina Specialist
          </button>
        </div>

        {reviewAction ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className={[
              "mt-4 rounded-md border px-3 py-2 text-sm font-medium",
              reviewAction === "escalate"
                ? "border-red-100 bg-red-50 text-red-700"
                : reviewAction === "request-info"
                  ? "border-amber-100 bg-amber-50 text-amber-800"
                  : "border-emerald-100 bg-emerald-50 text-emerald-800"
            ].join(" ")}
          >
            {reviewAction === "approve"
              ? "Approved for staff review handoff."
              : reviewAction === "request-info"
                ? "Missing information request prepared for follow-up."
                : "Escalated to retina specialist review."}
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}
