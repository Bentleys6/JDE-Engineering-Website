import { useRef, useState } from "react";
import { business } from "@/data/business";
import { application } from "@/data/application";
import { cvProblem, cvTypes, isEmail } from "@/lib/validation";
import { getLeadSource } from "@/lib/lead-source";
import { ArrowIcon, CheckIcon, MailIcon } from "./Icons";

type Fields = {
  name: string;
  email: string;
  phone: string;
  location: string;
  role: string;
  availability: string;
  countries: string[];
  authorisations: string;
  linkedin: string;
  message: string;
  botcheck: boolean;
};

const empty: Fields = {
  name: "",
  email: "",
  phone: "",
  location: "",
  role: "",
  availability: "",
  countries: [],
  authorisations: "",
  linkedin: "",
  message: "",
  botcheck: false,
};

/**
 * Careers application form. Posts to Web3Forms from the browser using business.formKeys.careers,
 * or the enquiry form's key when that's empty. CVs are emailed separately to business.careersEmail.
 * Until a key is set, Send explains that online applications aren't switched on and offers a
 * ready-filled email instead, so nothing pretends to send.
 */
const formKey = () => business.formKeys.careers || business.formKeys.client;

export function ApplicationForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [f, setF] = useState<Fields>(empty);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"" | "notLive" | "failed" | "sent">("");
  // CV upload only when JDE's Web3Forms plan supports attachments (business.cvUpload).
  const uploads = business.cvUpload;
  const [cv, setCv] = useState<File | null>(null);
  const t = application.fields;

  const errors: Record<string, string> = {
    name: f.name.trim() ? "" : "Please enter your name.",
    email: !f.email.trim()
      ? "Please enter your email address."
      : isEmail(f.email)
        ? ""
        : "Please enter a valid email address.",
    phone: f.phone.trim() ? "" : "Please enter your phone number.",
    location: f.location.trim() ? "" : "Please tell us where you're based.",
    role: f.role ? "" : "Please choose a role.",
    availability: f.availability ? "" : "Please choose your availability.",
    countries: f.countries.length ? "" : "Please choose at least one country.",
    authorisations: f.authorisations.trim()
      ? ""
      : "Please list your authorisations and qualifications.",
    cv: uploads ? cvProblem(cv) : "",
  };
  const order = [
    "name",
    "email",
    "phone",
    "location",
    "role",
    "availability",
    "countries",
    "authorisations",
    "cv",
  ];
  const err = (k: string) => (touched[k] ? errors[k] : "");
  const set =
    (k: Exclude<keyof Fields, "countries" | "botcheck">) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF((s) => ({ ...s, [k]: e.target.value }));
  const blur = (k: string) => () => setTouched((x) => ({ ...x, [k]: true }));
  const toggleCountry = (c: string) =>
    setF((s) => ({
      ...s,
      countries: s.countries.includes(c) ? s.countries.filter((x) => x !== c) : [...s.countries, c],
    }));

  const lines = () => [
    `${t.name.label}: ${f.name.trim()}`,
    `${t.email.label}: ${f.email.trim()}`,
    `${t.phone.label}: ${f.phone.trim()}`,
    `${t.location.label} ${f.location.trim()}`,
    `${t.role.label}: ${f.role}`,
    `${t.availability.label}: ${f.availability}`,
    `${t.countries.label}: ${f.countries.join(", ")}`,
    "",
    `${t.authorisations.label}:`,
    f.authorisations.trim(),
    ...(f.linkedin.trim() ? ["", `${t.linkedin.label}: ${f.linkedin.trim()}`] : []),
    ...(f.message.trim() ? ["", f.message.trim()] : []),
    "",
    "(CV attached)",
  ];
  const mailto = () =>
    `mailto:${business.careersEmail}?subject=${encodeURIComponent(
      `Application: ${f.role || "JDE Engineering"} – ${f.name.trim()}`,
    )}&body=${encodeURIComponent(lines().join("\n"))}`;
  const cvMailto = () =>
    `mailto:${business.careersEmail}?subject=${encodeURIComponent(`CV: ${f.name.trim()} – ${f.role}`)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(Object.fromEntries(order.map((k) => [k, true])));
    const firstBad = order.find((k) => errors[k]);
    if (firstBad) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    if (f.botcheck) return;
    if (!formKey()) {
      setStatus("notLive");
      return;
    }

    setSending(true);
    setStatus("");
    const body: Record<string, string | boolean> = {
      access_key: formKey(),
      subject: `New application: ${f.role} – ${f.name.trim()}`,
      from_name: `${business.name} website`,
      replyto: f.email.trim(),
      botcheck: f.botcheck,
      Name: f.name.trim(),
      Email: f.email.trim(),
      Phone: f.phone.trim(),
      "Based in": f.location.trim(),
      Role: f.role,
      Availability: f.availability,
      "Countries they can work in": f.countries.join(", "),
      "Authorisations and qualifications": f.authorisations.trim(),
      LinkedIn: f.linkedin.trim() || "Not given",
      Message: f.message.trim() || "None",
      CV: uploads && cv ? "Attached" : `Sent separately to ${business.careersEmail}`,
      ...getLeadSource(),
    };
    // With a CV the request goes as multipart form data (Web3Forms Pro attachments); otherwise JSON.
    let request: RequestInit;
    if (uploads && cv) {
      const data = new FormData();
      for (const [k, v] of Object.entries(body)) data.append(k, String(v));
      data.append("attachment", cv, cv.name);
      request = { method: "POST", headers: { Accept: "application/json" }, body: data };
    } else {
      request = {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
      };
    }
    try {
      const res = await fetch("https://api.web3forms.com/submit", request);
      const data = await res.json().catch(() => null);
      if (data?.success !== true) throw new Error("not sent");
      setStatus("sent");
    } catch {
      setStatus("failed");
    } finally {
      setSending(false);
    }
  };

  const label = "block text-sm font-medium text-ink";
  const input =
    "mt-2 block w-full rounded-lg border border-[#cfd3e0] bg-white px-3.5 text-base text-ink outline-none transition placeholder:text-[#8a8fa8] focus:border-ink focus:ring-1 focus:ring-ink aria-[invalid=true]:border-[#c62828]";
  const errCls = "mt-1.5 text-sm text-[#c62828]";
  const id = (k: string) => `app-${k}`;

  if (status === "sent") {
    return (
      <div role="status" className="card-paper p-6 md:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-accent">
          <CheckIcon className="h-5 w-5" />
        </span>
        <h3 className="mt-5 text-2xl">{application.sentTitle}</h3>
        {uploads ? (
          <p className="mt-3 text-lg text-ink-muted">{application.sentWithCvText}</p>
        ) : (
          <p className="mt-3 text-lg text-ink-muted">
            {application.sentText}{" "}
            <a href={cvMailto()} className="link-underline text-ink">
              {business.careersEmail}
            </a>
            , with your name in the subject line.
          </p>
        )}
      </div>
    );
  }

  const text = (
    k: "name" | "email" | "phone" | "location" | "linkedin",
    type = "text",
    auto = "",
    optional = false,
  ) => (
    <div>
      <label htmlFor={id(k)} className={label}>
        {t[k].label}
        {optional && <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      <input
        id={id(k)}
        name={k}
        type={type}
        autoComplete={auto || undefined}
        placeholder={t[k].placeholder}
        className={`${input} h-12`}
        value={f[k]}
        onChange={set(k)}
        onBlur={blur(k)}
        aria-invalid={!!err(k)}
      />
      {err(k) && <p className={errCls}>{err(k)}</p>}
    </div>
  );
  const select = (k: "role" | "availability", options: string[]) => (
    <div>
      <label htmlFor={id(k)} className={label}>
        {t[k].label}
      </label>
      <select
        id={id(k)}
        name={k}
        className={`${input} h-12 appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='16'%20fill='none'%20stroke='%23474d6b'%20stroke-width='2'%20viewBox='0%200%2024%2024'%3E%3Cpath%20d='m6%209%206%206%206-6'/%3E%3C/svg%3E")] bg-[position:right_14px_center] bg-no-repeat pr-10 ${f[k] ? "" : "text-[#8a8fa8]"}`}
        value={f[k]}
        onChange={set(k)}
        onBlur={blur(k)}
        aria-invalid={!!err(k)}
      >
        <option value="">{t[k].placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink">
            {o}
          </option>
        ))}
      </select>
      {err(k) && <p className={errCls}>{err(k)}</p>}
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="card-paper grid gap-5 p-5 sm:grid-cols-2 md:p-8"
    >
      {text("name", "text", "name")}
      {text("email", "email", "email")}
      {text("phone", "tel", "tel")}
      {text("location", "text", "address-level2")}
      {select("role", application.roleOptions)}
      {select("availability", application.availabilityOptions)}

      <fieldset className="sm:col-span-2" aria-invalid={!!err("countries")}>
        <legend className={label}>{t.countries.label}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {application.countryOptions.map((c, i) => (
            <label
              key={c}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-[0.97rem] text-ink transition ${
                f.countries.includes(c) ? "border-ink bg-paper" : "border-[#cfd3e0] bg-white"
              }`}
            >
              <input
                type="checkbox"
                name={i === 0 ? "countries" : undefined}
                className="h-4 w-4 accent-[#050818]"
                checked={f.countries.includes(c)}
                onChange={() => toggleCountry(c)}
                onBlur={blur("countries")}
              />
              {c}
            </label>
          ))}
        </div>
        {err("countries") && <p className={errCls}>{err("countries")}</p>}
      </fieldset>

      <div className="sm:col-span-2">
        <label htmlFor={id("authorisations")} className={label}>
          {t.authorisations.label}
        </label>
        <textarea
          id={id("authorisations")}
          name="authorisations"
          rows={4}
          placeholder={t.authorisations.placeholder}
          className={`${input} py-3`}
          value={f.authorisations}
          onChange={set("authorisations")}
          onBlur={blur("authorisations")}
          aria-invalid={!!err("authorisations")}
        />
        {err("authorisations") && <p className={errCls}>{err("authorisations")}</p>}
      </div>

      <div className="sm:col-span-2">{text("linkedin", "url", "url", true)}</div>

      <div className="sm:col-span-2">
        <label htmlFor={id("message")} className={label}>
          {t.message.label} <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={3}
          placeholder={t.message.placeholder}
          className={`${input} py-3`}
          value={f.message}
          onChange={set("message")}
        />
      </div>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        checked={f.botcheck}
        onChange={(e) => setF((s) => ({ ...s, botcheck: e.target.checked }))}
      />

      {uploads ? (
        <div className="sm:col-span-2">
          <label htmlFor={id("cv")} className={label}>
            {application.cvLabel}
          </label>
          <input
            id={id("cv")}
            name="cv"
            type="file"
            accept={cvTypes.join(",")}
            onChange={(e) => {
              setCv(e.target.files?.[0] ?? null);
              setTouched((x) => ({ ...x, cv: true }));
            }}
            aria-invalid={!!err("cv")}
            aria-describedby={id("cv-hint")}
            className="mt-2 block w-full rounded-lg border border-dashed border-[#cfd3e0] bg-white px-3.5 py-3 text-base text-ink-muted file:mr-4 file:rounded-md file:border-0 file:bg-navy file:px-4 file:py-2 file:font-medium file:text-white aria-[invalid=true]:border-[#c62828]"
          />
          <p id={id("cv-hint")} className="mt-1.5 text-sm text-ink-muted">
            {application.cvHint}
          </p>
          {err("cv") && <p className={errCls}>{err("cv")}</p>}
        </div>
      ) : (
        <p className="flex items-center gap-2.5 rounded-lg bg-paper px-4 py-3 text-[0.95rem] text-ink-muted sm:col-span-2">
          <MailIcon className="h-4 w-4 shrink-0 text-ink" />
          <span>
            {application.cvNote}{" "}
            <span className="font-medium text-ink">{business.careersEmail}</span>.
          </span>
        </p>
      )}

      {(status === "notLive" || status === "failed") && (
        <div
          role="alert"
          className="rounded-lg border border-[#e6c9a8] bg-[#fdf6ee] p-4 sm:col-span-2"
        >
          <p className="font-medium text-ink">
            {status === "notLive" ? application.notSentTitle : application.sendErrorTitle}
          </p>
          <p className="mt-1 text-[0.95rem] text-ink-muted">
            {status === "notLive" ? application.notSentText : application.sendErrorText}
          </p>
          <a href={mailto()} className="btn btn-navy mt-4">
            <MailIcon className="h-4 w-4" /> Email it to {business.careersEmail}
          </a>
        </div>
      )}

      <div className="flex flex-col-reverse gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">{application.privacyNote}</p>
        <button type="submit" disabled={sending} className="btn btn-navy disabled:opacity-60">
          {sending ? "Sending…" : application.submitLabel} <ArrowIcon className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
