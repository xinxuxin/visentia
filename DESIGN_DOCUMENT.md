# Visentia Retina Workflow Copilot Design Document

版本日期：2026-06-11  
项目类型：30-60 分钟技术面试原型 / healthcare AI workflow prototype  
当前状态：本地 Next.js 原型，使用 synthetic data、mock deterministic extraction engine、本地状态、无后端、无真实 PHI、无真实 LLM API。

## 1. Executive Summary

Visentia Retina Workflow Copilot 是一个 AI-assisted retina referral workflow prototype。它演示如何把非结构化 retina referral / intake notes 转换成结构化的临床和运营字段，并辅助 staff 进行 referral intake、triage routing、prior authorization readiness、scheduling readiness、human review、audit logging 和 downstream structured data preview。

这个项目的核心不是“AI 诊断”，而是“AI 辅助诊所运营工作流”。系统不会给出诊断、治疗建议或替代医生判断；它只把 referral note 中已经出现的信息整理成可审阅、可修正、可交接的 workflow draft。

一句话总结：

> An AI-assisted retina referral workflow prototype that converts synthetic unstructured referral notes into structured clinical and operational fields, flags missing information, prepares prior-auth and scheduling readiness, and keeps humans in review.

项目可以在面试中展示以下能力：

- 能从真实业务痛点出发定义产品边界。
- 能快速搭建 polished frontend prototype。
- 能用 TypeScript 类型建模 clinical / operational workflow。
- 能设计 deterministic mock engine，让 demo 稳定可控。
- 能体现 human-in-the-loop safety posture。
- 能连接临床信息抽取、运营 checklist、audit trail 和 downstream data integration。
- 能用 tests 和 production build 保护关键 demo path。

## 2. Project Positioning

### 2.1 Product Name

Visentia Retina Workflow Copilot

### 2.2 Product Category

Healthcare AI operations workflow assistant for retina clinics.

### 2.3 Primary User

主要用户不是患者，也不是让 AI 替代医生做判断，而是 retina clinic 中处理 referral intake 的 staff / scheduler / referral coordinator / clinical operations team。

典型用户包括：

- Referral coordinator
- Front desk scheduling staff
- Prior authorization coordinator
- Technician or chart-prep staff
- Retina specialist reviewing escalations
- Clinic operations leader evaluating workflow automation

### 2.4 Primary Job To Be Done

当 retina clinic 收到一段非结构化 referral note 时，staff 需要快速判断：

- 这个 referral 可能是什么类型的 retina case？
- 是否有 laterality，比如 OD / OS / OU？
- 有哪些症状、持续时间、visual acuity、imaging mention？
- 是否有 OCT report/image？
- 是否需要更快 scheduling？
- insurance 信息是否足够？
- prior authorization 或 benefits verification 是否需要启动？
- 哪些信息缺失？
- 这个 case 是否可以进入 staff review，还是需要 request missing info / escalate？

本 prototype 的价值是把这些任务变成一个可视化、可审阅、可纠错、可 audit 的 workflow draft。

## 3. Problem Framing

Retina clinics frequently receive referrals through fragmented channels:

- Faxed notes
- EHR referral messages
- Patient portal messages
- PDF reports
- Optometry referral letters
- Primary care notes
- Handwritten or semi-structured summaries

这些 referral 往往不完整、不统一，而且对 clinic operations 非常关键。比如 wet AMD、diabetic retinopathy、retinal tear 这些 referral 的 urgency、imaging readiness、prior treatment history 和 missing information 会影响 staff 的 routing、scheduling、authorization 和 chart preparation。

### 3.1 Staff Workflow Pain Points

Staff 在 intake 阶段通常要做很多非诊断但高价值的运营判断：

- 读 referral note 并提取基本 patient metadata。
- 找出 suspected retina condition。
- 识别 laterality：OD、OS、OU。
- 找 symptoms 和 duration。
- 找 visual acuity。
- 找 OCT / subretinal fluid / retinal tear / PDR 等 retina-specific terms。
- 确认 last injection / prior treatment。
- 检查 insurance 是否存在。
- 判断 prior authorization / benefits verification 是否需要启动。
- 确认 missing information：medications、allergies、OCT attachment、authorization status、provider contact。
- 决定是否 schedule urgent retina visit、same-week tear evaluation、routine review 等。
- 记录谁做了什么决定，方便 audit 和 handoff。

这些工作通常耗时、重复，并且容易因为 referral 格式不一致而遗漏信息。

### 3.2 AI Opportunity

AI 在这里最适合做的是：

- Parsing
- Summarization
- Structured extraction
- Missing information detection
- Checklist preparation
- Workflow routing support
- Draft handoff payload generation

AI 不应该在这个 prototype 中做的是：

- Diagnosis
- Treatment decision
- Medical advice
- Autonomous clinical action
- Replacing licensed clinicians

因此本项目设计的核心原则是：AI prepares, humans decide.

## 4. Scope And Non-Goals

### 4.1 In Scope

当前 prototype 包含：

- Synthetic referral case selector。
- Read-only referral note input。
- One-click guided demo mode。
- Analyze Referral staged processing animation。
- Deterministic mock extraction engine。
- Structured Extraction panel。
- Workflow Recommendation panel。
- Prior Auth + Scheduling readiness panel。
- Human Review panel。
- Editable structured correction workflow。
- Audit Log timeline。
- FHIR-style structured data preview。
- Local state only。
- Vitest + Testing Library tests。
- Next.js production build verification。

### 4.2 Out Of Scope

当前 prototype 明确不做：

