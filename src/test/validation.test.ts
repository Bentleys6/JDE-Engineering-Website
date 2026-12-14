import { describe, expect, it } from "vitest";
import { isEmail } from "@/lib/validation";
import { enquiry } from "@/data/enquiry";
import { services } from "@/data/services";

describe("enquiry form", () => {
  it("accepts real email addresses and rejects broken ones", () => {
    expect(isEmail("josh@jdeengineering.com")).toBe(true);
    expect(isEmail(" name.surname@company.co.uk ")).toBe(true);
    expect(isEmail("josh@")).toBe(false);
    expect(isEmail("josh jdeengineering.com")).toBe(false);
  });

  it("offers every service plus a 'not sure' option", () => {
    expect(enquiry.serviceOptions).toHaveLength(services.length + 1);
    expect(enquiry.locationOptions).toContain("United Kingdom");
    expect(enquiry.locationOptions.at(-1)).toBe("Other");
  });
});

import { application } from "@/data/application";
import { regions } from "@/data/business";

describe("application form", () => {
  it("offers a role list ending in Other, and every country JDE works in", () => {
    expect(application.roleOptions.at(-1)).toBe("Other");
    expect(application.countryOptions).toHaveLength(regions.length);
    expect(application.countryOptions).toContain("United Kingdom");
  });
});

import { cvProblem } from "@/lib/validation";

describe("CV upload check", () => {
  it("accepts PDF and Word files up to 5 MB, and rejects anything else", () => {
    expect(cvProblem({ name: "Jane Smith CV.pdf", size: 400_000 })).toBe("");
    expect(cvProblem({ name: "cv.DOCX", size: 1_000_000 })).toBe("");
    expect(cvProblem(null)).not.toBe("");
    expect(cvProblem({ name: "cv.exe", size: 1000 })).not.toBe("");
    expect(cvProblem({ name: "cv.pdf", size: 6 * 1024 * 1024 })).not.toBe("");
  });
});
