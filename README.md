# Visentia Retina Workflow Copilot

An AI-assisted retina referral workflow prototype that converts synthetic intake notes into structured clinical and operational fields, workflow routing, prior-auth readiness, scheduling checklists, and a human-review audit trail.

## Problem

Retina clinics often receive referral and intake notes as unstructured text, PDFs, faxed summaries, or inconsistent portal messages. Staff need to quickly understand the referral context, route cases appropriately, prepare charting, check whether imaging attachments are present, identify missing information, and prepare prior-authorization and scheduling workflows.

This prototype shows how AI can assist those operational steps while keeping humans in review. It is designed as a 30-60 minute interview prototype, not a production clinical system.

## What The Demo Does

- Loads synthetic retina referral cases.
- Extracts retina-specific fields such as suspected condition, laterality, visual acuity, imaging mentions, treatment history, and missing information.
- Suggests workflow triage and routing.
- Builds a prior-auth readiness checklist.
- Builds a scheduling readiness checklist.
- Supports human review, editable corrections, approval, missing-info requests, escalation, and audit logging.
- Shows a FHIR-style structured data preview for downstream integration discussion.
- Includes a one-click guided demo mode for interview walkthroughs.

## What It Does Not Do

- Does not diagnose.
- Does not provide medical advice.
- Does not use real protected health information.
- Does not replace licensed clinicians.
- Does not call a real LLM, EHR, payer, FHIR, or DICOM service.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- Deterministic mock extraction engine
- Local component state only

## Demo Walkthrough

1. Select a synthetic sample referral, or click `Run Guided Demo`.
2. Click `Analyze Referral` to run the staged processing flow.
3. Review structured retina extraction fields.
4. Check prior-auth and scheduling readiness.
5. Approve for staff review, request missing information, or escalate to a retina specialist.
6. Inspect the audit log and FHIR-style structured data preview.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
```

Optional test command:

```bash
npm test
```

## Design Document

See [DESIGN_DOCUMENT.md](./DESIGN_DOCUMENT.md) for the full project design, development process, tradeoffs, current state, and production follow-up discussion.

## Production Extensions

- Schema-constrained LLM extraction with validation and retries.
- Field-level confidence scoring and uncertainty explanations.
- FHIR integration for structured clinical and operational payloads.
- DICOM or imaging-system integration for OCT and image attachment checks.
- EHR integration for referral intake, task creation, scheduling, and chart prep.
- PHI-safe logging, retention controls, and audit exports.
- Role-based access control for staff, physicians, and administrators.
- Evaluation harness with synthetic and de-identified test sets.
- Human-in-the-loop review queue with assignment, status tracking, and correction capture.

## Safety Note

This is a workflow-assistance prototype for synthetic data. Final clinical judgment remains with licensed clinicians.