- 不做真实诊断。
- 不提供 medical advice。
- 不使用真实 patient data 或 PHI。
- 不调用真实 LLM API。
- 不调用 EHR。
- 不调用 payer / prior-auth API。
- 不连接 FHIR server。
- 不连接 DICOM / PACS / OCT image system。
- 不做 authentication / authorization。
- 不做 database persistence。
- 不做 production-grade compliance implementation。

### 4.3 Why These Boundaries Matter

这是面试用 prototype。目标是在有限时间内展示 product thinking、system design、front-end execution、domain sensitivity 和 safety posture。真实 healthcare AI 产品需要更复杂的 data governance、clinical validation、security review、compliance review 和 integration architecture。

## 5. User Experience Overview

### 5.1 Main Experience

用户打开页面后看到：

- Hero：产品名、subtitle、安全标签。
- Demo Narration / Run Guided Demo。
- Referral input card。
- Processing pipeline。
- Structured Extraction。
- Workflow Recommendation。
- Prior Auth + Scheduling。
- Human Review。
- Audit Log。
- FHIR-style structured data preview。

### 5.2 Manual Demo Flow

1. Select sample referral。
2. Review synthetic referral note。
3. Click Analyze Referral。
4. Watch staged processing animation。
5. Review structured extraction。
6. Review workflow recommendation。
7. Check prior-auth and scheduling readiness。
8. Edit extracted fields if needed。
9. Save Review。
10. Approve / Request Missing Info / Escalate。
11. Check audit log。
12. Inspect FHIR-style preview。

### 5.3 Guided Demo Flow

点击 `Run Guided Demo` 后：

1. 自动选择 Wet AMD sample case。
2. 显示 referral note loaded。
3. 短暂停顿。
4. 自动触发 staged processing。
5. 依次高亮：
   - Referral input
   - Processing pipeline
   - Structured extraction
   - Workflow recommendation
   - Prior Auth + Scheduling
   - Human Review
   - Audit Log
6. Demo Narration card 同步显示四个讲解点：
   - Unstructured referral note received
   - Retina-specific fields extracted
   - Operational workflow prepared
   - Human review required before action
7. Key outputs 被高亮：
   - Suspected Wet AMD OD
   - OCT/subretinal fluid mention
   - High urgency
   - Missing information flagged
   - Prior-auth readiness prepared
   - Human review required
8. Audit log 追加：
   - Guided demo playback completed

这个 guided mode 是为了技术面试而设计，让 reviewer 不需要自己摸索按钮也能看到完整 workflow。

## 6. Current Feature Set

### 6.1 Synthetic Cases

项目包含三个 synthetic retina referral cases：

1. Wet AMD urgent referral
   - 72F
   - wet AMD OD
   - worsening distortion for 1 week
   - last anti-VEGF injection 9 weeks ago
   - OCT mentioned with subretinal fluid
   - VA 20/80 OD, 20/30 OS
   - diabetes and hypertension history
   - Medicare + Aetna supplement
   - expected urgency: High

2. Diabetic retinopathy referral
   - 58M
   - type 2 diabetes for 18 years
   - HbA1c reportedly 9.1
   - blurry vision OU
   - suspected proliferative diabetic retinopathy
   - prior laser treatment unknown
   - OCT report not attached
   - Blue Cross PPO
   - current medications and allergy list missing
   - expected urgency: Medium

3. Retinal tear / flashes and floaters
   - 46F
   - new flashes and floaters OS
   - high myopia history
   - possible superior retinal tear
   - VA 20/25 OD, 20/40 OS
   - no OCT attached
   - no known allergies
   - requests same-week retina evaluation
   - expected urgency: High

All cases are synthetic and explicitly marked as synthetic data.

### 6.2 Deterministic Extraction Engine

The mock engine lives in `lib/extractionEngine.ts`.

It supports:

- Exact deterministic mapping for the three sample cases.
- Keyword heuristic fallback for custom unknown input.
- Patient age / sex extraction.
- Suspected condition inference.
- Laterality inference.
- Symptom extraction.
- Duration extraction.
- Prior treatment extraction.
- Last injection extraction.
- Imaging mentions.
- Visual acuity parsing.
- History extraction.
- Medication and allergy handling.
- Urgency and route generation.
- Prior-auth readiness.
- Scheduling readiness.
- Missing information list.
- Confidence-like scores.
- Audit events.
- Safety disclaimer.

This avoids flaky demos and removes dependency on external APIs.

### 6.3 Structured Extraction Panel

The extraction panel shows:

- Patient age / sex
- Suspected condition
- Eye / laterality
- Urgency
- Route
- Duration
- Last injection
- Prior treatment
- Allergies
- Symptoms
- Visual acuity
- Imaging mentioned
- History
- Medications
- Missing information
- Safety copy

It also supports editable fields:

- Suspected condition
- Eye / laterality
- Urgency
- Route
- Missing information

On Save Review:

- Corrected values update the central analysis state.
- Edited fields receive `Edited by staff` badges.
- Human review status becomes `Staff Reviewed`.
- Audit events are appended.

### 6.4 Workflow Recommendation Panel

The workflow panel shows:

- Route
- Urgency
- Urgency reason
- Scheduling recommendation
- Prior authorization flag
- Human review requirement
- Confidence bars
- Missing information flags

Urgency colors are intentionally clinical/professional:

- High: red/rose accent
- Medium: amber accent
- Low: blue/green accent

### 6.5 Prior Auth + Scheduling Panel

The prior-auth panel shows:

- Insurance detected
- Whether prior authorization is likely needed
- Missing payer-specific requirement
- Treatment plan not confirmed
- Prior injection history detected or missing
- Medication list status
- Allergy list status
- OCT image/report attachment status
- Insurance authorization status
- Readiness score

