"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ClipboardList, FileText, Play, RefreshCw, RotateCcw } from "lucide-react";

import type { AnalysisMode, SyntheticReferralCase } from "@/lib/types";

type ReferralInputProps = {
  cases: SyntheticReferralCase[];
  selectedCase: SyntheticReferralCase;
  selectedCaseId: string;
  mode: AnalysisMode;
  onCaseChange: (caseId: string) => void;
  onAnalyze: () => void;
  onReset: () => void;
};

export function ReferralInput({
  cases,
  selectedCase,
  selectedCaseId,
  mode,
  onCaseChange,
  onAnalyze,
  onReset
}: ReferralInputProps) {
  const isAnalyzing = mode === "analyzing";
  const buttonLabel = mode === "analyzed" ? "Run Again" : "Analyze Referral";
  const ButtonIcon = mode === "analyzed" ? RefreshCw : Play;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-clinical-teal">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Referral / Intake Input
            </div>
            <h2 className="mt-2 text-2xl font-semibold text-navy-950">Synthetic retina referral</h2>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            {selectedCase.receivedAt}
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-end">
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            Sample Cases
            <select
              value={selectedCaseId}
              onChange={(event) => onCaseChange(event.target.value)}
              className="h-11 rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-950 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
            >
              {cases.map((referralCase) => (
                <option key={referralCase.id} value={referralCase.id}>
                  {referralCase.title}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-navy-950 px-4 text-sm font-semibold text-white shadow-panel transition hover:bg-navy-900 disabled:cursor-wait disabled:bg-slate-400"
          >
            <ButtonIcon className={isAnalyzing ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
            {isAnalyzing ? "Analyzing" : buttonLabel}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-900"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Demo
          </button>
        </div>

        <div className="rounded-md border border-cyan-100 bg-cyan-50/60 px-3 py-2">
          <p className="text-sm font-semibold text-navy-950">{selectedCase.title}</p>
          <p className="mt-1 text-sm leading-5 text-slate-600">{selectedCase.shortDescription}</p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600">
          <span className="rounded-full bg-cyan-50 px-3 py-1 text-cyan-800">{selectedCase.source}</span>
          <span className="rounded-full bg-violet-50 px-3 py-1 text-violet-800">
            {selectedCase.insurance}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
            {selectedCase.age} years
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
            Synthetic case
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedCase.tags.map((tag, index) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.035, ease: "easeOut" }}
              className={[
                "rounded-full border px-3 py-1 text-xs font-semibold shadow-sm",
                tag.includes("High")
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : tag.includes("Missing")
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-cyan-100 bg-white text-cyan-800"
              ].join(" ")}
            >
              {tag}
            </motion.span>
          ))}
        </div>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>Intake note</span>
            <motion.span
              key={selectedCaseId}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Synthetic referral loaded
            </motion.span>
          </span>
          <motion.div
            key={selectedCaseId}
            initial={{ borderColor: "rgba(20,184,166,0.45)", boxShadow: "0 0 0 4px rgba(20,184,166,0.08)" }}
            animate={{ borderColor: "rgba(226,232,240,1)", boxShadow: "0 0 0 0 rgba(20,184,166,0)" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative rounded-md border border-slate-200"
          >
            <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <textarea
              readOnly
              value={selectedCase.referralNote}
              className="min-h-48 w-full resize-none rounded-md bg-slate-50/80 px-10 py-3 text-sm leading-6 text-slate-700 outline-none"
            />
          </motion.div>
        </label>
      </div>
    </motion.section>
  );
}
