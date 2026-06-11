"use client";

import { motion, type Variants } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  FileWarning,
  ShieldCheck
} from "lucide-react";

import type {
  AnalysisMode,
  ReadinessChecklistItem,
  ReadinessStatus,
  RetinaWorkflowAnalysis
} from "@/lib/types";

type PriorAuthSchedulingPanelProps = {
  analysis: RetinaWorkflowAnalysis | null;
  mode: AnalysisMode;
};

const statusCopy: Record<ReadinessStatus, string> = {
  ready: "Ready",
  review: "Needs Review",
  missing: "Missing"
};

const statusClasses: Record<ReadinessStatus, string> = {
  ready: "border-emerald-200 bg-emerald-50 text-emerald-800",
  review: "border-amber-200 bg-amber-50 text-amber-800",
  missing: "border-rose-200 bg-rose-50 text-rose-700"
};

export function PriorAuthSchedulingPanel({ analysis, mode }: PriorAuthSchedulingPanelProps) {
  const isAnalyzing = mode === "analyzing";

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.22, ease: "easeOut" }}
      className="overflow-hidden rounded-lg border border-white/80 bg-white/90 shadow-soft backdrop-blur"
    >
      <div className="border-b border-slate-100 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-clinical-teal">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Prior Auth + Scheduling
            </div>
            <h2 className="mt-2 text-xl font-semibold text-navy-950">Operational readiness</h2>
          </div>

          {analysis ? (
            <div className="min-w-[220px] rounded-md border border-cyan-100 bg-cyan-50/70 px-4 py-3">
              <div className="flex items-center justify-between gap-3 text-sm font-semibold text-cyan-950">
                <span>Workflow readiness: {analysis.priorAuth.readinessScore}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-clinical-teal via-cyan-400 to-clinical-violet"
                  initial={{ width: 0 }}
                  animate={{ width: `${analysis.priorAuth.readinessScore}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
            </div>
          ) : (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              Awaiting analysis
            </span>
          )}
        </div>
      </div>

      {analysis ? (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: { staggerChildren: 0.08, delayChildren: 0.08 }
            }
          }}
          className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        >
          <ReadinessCard
            icon={<ShieldCheck className="h-4 w-4 text-clinical-teal" aria-hidden="true" />}
            title="Prior Auth Readiness"
            summary={[
              { label: "Insurance detected", value: analysis.priorAuth.detectedInsurance ?? "Not detected" },
              {
                label: "Prior authorization likely needed",
                value: analysis.priorAuth.needed ? "Likely needed" : "Needs payer review"
              }
            ]}
            items={analysis.priorAuth.checklist}
          />

          <ReadinessCard
            icon={<CalendarClock className="h-4 w-4 text-clinical-violet" aria-hidden="true" />}
            title="Scheduling Readiness"
            summary={[
              { label: "Recommended route", value: analysis.scheduling.route },
              { label: "Suggested time window", value: analysis.scheduling.recommendedWindow }
            ]}
            items={analysis.scheduling.checklist}
          />

          <motion.div
            variants={cardVariants}
            className="rounded-md border border-slate-100 bg-slate-50/80 p-4 xl:col-span-2"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-950">
                <FileWarning className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Missing Information
              </div>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Staff follow-up
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
              {missingSummary(analysis).map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.05 * index }}
                  className="flex min-h-20 items-start gap-3 rounded-md border border-white bg-white px-3 py-3 shadow-sm"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
                  <span className="text-sm font-medium leading-5 text-navy-950">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <ReadinessPlaceholder isAnalyzing={isAnalyzing} />
      )}
    </motion.section>
  );
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 240, damping: 24 }
  }
};

function ReadinessCard({
  icon,
  title,
  summary,
  items
}: {
  icon: React.ReactNode;
  title: string;
  summary: Array<{ label: string; value: string }>;
  items: ReadinessChecklistItem[];
}) {
  return (
    <motion.div variants={cardVariants} className="rounded-md border border-slate-100 bg-slate-50/80 p-4">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-navy-950">
        {icon}
        {title}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {summary.map((item) => (
          <div key={item.label} className="rounded-md border border-white bg-white px-3 py-3 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{item.label}</p>
            <p className="mt-1 text-sm font-semibold leading-5 text-navy-950">{item.value}</p>
          </div>
        ))}
      </div>

      <motion.ul
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } } }}
        className="mt-4 space-y-2"
      >
        {items.map((item) => (
          <motion.li
            key={`${item.item}-${item.status}`}
            variants={cardVariants}
            className="flex gap-3 rounded-md border border-white bg-white px-3 py-3 shadow-sm"
          >
            <StatusIcon status={item.status} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-navy-950">{item.item}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusClasses[item.status]}`}>
                  {statusCopy[item.status]}
                </span>
              </div>
              <p className="mt-1 text-sm leading-5 text-slate-600">{item.reason}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}

function StatusIcon({ status }: { status: ReadinessStatus }) {
  if (status === "ready") {
    return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />;
  }

  if (status === "review") {
    return <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />;
  }

  return <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />;
}

function missingSummary(analysis: RetinaWorkflowAnalysis) {
  const missingText = [
    ...analysis.workflow.missingInformation,
    ...analysis.priorAuth.checklist
      .filter((item) => item.status === "missing")
      .map((item) => item.item),
    ...analysis.scheduling.checklist
      .filter((item) => item.status === "missing")
      .map((item) => item.item)
  ].join(" | ");

  const candidates = [
    { label: "medication list", pattern: /medication/i },
    { label: "allergies", pattern: /allerg/i },
    { label: "OCT image/report attachment", pattern: /oct|imaging|attachment|drawing/i },
    { label: "insurance authorization status", pattern: /authorization status/i },
    { label: "referring provider contact", pattern: /referring provider contact/i }
  ];

  const items = candidates
    .filter((candidate) => candidate.pattern.test(missingText))
    .map((candidate) => candidate.label);

  return items.length ? items : ["No missing operational blockers detected"];
}

function ReadinessPlaceholder({ isAnalyzing }: { isAnalyzing: boolean }) {
  return (
    <div className="grid gap-5 p-5 xl:grid-cols-2">
      {[0, 1].map((section) => (
        <div key={section} className="space-y-4 rounded-md border border-slate-100 bg-slate-50/80 p-4">
          <div className="h-4 w-40 rounded-full bg-slate-100" />
          {[0, 1, 2, 3].map((item) => (
            <motion.div
              key={item}
              className="h-12 rounded-md bg-white"
              animate={isAnalyzing ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.7 }}
              transition={{ duration: 1.15, delay: item * 0.08, repeat: isAnalyzing ? Infinity : 0 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