The scheduling panel shows:

- Recommended route
- Suggested time window
- Required attachments before visit
- Staff action items
- Referring provider contact status

Checklist item statuses:

- Ready
- Needs Review
- Missing

For Wet AMD, readiness score is deterministic at 68%.

### 6.6 Human Review Panel

Human review statuses:

- Draft AI Output
- Staff Reviewed
- Missing Info Requested
- Escalated to Specialist

Actions:

- Approve for Staff Review
- Request Missing Info
- Escalate to Retina Specialist

Each action updates visible status and appends audit events.

### 6.7 Audit Log

Audit events include:

- id
- time
- actor
- event
- detail

Actors:

- System
- AI
- Staff

Audit examples:

- Referral note received
- Generated deterministic extraction
- Generated workflow routing
- Human review required
- Staff confirmed AI routing recommendation
- Staff updated urgency from Medium to High
- Staff updated missing information list
- Requested missing information follow-up
- Escalated to Retina Specialist
- Guided demo playback completed

### 6.8 FHIR-Style Structured Data Preview

The preview is intentionally FHIR-inspired, not full FHIR.

It shows:

- Patient-like object
- Condition-like object
- Observation-like objects
- ServiceRequest-like object
- Task-like objects
- Meta disclaimer

It includes:

- Dark code card
- Syntax-like highlighting
- Copy button
- Demo-only disclaimer

This panel supports the story that unstructured notes can become downstream-ready structured payloads, while clearly avoiding the false claim that this is a full FHIR implementation.

### 6.9 Guided Demo Mode

Guided demo mode is a presenter-focused feature:

- One button starts the complete flow.
- It resets to Wet AMD sample.
- It plays processing animation.
- It highlights panels in order.
- It shows narration bullets.
- It highlights key outputs.
- It appends a completion audit event.
- Repeated clicks are safe because active timers are cleared before starting a new run.

## 7. Architecture Overview

### 7.1 High-Level Architecture

The app is a single-page Next.js App Router prototype.

```text
app/
  layout.tsx
  page.tsx
  globals.css

components/
  Hero.tsx
  DemoControls.tsx
  GuidedDemoCard.tsx
  ReferralInput.tsx
  ProcessingPipeline.tsx
  ExtractionPanel.tsx
  WorkflowPanel.tsx
  PriorAuthSchedulingPanel.tsx
  HumanReviewPanel.tsx
  AuditTimeline.tsx
  FhirPreview.tsx

lib/
  sampleCases.ts
  extractionEngine.ts
  types.ts
```

### 7.2 Client-Side State

`DemoControls.tsx` is the central state owner. It coordinates:

- selected sample case
- analysis mode
- processing step
- current analysis result
- review action
- review status
- edited fields
- guided demo stage
- guided demo timers

This is intentional for the prototype. Since there is no backend or database, keeping local state in one orchestrator component makes the demo easier to reason about and avoids overengineering.

### 7.3 Data Flow

Manual flow:

```text
User selects sample case
  -> ReferralInput displays referral note
  -> User clicks Analyze Referral
  -> DemoControls sets mode = analyzing
  -> ProcessingPipeline stages animate
  -> analyzeReferral(selectedCase)
  -> analysis object stored in state
  -> panels render structured output
  -> user reviews / edits / acts
  -> auditEvents appended
```

Guided flow:

```text
User clicks Run Guided Demo
  -> clear existing timers
  -> reset to Wet AMD case
  -> stage = loading
  -> after delay: mode = analyzing, stage = processing
  -> existing analysis timer generates analysis
  -> guided stage advances through extraction/workflow/priorAuth/humanReview/audit
  -> guided completion audit event appended
  -> stage = complete
```

### 7.4 Analysis Object

The central `RetinaWorkflowAnalysis` object is the main data contract.

It contains:

- patient
- clinicalSummary
- workflow
- humanReview
- confidence
- priorAuth
- scheduling
- auditEvents
- disclaimer

This object feeds:

- ExtractionPanel
- WorkflowPanel
- PriorAuthSchedulingPanel
- HumanReviewPanel
- AuditTimeline
- FhirPreview

When staff edit fields, the same central object is updated so downstream panels reflect the reviewed state.

## 8. Type Model

Important types live in `lib/types.ts`.

### 8.1 WorkflowUrgency

```ts
type WorkflowUrgency = "Low" | "Medium" | "High";
```

This constrains urgency to simple demo-safe states.

### 8.2 HumanReviewStatus

```ts
type HumanReviewStatus =
  | "Draft AI Output"
  | "Staff Reviewed"
  | "Missing Info Requested"
  | "Escalated to Specialist";
```

These states make it clear that AI output is draft until reviewed.

### 8.3 GuidedDemoStage

```ts
type GuidedDemoStage =
  | "idle"
  | "loading"
  | "processing"
  | "extraction"
  | "workflow"
  | "priorAuth"
  | "humanReview"
  | "audit"
  | "complete";
```

This powers the one-click guided walkthrough and panel highlighting.

### 8.4 ReadinessStatus

```ts
type ReadinessStatus = "ready" | "missing" | "review";
```

This creates a consistent language for prior-auth and scheduling readiness.

### 8.5 EditableReviewFields

Editable fields:

- suspectedCondition
- eye
- urgency
- route
- missingInformation

The editable fields are intentionally limited to high-value review fields. The prototype avoids making every extracted item editable because that would clutter the demo.

## 9. Component Design

### 9.1 Hero

Purpose:

