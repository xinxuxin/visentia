import { describe, expect, it } from "vitest";

import { analyzeReferral, analyzeReferralCase } from "./extractionEngine";
import { sampleCases } from "./sampleCases";

describe("analyzeReferralCase", () => {
  it("ships exactly three realistic synthetic retina referral cases", () => {
    expect(sampleCases).toHaveLength(3);
    expect(sampleCases.map((referralCase) => referralCase.id)).toEqual([
      "wet-amd-urgent",
      "diabetic-retinopathy-referral",
      "retinal-tear-flashes-floaters"
    ]);
    expect(sampleCases.map((referralCase) => referralCase.title)).toEqual([
      "Wet AMD urgent referral",
      "Diabetic retinopathy referral",
      "Retinal tear / flashes and floaters"
    ]);
    expect(sampleCases.every((referralCase) => referralCase.syntheticPatient)).toBe(true);
  });

  it("turns the wet AMD synthetic referral into structured workflow output", () => {
    const result = analyzeReferral(sampleCases[0]);

    expect(result.patient).toEqual({ age: 72, sex: "female" });
    expect(result.clinicalSummary.suspectedCondition).toBe("Wet AMD");
    expect(result.clinicalSummary.eye).toBe("OD");
    expect(result.clinicalSummary.symptoms).toContain("worsening distortion");
    expect(result.clinicalSummary.duration).toBe("1 week");
    expect(result.clinicalSummary.priorTreatment).toBe("anti-VEGF injection history");
    expect(result.clinicalSummary.lastInjection).toBe("9 weeks ago");
    expect(result.clinicalSummary.imagingMentioned).toEqual(["OCT", "subretinal fluid"]);
    expect(result.clinicalSummary.visualAcuity).toEqual({ OD: "20/80", OS: "20/30" });
    expect(result.clinicalSummary.history).toEqual(["diabetes", "hypertension"]);
    expect(result.workflow.urgency).toBe("High");
    expect(result.workflow.priorAuthFlag).toBe(true);
    expect(result.workflow.missingInformation).toEqual(
      expect.arrayContaining([
        "Medication list",
        "Allergy list",
        "Original OCT image/report",
        "Authorization status"
      ])
    );
    expect(result.confidence).toEqual({ extraction: 0.94, routing: 0.91, priorAuth: 0.86 });
    expect(result.priorAuth).toMatchObject({
      needed: true,
      detectedInsurance: "Medicare + Aetna supplement",
      readinessScore: 68
    });
    expect(result.priorAuth.checklist).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ item: "Insurance detected", status: "ready" }),
        expect.objectContaining({ item: "Prior authorization likely needed", status: "review" }),
        expect.objectContaining({ item: "Current medication list", status: "missing" }),
        expect.objectContaining({ item: "Allergy list", status: "missing" }),
        expect.objectContaining({ item: "OCT image/report attachment", status: "missing" }),
        expect.objectContaining({ item: "Insurance authorization status", status: "missing" })
      ])
    );
    expect(result.scheduling).toMatchObject({
      route: "Retina specialist review",
      recommendedWindow: "Prioritize short-window retina evaluation"
    });
    expect(result.scheduling.checklist).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ item: "Recommended route", status: "ready" }),
        expect.objectContaining({ item: "Suggested time window", status: "review" }),
        expect.objectContaining({ item: "Required attachments before visit", status: "missing" }),
        expect.objectContaining({ item: "Staff action items", status: "review" })
      ])
    );
    expect(result.auditEvents.map((entry) => entry.actor)).toEqual([
      "system",
      "ai",
      "ai",
      "staff"
    ]);
    expect(result.disclaimer).toContain("not medical advice");
  });

  it("keeps analyzeReferralCase as a compatibility alias", () => {
    expect(analyzeReferralCase(sampleCases[2]).clinicalSummary.suspectedCondition).toBe(
      "Possible retinal tear"
    );
  });

  it("uses keyword heuristics for unknown custom referral notes", () => {
    const result = analyzeReferral(
      "Custom synthetic note: patient with diabetes and possible PDR, worsening blurry vision OU. OCT mentioned. Blue Cross coverage."
    );

    expect(result.patient.sex).toBe("unknown");
    expect(result.clinicalSummary.suspectedCondition).toBe("Diabetic retinopathy");
    expect(result.clinicalSummary.eye).toBe("OU");
    expect(result.clinicalSummary.imagingMentioned).toContain("OCT");
    expect(result.workflow.urgency).toBe("High");
    expect(result.workflow.priorAuthFlag).toBe(true);
  });
});
