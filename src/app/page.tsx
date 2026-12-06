import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SoftwareTools from "@/components/SoftwareTools";
import PlatformFeatures from "@/components/PlatformFeatures";
import DownloadCenter from "@/components/DownloadCenter";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Plans from "@/components/Plans";
import CtaBanner from "@/components/CtaBanner";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import { PricesProvider } from "@/components/registration/PricesProvider";
import RegistrationSection from "@/components/registration/RegistrationSection";
import StatusSection from "@/components/registration/StatusSection";
import { site } from "@/config/site";
import { product } from "@/config/product";

// Structured data: verified product facts only. No ratings, reviews, offers,
// prices, addresses or contact details.
const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: product.name,
  softwareVersion: product.version,
  operatingSystem: "Windows",
  applicationCategory: "BusinessApplication",
  description: site.description,
  url: site.url,
};

export default function Home() {
  return (
    <PricesProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <SoftwareTools />
        <PlatformFeatures />
        <DownloadCenter />
        <Features />
        <HowItWorks />
        <Plans />
        <RegistrationSection />
        <StatusSection />
        <CtaBanner />
        <Faq />
      </main>
      <Footer />
    </PricesProvider>
  );
}
