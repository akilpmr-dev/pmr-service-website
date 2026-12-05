import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SoftwareTools from "@/components/SoftwareTools";
import PlatformFeatures from "@/components/PlatformFeatures";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Plans from "@/components/Plans";
import CtaBanner from "@/components/CtaBanner";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import { PricesProvider } from "@/components/registration/PricesProvider";
import RegistrationSection from "@/components/registration/RegistrationSection";
import StatusSection from "@/components/registration/StatusSection";

export default function Home() {
  return (
    <PricesProvider>
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <SoftwareTools />
        <PlatformFeatures />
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