- Establish product identity.
- Communicate AI-assisted operations, not diagnosis.
- Show safety labels.

Design:

- Premium healthcare AI aesthetic.
- Clean, light background.
- Small badges for synthetic demo, human-in-the-loop, not medical advice.

### 9.2 DemoControls

Purpose:

- Orchestrates the full demo.
- Owns local state.
- Wires all panels together.
- Coordinates guided demo timers.

Why centralized state:

- Prototype is single-page.
- No backend.
- All panels need to read from the same analysis object.
- Human review corrections must propagate downstream.

### 9.3 GuidedDemoCard

Purpose:

- Make the app interview-friendly.
- Let a user click one button and watch the story unfold.
- Provide narration bullets for the presenter.

Key design decisions:

- Use clear, short bullets.
- Highlight key outputs.
- Avoid flashy animations.
- Use timer cleanup to avoid repeated-click bugs.

### 9.4 ReferralInput

Purpose:

- Select synthetic case.
- Display referral note.
- Trigger manual analysis.
- Reset demo.

Design:

- Read-only textarea to avoid implying user can enter real PHI.
- Tags for case metadata.
- Synthetic referral loaded status.

### 9.5 ProcessingPipeline

Purpose:

- Show staged AI processing in a narratable way.

Stages:

1. Parsing referral note
2. Extracting retina-specific fields
3. Checking imaging and prior-auth readiness
4. Preparing human-review workflow

### 9.6 ExtractionPanel

Purpose:

- Show structured clinical and retina fields.
- Allow staff to edit key workflow fields.

Why edit only selected fields:

- These are the highest-impact fields for workflow routing.
- Keeping the editor small preserves demo clarity.
- This shows human-in-the-loop without building a full form system.

### 9.7 WorkflowPanel

Purpose:

- Show routing and urgency.
- Explain why workflow routing is suggested.
- Display confidence-like metrics.

Important language:

- Uses “workflow routing” and “suspected condition.”
- Does not say “diagnosis.”

### 9.8 PriorAuthSchedulingPanel

Purpose:

- Demonstrate that the product goes beyond extraction.
- Connect referral intake to clinic operations.

Design:

- Checklist cards.
- Ready / Needs Review / Missing states.
- Workflow readiness score.

### 9.9 HumanReviewPanel

Purpose:

- Make human oversight explicit.
- Let staff approve, request info, or escalate.

This is central to safety posture.

### 9.10 AuditTimeline

Purpose:

- Show auditability.
- Record AI/system/staff events.
- Make correction workflow visible.

### 9.11 FhirPreview

Purpose:

- Show downstream structured payload potential.
- Support integration discussion.

Important boundary:

- It is FHIR-style only.
- It is not a full FHIR implementation.

## 10. Deterministic Mock Extraction Engine

### 10.1 Why Not A Real LLM API?

For a 30-60 minute interview prototype, using a real LLM API would add:

- API key management
- Network latency
- Possible nondeterminism
- Prompt tuning risk
- Demo instability
- PHI safety concerns
- More failure modes

Instead, this project uses deterministic mapping and simple keyword heuristics.

Benefits:

- Stable demo.
- Easy tests.
- No external dependency.
- Safe synthetic data.
- Clear output contract.
- Easy to swap later with a schema-constrained LLM.

### 10.2 Deterministic Sample Mapping

For the three sample cases, engine returns fixed structured objects. This ensures the core demo always works.

### 10.3 Heuristic Fallback

For unknown custom input, simple heuristics detect:

- AMD / wet AMD / subretinal fluid
- diabetic / diabetes / PDR / proliferative
- flashes / floaters / tear
- OCT mention
- Medicare / Aetna / Blue Cross insurance context

This fallback is intentionally simple and should not be confused with production-grade NLP.

### 10.4 Safety Language

The engine returns a disclaimer:

> Synthetic workflow routing output only; not medical advice, not a diagnosis, and requires human review.

This disclaimer is surfaced in the UI.

## 11. Prior Authorization And Scheduling Design

### 11.1 Operational Goal

Retina referrals often require operational preparation before a visit:

- benefits verification
- prior authorization
- payer-specific requirements
- imaging attachment request
- medication/allergy request
- scheduling window selection
- staff handoff

The panel makes that visible.

### 11.2 Readiness Score

The readiness score is deterministic and demo-oriented. It is not a clinical risk score.

For Wet AMD:

- Insurance detected: Medicare + Aetna supplement
- Prior auth likely needed: true
- Readiness score: 68%
- Missing: medication list, allergies, OCT attachment, authorization status
- Route: Retina specialist review
- Recommended window: Prioritize short-window retina evaluation

### 11.3 Why Include Treatment Plan Not Confirmed?

Because the AI should not decide treatment. Even if anti-VEGF history is mentioned, the prototype must clearly state that clinician review must confirm treatment plan.

## 12. Human-In-The-Loop Workflow

### 12.1 Design Principle

AI output is never final. It begins as Draft AI Output.

### 12.2 Review States

- Draft AI Output: system has generated structured draft.
- Staff Reviewed: staff has approved or saved corrections.
- Missing Info Requested: staff identified missing data before handoff.
- Escalated to Specialist: staff escalated for specialist review.

### 12.3 Editable Corrections

Staff can edit:

- suspected condition
- laterality
- urgency
- route
- missing information

On save:

- central analysis state updates
- edited fields get badges
- audit log records changes
- status becomes Staff Reviewed

Example audit events:

- Staff updated urgency from Medium to High
- Staff updated route from Retina evaluation within 1-2 weeks to Priority retina specialist review
- Staff updated missing information list

