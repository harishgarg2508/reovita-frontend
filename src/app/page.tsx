import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <Features />
        <HowItWorks />
      </main>
      <SiteFooter />
    </>
  );
}
