import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects your personal information.`,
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

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="20 December 2026"
      intro={
        <p>
          {site.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) offers personal Hindi tuition from an experienced academic. This policy explains
          what personal information we collect on this website, why, and the choices you have.
        </p>
      }
      sections={[
        {
          title: "What we collect",
          body: (
            <>
              <p>
                <strong>When you ask for a demo class or a seat in a course:</strong> your name, email address,
                optional WhatsApp number, country, who you are (for example student or professional), the course you
                are interested in and any message you write.
              </p>
              <p>
                <strong>Which page you came from:</strong> when you send the demo form we also save the page of this
                website you were on just before, the first page you saw, the website that linked to us and any campaign
                tag in the link. We use this only to learn which pages bring people to us. It is remembered in your
                browser until you send the form and you can clear it any time by clearing site data.
              </p>
              <p>
                <strong>When you sign in with Google:</strong> your name, email address and profile picture from your
                Google account. We never see your Google password, and we do not access any other Google data such as
                your Gmail, Drive or Calendar.
              </p>
              <p>
                <strong>When you learn with us:</strong> the courses and cohorts you join, lessons you complete, and any
                profile details you choose to add, such as your time zone, goal and level.
              </p>
              <p>
                <strong>Recordings, notes and messages:</strong> speaking recordings you send to your tutor, private
                lesson notes and messages in your lesson chats. Recordings are stored privately and can be heard only by
                you, the tutors who teach your course and site administrators. We email you when your tutor replies
                unless you switch this off in your profile.
              </p>
              <p>
                <strong>Technical data:</strong> like most websites, our hosting provider processes your IP address and
                browser details to deliver the site and keep it secure.
              </p>
            </>
          ),
        },
        {
          title: "How we use it",
          body: (
            <ul>
              <li>To reply to your enquiry, schedule your demo class and recommend a level.</li>
              <li>To create and run your account, enrol you in courses and show your progress.</li>
              <li>To show live class times in your time zone and share class links and recordings with enrolled learners.</li>
              <li>To keep the website secure and prevent misuse.</li>
              <li>To improve our classes and website.</li>
            </ul>
          ),
        },
        {
          title: "Who can see your information",
          body: (
            <>
              <ul>
                <li>Our team, who manage accounts, classes and enquiries.</li>
                <li>Your tutor, who can see the name, email and progress of learners in their cohorts.</li>
                <li>
                  Service providers that run the website for us: Supabase (database and sign-in), Cloudflare (hosting,
                  security and DNS) and Google (the &ldquo;Sign in with Google&rdquo; button).
                </li>
              </ul>
              <p>We do not sell your personal information. We share it with others only where the law requires.</p>
            </>
          ),
        },
        {
          title: "Cookies",
          body: (
            <p>
              We use only the cookies that are strictly necessary to keep you signed in. We do not use advertising or
              tracking cookies.
            </p>
          ),
        },
        {
          title: "Where your data is stored",
          body: (
            <p>
              Our main database is hosted in Mumbai, India. Our providers may process data in other countries to run
              their services, under their own security commitments.
            </p>
          ),
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              We keep your information while your account is active and for as long as we need it to run classes and
              answer your enquiries. You can ask us to delete it at any time.
            </p>
          ),
        },
        {
          title: "Your choices",
          body: (
            <p>
              You can ask us to show you the personal information we hold about you, correct it or delete it, and you
              can ask us to stop contacting you. Contact us using the details below and we will respond.
            </p>
          ),
        },
        {
          title: "Security",
          body: (
            <p>
              We use encrypted connections and access controls so that learners can only see their own information.
              No online service is perfectly secure, so please keep your Google account protected.
            </p>
          ),
        },
        {
          title: "Children",
          body: (
            <p>
              If you are under 18, please use this website together with a parent or guardian. We do not knowingly
              collect information from young children without a parent or guardian&apos;s involvement.
            </p>
          ),
        },
        {
          title: "Changes to this policy",
          body: <p>If we change this policy we will update the date at the top of this page.</p>,
        },
        {
          title: "Contact us",
          body: <p>Questions or requests about your information? Reach us on {contact}. Our address is {site.address.line}.</p>,
        },
      ]}
    />
  );
}