### 12.4 Why This Matters In Interviews

This is a strong healthcare AI signal:

- The system supports AI assistance.
- The system does not overclaim autonomy.
- Human review is built into the interaction model, not just a disclaimer.
- Corrections produce audit trail entries.
- Reviewed data flows to downstream views.

## 13. FHIR-Style Preview Design

### 13.1 Purpose

The FHIR-style preview helps explain how extracted and reviewed data could become downstream-ready.

It includes:

- Patient-like object
- Condition-like object
- Observation-like objects
- ServiceRequest-like object
- Task-like objects

### 13.2 Why FHIR-Style Instead Of Full FHIR?

Full FHIR requires:

- Resource IDs
- Coding systems
- Profiles
- Extensions
- References
- validation
- server interactions
- terminology binding

That is outside scope for a frontend interview prototype.

The preview is intentionally labeled:

> FHIR-style preview for demo purposes only. Not a full FHIR implementation.

### 13.3 Production Path

A production version could map reviewed fields into:

- Patient
- Condition
- Observation
- ServiceRequest
- Task
- DocumentReference
- DiagnosticReport
- ImagingStudy

And validate them against selected FHIR profiles.

## 14. Animation And Interaction Design

### 14.1 Goals

Animations should make the product feel premium and explainable, not gimmicky.

Used animation types:

- staged processing
- pulse highlights
- card reveal
- checklist state changes
- audit event appearance
- subtle status pills

### 14.2 Why Framer Motion

Framer Motion was chosen because:

- It works well with React components.
- It supports small declarative animations.
- It keeps the prototype polished without custom animation infrastructure.

### 14.3 Accessibility Considerations

The design avoids:

- flashing
- rapid color changes
- unreadable contrast
- animation-only state communication

State is also represented with text labels.

## 15. Development Process

### Phase 1: Demo Shell

Built the initial Next.js + TypeScript + Tailwind page:

- Hero
- dashboard grid
- referral input
- processing pipeline placeholder
- extraction placeholder
- workflow placeholder
- human review placeholder
- audit log placeholder
- FHIR preview placeholder

Main goal:

- Make the first screen feel like a real healthcare AI product.

### Phase 2: Synthetic Cases

Added `lib/sampleCases.ts` with three synthetic retina referral cases.

Added:

- sample selector
- case tags
- referral note autofill
- reset demo

Main goal:

- Make the demo specific to retina workflows and avoid generic healthcare UI.

### Phase 3: Mock Extraction Engine

Added:

- `lib/types.ts`
- `lib/extractionEngine.ts`

Engine returns:

- patient fields
- clinical summary
- workflow routing
- human review requirement
- confidence values
- audit events
- disclaimer

Main goal:

- Turn synthetic unstructured notes into stable structured demo output.

### Phase 4: Animation Upgrade

Added:

- staged 3-second processing flow
- pipeline steps
- card reveal order
- urgency styling
- audit event animation
- human review action buttons

Main goal:

- Make the demo narratable and visually polished.

### Phase 5: Prior Auth + Scheduling Readiness

Added:

- priorAuth object
- scheduling object
- readiness score
- checklist statuses
- PriorAuthSchedulingPanel

Main goal:

- Show this is not only extraction; it connects intake to operations.

### Phase 6: FHIR-Style Preview

Upgraded FHIR preview:

- structured data preview tab
- dark code card
- Patient / Condition / Observation / ServiceRequest / Task-like output
- copy button
- demo disclaimer

Main goal:

- Support downstream integration discussion.

### Phase 7: Human-In-The-Loop Editing

Added:

- editable structured fields
- Save Review
- Edited by staff badges
- review statuses
- durable audit events

Main goal:

- Prove AI output is draft and human correction is first-class.

### Phase 8: Guided Demo Mode

Added:

- Run Guided Demo button
- Demo Narration card
- key output chips
- panel highlighting sequence
- guided audit event
- repeated-click timer cleanup

Main goal:

- Make the project extremely easy to present in a technical interview.

### Phase 9: README

Added polished README:

- problem framing
- demo features
- non-goals
- setup
- production extensions

Main goal:

- Make the repo self-explanatory.

### Phase 10: Design Document

This document captures:

- architecture
- design decisions
- development process
- issues and fixes
- current state
- follow-up questions

## 16. Problems Encountered And How They Were Solved

### 16.1 Problem: Avoiding Real PHI

Issue:

Healthcare demos can accidentally imply real patient data or PHI handling.

Solution:

- All cases are explicitly synthetic.
- UI labels say synthetic demo.
- README and safety copy state no PHI.
- Referral notes are hardcoded synthetic examples.

### 16.2 Problem: Avoiding Diagnostic Claims

Issue:

Retina referrals include disease names and urgency language. It would be easy to overclaim diagnosis.

Solution:

- Use `suspectedCondition`.
- Use “workflow routing” language.
- Add safety disclaimers.
- Include human review required.
- Add treatment plan not confirmed in prior-auth checklist.

### 16.3 Problem: Stable Demo Without LLM

Issue:

Real LLM output could vary and break an interview demo.

Solution:

- Deterministic mapping for sample cases.
- Simple heuristic fallback for custom notes.
- Tests assert core output.

### 16.4 Problem: Connecting Clinical Extraction To Operations

Issue:

Many demos stop at summarization. The product needed to show operational value.

Solution:

- Added prior-auth readiness.
- Added scheduling readiness.
- Added missing information flags.
- Added staff action items.
- Added operational handoff payload.

### 16.5 Problem: Human Review Needed To Be More Than A Disclaimer

Issue:

A human-in-the-loop label is weak if the UI does not support actual review.

