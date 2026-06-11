"use client";

import { motion } from "framer-motion";
import { Bot, Clock3, ServerCog, UserRoundCheck } from "lucide-react";

import type { AuditActor, RetinaWorkflowAnalysis } from "@/lib/types";

type AuditTimelineProps = {
  entries: RetinaWorkflowAnalysis["auditEvents"];
};

export function AuditTimeline({ entries }: AuditTimelineProps) {
  return (
    <section className="rounded-lg border border-white/80 bg-white/90 p-5 shadow-soft backdrop-blur">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-clinical-teal">
            <Clock3 className="h-4 w-4" aria-hidden="true" />
            Audit Log
          </div>
          <h2 className="mt-2 text-xl font-semibold text-navy-950">Human-review timeline</h2>
        </div>
      </div>

      {entries.length ? (
        <motion.ol
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.08, delayChildren: 0.5 }
            }
          }}
          className="space-y-4 border-t border-slate-100 pt-4"
        >
          {entries.map((entry, index) => (
            <motion.li
              key={entry.id}
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0 }
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative flex gap-3"
            >
              {index < entries.length - 1 ? (
                <span className="absolute left-2 top-6 h-10 w-px bg-slate-200" aria-hidden="true" />
              ) : null}
              <span className="relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cyan-100 bg-white text-clinical-teal shadow-sm">
                <AuditIcon actor={entry.actor} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-navy-950">
                    <ActorLabel actor={entry.actor} />
                  </p>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {entry.time}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold leading-5 text-slate-800">{entry.event}</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">{entry.detail}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      ) : (
        <div className="border-t border-slate-100 pt-4 text-sm text-slate-600">
          Audit entries appear after referral analysis.
        </div>
      )}
    </section>
  );
}

function ActorLabel({ actor }: { actor: AuditActor }) {
  if (actor === "ai") return "AI";
  if (actor === "system") return "System";
  return "Staff";
}

function AuditIcon({ actor }: { actor: AuditActor }) {
  if (actor === "system") return <ServerCog className="h-3.5 w-3.5" aria-hidden="true" />;
  if (actor === "ai") return <Bot className="h-3.5 w-3.5" aria-hidden="true" />;
  return <UserRoundCheck className="h-3.5 w-3.5" aria-hidden="true" />;
}
