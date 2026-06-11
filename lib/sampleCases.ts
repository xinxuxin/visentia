import type { SyntheticReferralCase } from "./types";

export const sampleCases: SyntheticReferralCase[] = [
  {
    id: "wet-amd-urgent",
    title: "Wet AMD urgent referral",
    shortDescription: "Worsening distortion after delayed anti-VEGF follow-up with OCT fluid noted.",
    patientInitials: "SPA",
    age: 72,
    source: "Referring optometrist",
    receivedAt: "2026-06-10 10:24 ET",
    referralNote:
      "72F with wet AMD OD, worsening distortion for 1 week. Last anti-VEGF injection 9 weeks ago. OCT from referring optometrist notes subretinal fluid. VA 20/80 OD, 20/30 OS. History of diabetes and hypertension. Insurance: Medicare + Aetna supplement. Referring provider requests urgent retina evaluation.",
    insurance: "Medicare + Aetna supplement",
    expectedUrgency: "High",
    tags: ["Wet AMD", "OCT", "Anti-VEGF", "High Urgency", "Prior Auth"],
    syntheticPatient: true,
    patientMetadata: {
      displayName: "Synthetic Patient A",
      age: 72,
      sex: "F",
      laterality: "OD",
      insurance: "Medicare + Aetna supplement",
      referralSource: "Referring optometrist"
    }
  },
  {
    id: "diabetic-retinopathy-referral",
    title: "Diabetic retinopathy referral",
    shortDescription: "Longstanding type 2 diabetes with suspected proliferative disease and missing medication data.",
    patientInitials: "SPB",
    age: 58,
    source: "Primary care referral portal",
    receivedAt: "2026-06-09 15:12 ET",
    referralNote:
      "58M with type 2 diabetes for 18 years, HbA1c reportedly 9.1, blurry vision OU, referred for suspected proliferative diabetic retinopathy. Prior laser treatment unknown. OCT report not attached. Insurance listed as Blue Cross PPO. Current medications and allergy list missing.",
    insurance: "Blue Cross PPO",
    expectedUrgency: "Medium",
    tags: ["Diabetic Retinopathy", "PDR", "Missing Meds", "OCT Missing", "Prior Auth"],
    syntheticPatient: true,
    patientMetadata: {
      displayName: "Synthetic Patient B",
      age: 58,
      sex: "M",
      laterality: "OU",
      insurance: "Blue Cross PPO",
      referralSource: "Primary care referral portal"
    }
  },
  {
    id: "retinal-tear-flashes-floaters",
    title: "Retinal tear / flashes and floaters",
    shortDescription: "High-myopia patient with acute OS flashes and floaters plus possible superior tear.",
    patientInitials: "SPC",
    age: 46,
    source: "Community optometrist",
    receivedAt: "2026-06-11 08:36 ET",
    referralNote:
      "46F reports new flashes and floaters OS after high myopia history. Referring optometrist saw possible superior retinal tear. VA 20/25 OD, 20/40 OS. No OCT attached. No known allergies. Requests same-week retina evaluation.",
    insurance: "Insurance not listed",
    expectedUrgency: "High",
    tags: ["Retinal Tear", "Flashes", "Floaters", "High Myopia", "High Urgency"],
    syntheticPatient: true,
    patientMetadata: {
      displayName: "Synthetic Patient C",
      age: 46,
      sex: "F",
      laterality: "OS",
      insurance: "Insurance not listed",
      referralSource: "Community optometrist"
    }
  }
];
