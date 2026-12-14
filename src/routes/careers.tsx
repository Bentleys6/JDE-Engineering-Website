import { createFileRoute, Link } from "@tanstack/react-router";
import { business, pageTitle } from "@/data/business";
import { jobRoles } from "@/data/content";
import { PageHeader, SectionHeading } from "@/components/site/Blocks";
import { ArrowIcon } from "@/components/site/Icons";
import { ApplicationForm } from "@/components/site/ApplicationForm";
import { application } from "@/data/application";
import { seo } from "@/lib/seo";
import { Img } from "@/components/site/Img";
import { breadcrumbSchema } from "@/lib/schema";

export const Route = createFileRoute("/careers")({
  head: () => ({
    ...seo(
      pageTitle("Careers"),
      "Careers at JDE Engineering: commissioning, electrical safety, authorised person and testing roles across the UK and Europe.",
      "/careers",
    ),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(breadcrumbSchema([{ name: "Careers", path: "/careers" }])),
      },
    ],
  }),
  component: CareersPage,
});

function CareersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Build your career with JDE"
        intro="We're always interested in hearing from experienced commissioning engineers, authorised persons, testing engineers and electrical safety professionals."
      >
        <Link to="/careers" hash="apply" className="btn btn-primary mt-9">
          Apply now <ArrowIcon className="h-4 w-4" />
        </Link>
      </PageHeader>

      <section className="on-paper section-pad">
        <div className="container-site">
          <SectionHeading light label="Open roles" title="Current vacancies" />
          {jobRoles.length > 0 ? (
            <ul className="mt-10 border-t border-border">
              {jobRoles.map((r) => (
                <li
                  key={r.title}
                  className="flex flex-col gap-4 border-b border-border py-6 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <h3 className="text-2xl">{r.title}</h3>
                    <p className="eyebrow mt-2 text-ink-muted">
                      {r.location} · {r.type}
                    </p>
                    <p className="mt-3 max-w-2xl text-ink-muted">{r.summary}</p>
                  </div>
                  <Link to="/careers" hash="apply" className="btn btn-navy shrink-0">
                    Apply
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 max-w-2xl text-lg text-ink-muted">
              There are no roles advertised right now. We still want to hear from experienced
              people:{" "}
              <Link to="/careers" hash="apply" className="link-underline text-ink">
                apply below
              </Link>{" "}
              and tell us about your experience, qualifications and where you're able to work.
            </p>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading label="How to apply" title="Applying to JDE" />
          {/* Photo and steps start on the same line. */}
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-20">
            <Img
              name="arcFlashTeam"
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/5] w-full max-w-md rounded-[10px] border border-line object-cover"
            />
            <ol className="space-y-6 lg:-mt-1.5">
              {[
                "Fill in the application form below: your role, authorisations, availability and the countries you can work in.",
                `Email your CV to ${business.careersEmail}, with your name and the role in the subject line.`,
                "We'll be in touch if your experience matches a current or upcoming project.",
              ].map((t, i) => (
                <li key={t} className="flex items-baseline gap-5 border-b border-line pb-6">
                  <span className="w-6 shrink-0 text-sm font-medium tabular-nums text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="apply" className="on-paper section-pad">
        <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              light
              label="Apply"
              title={application.title}
              intro={application.intro}
            />
          </div>
          <ApplicationForm />
        </div>
      </section>
    </>
  );
}
