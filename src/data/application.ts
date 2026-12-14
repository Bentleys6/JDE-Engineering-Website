/**
 * Careers application form wording and options. The form is src/components/site/ApplicationForm.tsx.
 *
 * CVs aren't uploaded through the form: file uploads need Web3Forms' paid plan and extra
 * security checks (ask first). Candidates send their CV to business.careersEmail instead.
 * Roles come from JDE's own service list (the personnel they provide and the work they do).
 */
import { regions } from "@/data/business";

export const application = {
  title: "Apply to JDE",
  intro:
    "Tell us about your experience and where you can work. Then email your CV, and we'll be in touch if you match a current or upcoming project.",
  submitLabel: "Send application",
  privacyNote: "We'll only use your details to consider you for roles at JDE.",
  roleOptions: [
    "Senior Authorised Person (SAP)",
    "High Voltage Authorised Person (HVAP)",
    "Low Voltage Authorised Person (LVAP)",
    "Competent Person",
    "Energy Marshal",
    "Permit Controller",
    "Commissioning Manager",
    "Commissioning Engineer",
    "Testing Engineer",
    "QA/QC",
    "Other",
  ],
  countryOptions: regions.map((r) => (r === "Wider European Union" ? "Rest of Europe" : r)),
  availabilityOptions: [
    "Available now",
    "Within 1 month",
    "1 to 3 months",
    "Just registering interest",
  ],
  fields: {
    name: { label: "Full name", placeholder: "Full name" },
    email: { label: "Email", placeholder: "you@example.com" },
    phone: { label: "Phone", placeholder: "Including country code" },
    location: { label: "Where are you based?", placeholder: "Town or city, country" },
    role: { label: "Role you're interested in", placeholder: "Select a role" },
    availability: { label: "Availability", placeholder: "Select availability" },
    countries: { label: "Countries you can work in" },
    authorisations: {
      label: "Authorisations and qualifications",
      placeholder:
        "e.g. HV AP to 33 kV, SAP appointments, 18th Edition, Inspection & Testing, CSCS/ECS card.",
    },
    linkedin: { label: "LinkedIn profile", placeholder: "https://www.linkedin.com/in/…" },
    message: {
      label: "Anything else?",
      placeholder: "Recent projects, notice period, day rate expectations…",
    },
  },
  cvNote: "After sending, email your CV to",
  cvLabel: "CV",
  cvHint: "PDF or Word document, up to 5 MB.",
  sentWithCvText:
    "Thank you. We'll be in touch if your experience matches a current or upcoming project.",
  notSentTitle: "Online applications aren't switched on yet",
  notSentText:
    "Your answers are still here. Email them to us with your CV attached and we'll reply as normal.",
  sendErrorTitle: "Your application didn't send",
  sendErrorText: "Something went wrong. Please email it to us with your CV attached instead.",
  sentTitle: "Application received",
  sentText: "Thank you. Now email your CV to",
};
