import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileContactBar } from "@/components/MobileContactBar";
import { ScrollEffects } from "@/components/motion/ScrollEffects";
import { LeadSourceTracker } from "@/components/LeadSourceTracker";
import { site } from "@/config/site";

// Helps search engines show the tutor's contact details and location.
const organization = {
  "@context": "https://schema.org",
  "@type": ["EducationalOrganization", "LocalBusiness"],
  name: site.name,
  url: site.url,
  description: site.description,
  telephone: site.phone.intl,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: "IN",
  },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollEffects />
      <LeadSourceTracker />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <MobileContactBar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    </>
  );
}
