import { Seo } from "@/components/seo/Seo";
import { OffersView } from "@/features/offers";

export default function OffersPage() {
  return (
    <>
      <Seo
        title="999 Combo + Free Chandan Attar Spray — Sadhna.co™"
        description="Pick any 3 incense refill packs (300 sticks) for ₹1,099 — includes a free 100 ml Chandan attar spray and 2 ceramic stands."
      />
      <OffersView />
    </>
  );
}
