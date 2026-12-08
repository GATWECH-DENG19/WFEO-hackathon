import Hero from "./Hero";
import DemoSection from "./DemoSection";
import HowItWorks from "./HowItWorks";
import { UsersSection } from "./ImpactSection";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <DemoSection />
      <HowItWorks />
      <UsersSection />
    </>
  );
}