Solution:

- Added editable fields.
- Added Save Review.
- Added status states.
- Added staff audit events.
- Added correction badges.

### 16.6 Problem: Repeated Guided Demo Clicks

Issue:

If a user clicks Run Guided Demo repeatedly, timers could overlap.

Solution:

- Store timer IDs in `guidedTimers`.
- Clear existing timers before starting a new run.
- Clear timers on reset, manual case change, manual analyze, and component unmount.

### 16.7 Problem: Framer Motion Type Issues

Issue:

Some Framer Motion variant objects caused TypeScript narrowing/widening issues.

Solution:

- Explicitly type variant objects where needed.
- Explicitly widen guided demo stage arrays to `GuidedDemoStage[]`.

### 16.8 Problem: Tests With Duplicate Visible Text

Issue:

The same clinical/operational text appears in multiple panels, which is good for demo coherence but can break exact single-element test queries.

Solution:

- Tests use `getAllByText(...).length` where repeated display is intentional.
- This preserves the user-facing UI while keeping tests robust.

### 16.9 Problem: Scope Creep

Issue:

Healthcare AI prototypes can quickly expand into EHR integration, real FHIR, auth, database, LLMs, and compliance.

Solution:

- Keep current version frontend-only.
- Document production extensions separately.
- Preserve safety boundaries.
- Focus on interview demo value.

## 17. Testing Strategy

### 17.1 Test Tools

- Vitest
- Testing Library
- jsdom

### 17.2 What Is Tested

Tests cover:

- sample cases exist and are synthetic
- Wet AMD extraction result
- keyword heuristic fallback
- compatibility alias
- manual analysis flow
- staged processing labels
- human review approval
- editable correction workflow
- missing info request status
- escalation status
- sample case switching
- reset demo
- guided demo one-click flow
- FHIR-style preview and copy payload

### 17.3 Why These Tests

The tests protect the parts most likely to break the interview demo:

- core extraction data
- panel visibility
- action buttons
- state transitions
- audit events
- guided demo
- build compatibility

### 17.4 Current Verification Commands

```bash
npm test
npm run build
```

At the time of this design document, both commands were used throughout development to verify the prototype.

## 18. Technology Stack Choices

### 18.1 Next.js App Router

Why:

- Fast setup.
- Modern React patterns.
- Strong TypeScript support.
- Easy deployment path.
- Good interview signal.

Alternative:

- Vite + React would also work and might be lighter.
- Next.js was chosen because it is commonly used in production web apps and supports future full-stack expansion.

### 18.2 TypeScript

Why:

- Clinical/operational data benefits from explicit types.
- Reduces accidental shape mismatch.
- Makes extraction contract clear.
- Helps communicate system design.

### 18.3 Tailwind CSS

Why:

- Fast styling.
- Easy responsive layout.
- Good for polished prototype.
- Avoids building a custom CSS system.

### 18.4 Framer Motion

Why:

- Smooth animations.
- Easy staged transitions.
- Declarative React integration.
- Good for demo polish.

### 18.5 Lucide React

Why:

- Clean professional icons.
- Small and consistent.
- Works well for buttons, cards, audit actors, checklist states.

### 18.6 Mock Deterministic Engine

Why:

- Stable.
- Testable.
- Safe.
- No API keys.
- No PHI risk.
- Easy to replace later.

## 19. Production Architecture Extension

A production version would likely use:

```text
Frontend
  Next.js / React
  Authenticated role-based UI
  Review queue
  Structured correction workflow

API Layer
  Referral ingestion
  LLM extraction service
  Validation service
  Audit logging service
  Task orchestration

AI Layer
  Schema-constrained extraction
  Confidence scoring
  Field-level evidence citations
  Human correction learning loop

Integration Layer
  EHR APIs
  FHIR server
  DICOM / imaging systems
  Payer / prior-auth APIs
  Messaging / fax / document ingestion

Data Layer
  Encrypted database
  PHI-safe logs
  Immutable audit trail
  Retention policies

Evaluation Layer
  Synthetic test cases
  De-identified historical referrals
  Golden labels
  Regression harness
```

## 20. Production LLM Design

### 20.1 Schema-Constrained Extraction

A production LLM should output strict JSON matching a schema.

Possible approach:

- Define JSON schema for referral extraction.
- Ask model to extract only evidence-supported fields.
- Use validation and retries.
- Reject malformed output.
- Store raw model output separately from reviewed state.

### 20.2 Evidence Attribution

For every extracted field:

- extracted value
- source text span
- confidence
- reviewer override
- final reviewed value

This allows staff to see why the model extracted something.

### 20.3 Confidence Scoring

Confidence should be field-level, not just global.

Examples:

- suspected condition confidence
- laterality confidence
- urgency confidence
- missing info confidence
- insurance detection confidence
- prior-auth readiness confidence

### 20.4 Human Correction Loop

Reviewer corrections can be used to:

- improve prompts
- evaluate extraction drift
- identify common missing fields
- build training/evaluation sets

But in healthcare contexts, this must be done with PHI controls and governance.

## 21. FHIR / DICOM / EHR Integration Plan

### 21.1 FHIR

Possible resources:

- Patient
- Condition
- Observation
- ServiceRequest
- Task
- DocumentReference
- DiagnosticReport
- ImagingStudy

FHIR mapping should happen after human review or be clearly marked as draft.

### 21.2 DICOM / Imaging

For retina clinics, OCT and retinal imaging matter.

A production version could:

- check whether OCT report is attached
- verify image metadata
- link to imaging system
- create task to request missing imaging
- avoid interpreting images unless separately validated

