// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DemoControls } from "./DemoControls";

describe("DemoControls", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("runs analysis and enables human review approval", () => {
    render(<DemoControls />);

    fireEvent.click(screen.getByRole("button", { name: "Analyze Referral" }));

    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Analyzing" })).toBeDisabled();
    expect(screen.getByText("Parsing referral note")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.getByText("Extracting retina-specific fields")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.getByText("Checking imaging and prior-auth readiness")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1800);
    });

    expect(screen.getByText("Ready for review")).toBeInTheDocument();
    expect(screen.getAllByText("Draft AI Output").length).toBeGreaterThan(0);
    expect(screen.getByText("Age")).toBeInTheDocument();
    expect(screen.getByText("72")).toBeInTheDocument();
    expect(screen.getByText("Sex")).toBeInTheDocument();
    expect(screen.getByText("female")).toBeInTheDocument();
    expect(screen.getAllByText("Wet AMD").length).toBeGreaterThan(0);
    expect(screen.getByText("OD")).toBeInTheDocument();
    expect(screen.getByText("worsening distortion")).toBeInTheDocument();
    expect(screen.getByText("9 weeks ago")).toBeInTheDocument();
    expect(screen.getAllByText("Urgent retina evaluation within 24-72 hours").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Authorization status").length).toBeGreaterThan(0);
    expect(screen.getByText("Extraction")).toBeInTheDocument();
    expect(screen.getByText("94%")).toBeInTheDocument();
    expect(screen.getByText("Generated deterministic extraction")).toBeInTheDocument();
    expect(screen.getAllByText(/not medical advice/i).length).toBeGreaterThan(0);
    expect(screen.getByText("Prior Auth Readiness")).toBeInTheDocument();
    expect(screen.getByText("Scheduling Readiness")).toBeInTheDocument();
    expect(screen.getByText("Workflow readiness: 68%")).toBeInTheDocument();
    expect(screen.getAllByText("Medicare + Aetna supplement").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Prior authorization likely needed").length).toBeGreaterThan(0);
    expect(screen.getByText("Treatment plan not yet confirmed")).toBeInTheDocument();
    expect(screen.getByText("Retina specialist review")).toBeInTheDocument();
    expect(screen.getByText("Prioritize short-window retina evaluation")).toBeInTheDocument();
    expect(screen.getByText("Structured Data Preview")).toBeInTheDocument();
    expect(screen.getByText("Observation-like objects")).toBeInTheDocument();
    expect(screen.getByText(/Attach OCT report/)).toBeInTheDocument();
    expect(screen.getByText(/Verify prior authorization status/)).toBeInTheDocument();

    const approveButton = screen.getByRole("button", { name: "Approve for Staff Review" });
    expect(approveButton).toBeEnabled();

    fireEvent.click(approveButton);

    expect(screen.getByText("Approved for staff review handoff.")).toBeInTheDocument();
    expect(screen.getAllByText("Staff Reviewed").length).toBeGreaterThan(0);
    expect(screen.getByText("Staff confirmed AI routing recommendation")).toBeInTheDocument();
  });

  it("runs the full guided demo from one click and can be clicked repeatedly", () => {
    render(<DemoControls />);

    fireEvent.change(screen.getByLabelText("Sample Cases"), {
      target: { value: "diabetic-retinopathy-referral" }
    });

    expect(screen.getByDisplayValue(/58M with type 2 diabetes/)).toBeInTheDocument();

    const guidedButton = screen.getByRole("button", { name: "Run Guided Demo" });
    fireEvent.click(guidedButton);
    fireEvent.click(guidedButton);

    expect(screen.getByDisplayValue(/72F with wet AMD OD/)).toBeInTheDocument();
    expect(screen.getByText("Demo Narration")).toBeInTheDocument();
    expect(screen.getByText("Unstructured referral note received")).toBeInTheDocument();
    expect(screen.getByText("Retina-specific fields extracted")).toBeInTheDocument();
    expect(screen.getByText("Operational workflow prepared")).toBeInTheDocument();
    expect(screen.getByText("Human review required before action")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(900);
    });

    expect(screen.getByText("Running")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(7600);
    });

    expect(screen.getByText("Ready for review")).toBeInTheDocument();
    expect(screen.getByText("Suspected Wet AMD OD")).toBeInTheDocument();
    expect(screen.getByText("OCT/subretinal fluid mention")).toBeInTheDocument();
    expect(screen.getAllByText("High urgency").length).toBeGreaterThan(0);
    expect(screen.getByText("Missing information flagged")).toBeInTheDocument();
    expect(screen.getByText("Prior-auth readiness prepared")).toBeInTheDocument();
    expect(screen.getAllByText("Human review required").length).toBeGreaterThan(0);
    expect(screen.getByText("Guided demo playback completed")).toBeInTheDocument();
  });

  it("lets staff edit structured fields and records correction audit events", () => {
    render(<DemoControls />);

    fireEvent.change(screen.getByLabelText("Sample Cases"), {
      target: { value: "diabetic-retinopathy-referral" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Analyze Referral" }));

    act(() => {
      vi.advanceTimersByTime(3200);
    });

    fireEvent.click(screen.getByRole("button", { name: "Edit structured review fields" }));

    fireEvent.change(screen.getByLabelText("Suspected condition"), {
      target: { value: "Suspected proliferative diabetic retinopathy" }
    });
    fireEvent.change(screen.getByLabelText("Eye / laterality"), {
      target: { value: "OU" }
    });
    fireEvent.change(screen.getByLabelText("Urgency"), {
      target: { value: "High" }
    });
    fireEvent.change(screen.getByLabelText("Workflow route"), {
      target: { value: "Priority retina specialist review" }
    });
    fireEvent.change(screen.getByLabelText("Missing information"), {
      target: {
        value:
          "Current medications\nAllergy list\nOCT report\nPrior laser treatment status\nAuthorization status\nReferring provider contact"
      }
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Review" }));

    expect(screen.getAllByText("Edited by staff").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText("Suspected proliferative diabetic retinopathy")).toBeInTheDocument();
    expect(screen.getAllByText("Priority retina specialist review").length).toBeGreaterThan(0);
    expect(screen.getAllByText("High").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Staff Reviewed").length).toBeGreaterThan(0);
    expect(screen.getByText("Staff updated urgency from Medium to High")).toBeInTheDocument();
    expect(screen.getByText("Staff updated route from Retina evaluation within 1-2 weeks to Priority retina specialist review")).toBeInTheDocument();
    expect(screen.getByText("Staff updated missing information list")).toBeInTheDocument();
  });

  it("updates status when staff requests missing information", () => {
    render(<DemoControls />);

    fireEvent.click(screen.getByRole("button", { name: "Analyze Referral" }));

    act(() => {
      vi.advanceTimersByTime(3200);
    });

    fireEvent.click(screen.getByRole("button", { name: "Request Missing Info" }));

    expect(screen.getByText("Missing information request prepared for follow-up.")).toBeInTheDocument();
    expect(screen.getAllByText("Missing Info Requested").length).toBeGreaterThan(0);
    expect(screen.getByText("Requested missing information follow-up")).toBeInTheDocument();
  });

  it("shows loaded status on case switch and appends escalation audit event", () => {
    render(<DemoControls />);

    fireEvent.change(screen.getByLabelText("Sample Cases"), {
      target: { value: "retinal-tear-flashes-floaters" }
    });

    expect(screen.getByText("Synthetic referral loaded")).toBeInTheDocument();
    expect(screen.getByDisplayValue(/46F reports new flashes and floaters OS/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Analyze Referral" }));

    act(() => {
      vi.advanceTimersByTime(3200);
    });

    const escalateButton = screen.getByRole("button", { name: "Escalate to Retina Specialist" });
    expect(escalateButton).toBeEnabled();

    fireEvent.click(escalateButton);

    expect(screen.getByText("Escalated to retina specialist review.")).toBeInTheDocument();
    expect(screen.getByText("Escalated to Retina Specialist")).toBeInTheDocument();
    expect(screen.getAllByText("Escalated to Specialist").length).toBeGreaterThan(0);
  });

  it("switches sample cases, updates the referral input, and resets the demo", () => {
    render(<DemoControls />);

    expect(screen.getByDisplayValue(/72F with wet AMD OD/)).toBeInTheDocument();
    expect(screen.getByText("Wet AMD")).toBeInTheDocument();
    expect(screen.getByText("High Urgency")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Sample Cases"), {
      target: { value: "diabetic-retinopathy-referral" }
    });

    expect(screen.getByDisplayValue(/58M with type 2 diabetes for 18 years/)).toBeInTheDocument();
    expect(screen.getByText("Diabetic Retinopathy")).toBeInTheDocument();
    expect(screen.getByText("Missing Meds")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Analyze Referral" }));

    act(() => {
      vi.advanceTimersByTime(2800);
    });

    expect(screen.getAllByText("Blue Cross PPO").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Reset Demo" }));

    expect(screen.getByDisplayValue(/72F with wet AMD OD/)).toBeInTheDocument();
    expect(screen.queryByText("Blue Cross PPO")).not.toBeInTheDocument();
  });
});
