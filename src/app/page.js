import CropsInSeasonSection from "@/components/home/CropsInSeasonSection";
import HeroBanner from "@/components/home/HeroBanner";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import OpenBatchesSection from "@/components/home/OpenBatchesSection";
import TrustAndTestimonialsSection from "@/components/home/TrustAndTestimonialsSection";

export default function Home() {
  return (
    <>
    <HeroBanner />
    <OpenBatchesSection />
    <HowItWorksSection />
    <CropsInSeasonSection />
    <TrustAndTestimonialsSection />
    </>
  );
}


{/* <HeroBanner />
<OpenBatchesSection batches={batches} />
<HowItWorksSection />
<CropsInSeasonSection crops={crops} />
<TrustAndTestimonialsSection /> */}