### 21.3 EHR

Possible integrations:

- referral inbox
- chart prep task
- scheduling workqueue
- prior-auth task creation
- document attachment status
- message back to referring provider

### 21.4 Payer / Prior Auth

Possible integrations:

- insurance eligibility
- benefit verification
- payer-specific requirements
- authorization status
- prior treatment documentation

The prototype does not implement these but models where they would fit.

## 22. Security, Privacy, And Compliance Considerations

Production would require:

- HIPAA-aligned safeguards
- access control
- least privilege
- audit logs
- encryption at rest and in transit
- PHI-safe logging
- data retention policies
- business associate agreements where applicable
- secure model vendor configuration
- prompt/output logging controls
- redaction strategies
- incident response plan

The prototype avoids these by using only synthetic data and no backend.

## 23. Evaluation Harness Design

A serious production version should include an evaluation harness.

Possible metrics:

- field extraction accuracy
- laterality accuracy
- missing information recall
- urgency routing agreement with human labels
- prior-auth checklist completeness
- false escalation rate
- reviewer correction rate
- time saved per referral

Possible test sets:

- synthetic edge cases
- de-identified historical referrals
- adversarial incomplete notes
- payer-specific scenarios
- low-quality fax/OCR examples

Evaluation should separately measure:

- extraction quality
- workflow routing quality
- operational checklist quality
- safety boundary adherence

## 24. Current State

Current project status:

- Frontend app implemented.
- Three synthetic cases implemented.
- Deterministic extraction engine implemented.
- Manual analyze flow implemented.
- Guided demo flow implemented.
- Human-in-the-loop correction workflow implemented.
- Prior-auth and scheduling readiness implemented.
- FHIR-style preview implemented.
- Audit log implemented.
- README implemented.
- Tests implemented for core flows.
- Build passes during development.

Current limitations:

- No backend.
- No persistence.
- No real LLM.
- No real FHIR validation.
- No EHR integration.
- No DICOM integration.
- No auth / RBAC.
- No PHI handling.
- No production compliance layer.

## 25. File Map

### app/page.tsx

Main page composition. Renders Hero and DemoControls.

### app/layout.tsx

Root metadata and layout.

### app/globals.css

Global styles, background, selection styles, clinical grid background.

### components/Hero.tsx

Top product identity and safety labels.

### components/DemoControls.tsx

Main stateful controller:

- sample case selection
- analysis mode
- processing pipeline state
- guided demo timers
- human review status
- audit event updates
- staff correction handling

### components/GuidedDemoCard.tsx

One-click guided demo UI:

- Run Guided Demo
- narration bullets
- key outputs
- reset button

### components/ReferralInput.tsx

Sample selector and synthetic referral note display.

### components/ProcessingPipeline.tsx

Staged analysis animation.

### components/ExtractionPanel.tsx

Structured extraction display and editable staff review form.

### components/WorkflowPanel.tsx

Routing, urgency, confidence, and missing info flags.

### components/PriorAuthSchedulingPanel.tsx

Operational readiness panel for prior-auth and scheduling.

### components/HumanReviewPanel.tsx

Human review actions and status states.

### components/AuditTimeline.tsx

Audit log timeline.

### components/FhirPreview.tsx

FHIR-style structured data preview.

### lib/sampleCases.ts

Synthetic referral cases.

### lib/extractionEngine.ts

Deterministic mock extraction engine and heuristic fallback.

### lib/types.ts

TypeScript data contracts.

### tests

- `lib/extractionEngine.test.ts`
- `components/DemoControls.test.tsx`
- `components/FhirPreview.test.tsx`

## 26. Key Design Tradeoffs

### 26.1 Deterministic Engine vs Real AI

Chosen: deterministic mock engine.

Reason:

- More reliable for interview demo.
- Safer.
- Easier to test.

Tradeoff:

- Does not prove real model performance.

Production path:

- Replace with schema-constrained LLM service.

### 26.2 Local State vs Backend

Chosen: local state.

Reason:

- Faster prototype.
- No database setup.
- Good enough for single-page demo.

Tradeoff:

- No persistence or multi-user workflow.

Production path:

- Add API layer, database, audit store, auth.

### 26.3 FHIR-Style vs Full FHIR

Chosen: FHIR-style preview.

Reason:

- Shows integration concept without overengineering.

Tradeoff:

- Not interoperable as-is.

Production path:

- Map reviewed state to validated FHIR resources.

### 26.4 Editable Selected Fields vs Full Editor

Chosen: edit only high-impact fields.

Reason:

- Keeps UI clean.
- Demonstrates human correction without form complexity.

Tradeoff:

- Not every field is editable.

Production path:

- Build full review form with evidence citations and field-level locking.

## 27. Likely Follow-Up Questions And Suggested Answers

### Q1: Is this diagnosing patients?

No. The UI and data model use “suspected condition” and “workflow routing.” The prototype does not diagnose, does not recommend treatment, and requires human review. It is designed for operational assistance, not clinical decision replacement.

### Q2: Why use synthetic data?

Because this is a healthcare prototype and should not handle real PHI without proper compliance, security, and governance. Synthetic data lets the demo show realistic workflows safely.

### Q3: Why not use a real LLM?

For an interview prototype, deterministic output is better. It avoids API keys, nondeterminism, latency, cost, and demo instability. The architecture is designed so the mock engine can later be replaced with schema-constrained LLM extraction.

### Q4: How would you replace the mock engine in production?

I would create an extraction service that accepts referral text and returns a validated JSON object matching the `RetinaWorkflowAnalysis` contract or a related schema. The service would use structured output, validation, retries, field-level confidence, and evidence spans. Human-reviewed values would be stored separately from raw AI output.

