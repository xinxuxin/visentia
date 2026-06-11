"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, ListChecks, Play, RotateCcw } from "lucide-react";

import type { GuidedDemoStage } from "@/lib/types";

type GuidedDemoCardProps = {
  stage: GuidedDemoStage;
  onRun: () => void;
  onReset: () => void;
};

type NarrationItem = {
  label: string;
  activeStages: GuidedDemoStage[];
  completeStages: GuidedDemoStage[];
};

type KeyOutputItem = {
  label: string;
  stages: GuidedDemoStage[];
};

const narration: NarrationItem[] = [
  {
    label: "Unstructured referral note received",
    activeStages: ["loading", "processing"],
    completeStages: ["extraction", "workflow", "priorAuth", "humanReview", "audit", "complete"]
  },
  {
    label: "Retina-specific fields extracted",
    activeStages: ["extraction"],
    completeStages: ["workflow", "priorAuth", "humanReview", "audit", "complete"]
  },
  {
    label: "Operational workflow prepared",
    activeStages: ["workflow", "priorAuth"],
    completeStages: ["humanReview", "audit", "complete"]
  },
  {
    label: "Human review required before action",
    activeStages: ["humanReview", "audit"],
    completeStages: ["complete"]
  }
];

const keyOutputs: KeyOutputItem[] = [
  { label: "Suspected Wet AMD OD", stages: ["extraction", "workflow", "priorAuth", "humanReview", "audit", "complete"] },
  { label: "OCT/subretinal fluid mention", stages: ["extraction", "workflow", "priorAuth", "humanReview", "audit", "complete"] },
  { label: "High urgency", stages: ["workflow", "priorAuth", "humanReview", "audit", "complete"] },
  { label: "Missing information flagged", stages: ["workflow", "priorAuth", "humanReview", "audit", "complete"] },
  { label: "Prior-auth readiness prepared", stages: ["priorAuth", "humanReview", "audit", "complete"] },
  { label: "Human review required", stages: ["humanReview", "audit", "complete"] }
];

export function GuidedDemoCard({ stage, onRun, onReset }: GuidedDemoCardProps) {
  const isRunning = stage !== "idle" && stage !== "complete";

  return (
    <section className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur">
      <div className="grid gap-5 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-clinical-violet">
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            Demo Narration
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">One-click guided walkthrough</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Run a calm interview-ready sequence from intake note to operational handoff.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRun}
              className={[
                "inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold text-white shadow-panel transition",
                isRunning ? "bg-cyan-700 hover:bg-cyan-800" : "bg-navy-950 hover:bg-navy-900"
              ].join(" ")}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Run Guided Demo
            </button>
            <button
              type="button"
              aria-label="Reset guided demo"
              onClick={onReset}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Demo
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.15fr)]">
          <ol className="space-y-3">
            {narration.map((item) => {
              const active = item.activeStages.includes(stage);
              const complete = item.completeStages.includes(stage);

              return (
                <motion.li
                  key={item.label}
                  animate={active ? { scale: [1, 1.01, 1] } : { scale: 1 }}
                  transition={active ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : undefined}
                  className={[
                    "flex gap-3 rounded-md border px-3 py-2 text-sm",
                    active
                      ? "border-cyan-200 bg-cyan-50 text-cyan-950"
                      : complete
                        ? "border-emerald-100 bg-emerald-50 text-emerald-900"
                        : "border-slate-100 bg-slate-50 text-slate-600"
                  ].join(" ")}
                >
                  {complete ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Circle className={active ? "mt-0.5 h-4 w-4 shrink-0 text-cyan-700" : "mt-0.5 h-4 w-4 shrink-0 text-slate-400"} aria-hidden="true" />
                  )}
                  <span className="font-semibold">{item.label}</span>
                </motion.li>
              );
            })}
          </ol>

          <div className="rounded-md border border-slate-100 bg-slate-50/80 p-3">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Key outputs</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {keyOutputs.map((item) => {
                const highlighted = item.stages.includes(stage);

                return (
                  <motion.span
                    key={item.label}
                    animate={highlighted && isRunning ? { opacity: [0.75, 1, 0.75] } : { opacity: 1 }}
                    transition={highlighted && isRunning ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : undefined}
                    className={[
                      "rounded-full border px-3 py-1 text-xs font-bold",
                      highlighted
                        ? "border-cyan-200 bg-white text-cyan-900 shadow-sm"
                        : "border-slate-200 bg-white text-slate-500"
                    ].join(" ")}
                  >
                    {item.label}
                  </motion.span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
