import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms for using ${site.name} and joining our live Hindi classes.`,
};

const contact = (
  <>
    <a href={site.phone.href}>{site.phone.display}</a>
    {site.supportEmail && (
      <>
        , <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
      </>
    )}{" "}
    or <Link href="/demo">the contact form</Link>
  </>
);

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="20 December 2026"
      intro={
        <p>
          By using this website or joining our classes you agree to these terms. Please read them together with our{" "}
          <Link href="/privacy" className="font-medium text-orange-700 underline">
            Privacy Policy
          </Link>
          .
        </p>
      }
      sections={[
        {
          title: "Our service",
          body: (
            <p>
              {site.name} offers personal Hindi tuition from an experienced academic, along with recorded lessons,
              class recordings and a learning dashboard. Class schedules, tutors and course content may change from time to
              time.
            </p>
          ),
        },
        {
          title: "Your account",
          body: (
            <p>
              You sign in with your Google account. Keep your account secure and do not share your access. Tutor and
              administrator access is granted only by us.
            </p>
          ),
        },
        {
          title: "Enrolment and fees",
          body: (
            <p>
              Online payment is not available yet. Enrolment and fees are agreed with us directly, and we confirm the
              fee, schedule and any refund terms with you before you join a paid course. A demo class is free.
            </p>
          ),
        },
        {
          title: "Classes and recordings",
          body: (
            <ul>
              <li>Join live classes using the link on your dashboard, and do not share that link with others.</li>
              <li>Recordings are for enrolled learners only. Do not copy, share or publish them.</li>
              <li>Do not record or photograph a class without the tutor&apos;s permission.</li>
            </ul>
          ),
        },
        {
          title: "Respectful use",
          body: (
            <p>
              Be respectful to tutors and other learners. Do not harass anyone, disrupt classes, try to access other
              people&apos;s information or misuse the website. We may suspend an account that breaks these rules.
            </p>
          ),
        },
        {
          title: "Our content",
          body: (
            <p>
              Lessons, materials and recordings belong to {site.name} and our tutors. You may use them for your own
              learning, but not copy or resell them.
            </p>
          ),
        },
        {
          title: "No guarantee of results",
          body: (
            <p>
              We teach to the best of our ability, but progress depends on practice and we cannot guarantee a particular
              level of fluency or exam result. The website is provided &ldquo;as is&rdquo;, and to the extent the law allows we
              are not liable for indirect losses.
            </p>
          ),
        },
        {
          title: "Changes",
          body: <p>We may update these terms. The date at the top shows the latest version.</p>,
        },
        {
          title: "Contact us",
          body: <p>Questions about these terms? Reach us on {contact}. Our address is {site.address.line}.</p>,
        },
      ]}
    />
  );
}
