// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { analyzeReferral } from "@/lib/extractionEngine";
import { sampleCases } from "@/lib/sampleCases";

import { FhirPreview } from "./FhirPreview";

describe("FhirPreview", () => {
  it("renders a FHIR-style preview and copies downstream-ready JSON", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    });

    render(<FhirPreview analysis={analyzeReferral(sampleCases[0])} />);

    expect(screen.getByText("Structured Data Preview")).toBeInTheDocument();
    expect(screen.getByText("Patient-like object")).toBeInTheDocument();
    expect(screen.getByText("Condition-like object")).toBeInTheDocument();
    expect(screen.getByText("Observation-like objects")).toBeInTheDocument();
    expect(screen.getByText("ServiceRequest-like object")).toBeInTheDocument();
    expect(screen.getByText("Task-like objects")).toBeInTheDocument();
    expect(screen.getAllByText(/FHIR-style preview for demo purposes only/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Copy structured data preview" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copiedPayload = writeText.mock.calls[0][0] as string;
    expect(copiedPayload).toContain('"Patient"');
    expect(copiedPayload).toContain('"age": 72');
    expect(copiedPayload).toContain('"Condition"');
    expect(copiedPayload).toContain('"verificationStatus": "unconfirmed"');
    expect(copiedPayload).toContain('"Observation"');
    expect(copiedPayload).toContain('"type": "Visual Acuity"');
    expect(copiedPayload).toContain('"type": "Imaging Mention"');
    expect(copiedPayload).toContain('"ServiceRequest"');
    expect(copiedPayload).toContain('"specialty": "Retina"');
    expect(copiedPayload).toContain('"Task"');
    expect(copiedPayload).toContain('"description": "Attach OCT report"');
    expect(copiedPayload).toContain('"description": "Verify prior authorization status"');
  });
});