### Q5: How would you evaluate accuracy?

I would build an evaluation harness with synthetic and de-identified referrals, golden labels, field-level metrics, and routing agreement metrics. I would measure extraction accuracy, missing info recall, laterality accuracy, urgency agreement, prior-auth checklist completeness, and reviewer correction rate.

### Q6: What is the biggest risk?

The biggest risk is users overtrusting AI output. The design addresses this with draft status, human review states, editable corrections, audit logs, safety copy, and avoiding diagnostic language. Production would need training, permissions, monitoring, and UI safeguards.

### Q7: How would this integrate with an EHR?

The reviewed output could create chart-prep tasks, scheduling tasks, referral notes, or FHIR resources. Integration would depend on the EHR API. I would start with low-risk task creation and document attachment workflows before writing clinical chart content.

### Q8: How would prior authorization work in production?

The app would need payer-specific rules, benefits verification, authorization status checks, and documentation requirements. The prototype models readiness states but does not call payer systems. In production, prior-auth tasks would be generated and tracked with staff review.

### Q9: How do you handle PHI?

The prototype avoids PHI entirely. In production, PHI would require encryption, access control, audit logs, retention policies, vendor agreements, PHI-safe logging, redaction, secure model configuration, and compliance review.

### Q10: Why focus on retina?

Retina referrals have clear operational complexity: urgency differences, laterality, imaging attachments, visual acuity, anti-VEGF history, diabetes history, retinal tear symptoms, and prior-auth needs. This makes retina a strong specialty-specific demo.

### Q11: What makes this more than a generic summarizer?

It connects extracted information to workflow routing, prior-auth readiness, scheduling readiness, missing information tasks, human review actions, audit events, and structured data preview. The product value is operational workflow preparation.

### Q12: How does human correction affect downstream output?

Corrections update the central analysis object. That means extraction display, workflow route, scheduling route, audit log, and structured preview all reflect staff-reviewed values.

### Q13: How would you make this multi-user?

Add backend persistence, user accounts, role-based access control, review queues, assignment, locking, comments, status transitions, and immutable audit logs.

### Q14: What would you build next?

The next high-value step would be a small backend with persisted review queue and schema-validated extraction endpoint. After that, add evidence citations and evaluation harness.

### Q15: How would you handle uncertainty?

Show field-level confidence and “needs review” states. Low-confidence fields should not silently flow downstream. They should require human confirmation.

### Q16: Could this make clinic workflow slower?

It could if the UI is too noisy. The prototype addresses this by using concise cards, visible missing info, checklist states, and one-click actions. Production should measure time-to-review and correction burden.

### Q17: What about liability?

The product must be positioned as workflow support. It should not autonomously diagnose, treat, or schedule urgent cases without human review. Clear audit logs and role-based approvals are important.

### Q18: How would you handle OCR/faxed referrals?

Add a document ingestion layer with OCR. Store OCR confidence and original document references. Low-quality OCR should trigger review. Extracted fields should link back to source text/images.

### Q19: What should be logged?

Production logs should include:

- referral received
- AI extraction generated
- confidence scores
- human corrections
- status transitions
- downstream task creation
- user identity
- timestamps

But logs must avoid unnecessary PHI exposure.

### Q20: What would be the product metric?

Possible metrics:

- reduced time from referral received to scheduling-ready state
- missing info detection rate
- staff correction rate
- prior-auth task completion rate
- fewer incomplete referral handoffs
- reviewer satisfaction
- safe escalation rate

## 28. Roadmap

### Near-Term Prototype Improvements

- Add custom note editing with synthetic-only warning.
- Add field-level evidence snippets.
- Add export mock payload.
- Add more sample cases.
- Add filtering by case type.
- Add panel anchors for guided demo scrolling.

### Medium-Term Product Improvements

- Backend persistence.
- Review queue.
- User roles.
- Commenting.
- Field-level confidence.
- Evidence citations.
- Structured prompt + schema validation.

### Long-Term Production Improvements

- EHR integration.
- FHIR server integration.
- DICOM / OCT attachment checks.
- Prior-auth API integration.
- PHI-safe logging and compliance layer.
- Evaluation harness.
- Monitoring and model drift detection.

## 29. Interview Storyline

Suggested way to present the project:

1. “This is not a diagnostic AI app. It is an operations workflow assistant for retina referrals.”
2. “Retina clinics receive messy referral notes, and staff need to convert them into routing, scheduling, prior-auth, and chart-prep work.”
3. “I used synthetic cases and a deterministic mock engine so the demo is safe and reliable.”
4. “The AI output is explicitly draft. Staff can edit important fields, approve, request missing info, or escalate.”
5. “Every action creates an audit event.”
6. “The structured preview shows how this could later integrate with FHIR/EHR workflows.”
7. “In production, I would replace the mock engine with schema-constrained LLM extraction, field-level confidence, evidence citations, PHI-safe logging, and evaluation harness.”

## 30. Conclusion

Visentia Retina Workflow Copilot demonstrates a focused healthcare AI product concept: using AI to prepare operational workflow drafts from unstructured retina referrals while keeping humans in control.

The prototype is intentionally scoped:

- It is polished enough to demo.
- It is safe enough to avoid real PHI and diagnosis claims.
- It is structured enough to support technical discussion.
- It is extensible enough to discuss production architecture.

The main product insight is that useful healthcare AI does not always need to make final clinical decisions. A high-value and safer starting point is helping staff convert messy intake information into structured, reviewable, auditable workflow.
