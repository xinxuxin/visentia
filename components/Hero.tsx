"use client";

import { motion } from "framer-motion";
import { Activity, BadgeCheck, ShieldCheck } from "lucide-react";

export function Hero() {
  const safetyLabels = ["Synthetic demo", "Human-in-the-loop", "Not medical advice"];

  return (
    <section className="relative overflow-hidden pb-2 pt-2">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-4xl"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm font-medium text-navy-800">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/75 px-3 py-1 shadow-sm backdrop-blur">
              <Activity className="h-4 w-4 text-clinical-cyan" aria-hidden="true" />
              Retina operations AI
            </span>
            {safetyLabels.map((label) => (
              <span
                key={label}
                className="inline-flex rounded-full border border-slate-200 bg-white/65 px-3 py-1 text-slate-600 backdrop-blur"
              >
                {label}
              </span>
            ))}
          </div>

          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-navy-950 md:text-5xl">
            Visentia Retina Workflow Copilot
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 md:text-lg">
            AI-assisted referral intake, triage routing, prior-auth readiness, and human review
            for retina clinics.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
            Designed for workflow assistance. Final clinical judgment remains with licensed
            clinicians.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
          className="flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-2 text-sm font-semibold text-emerald-800 shadow-sm backdrop-blur lg:self-auto"
        >
          <BadgeCheck className="h-4 w-4" aria-hidden="true" />
          Demo Mode
          <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        </motion.div>
      </div>
    </section>
  );
}
