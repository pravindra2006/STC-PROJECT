import { Seo } from "@/components/seo/Seo";
import { PerfumeCatalogView } from "@/features/perfume";

export default function PerfumePage() {
  return (
    <>
      <Seo
        title="Body Perfume — STC™"
        exactTitle
        description="Alcohol-free 30 ml body perfumes — Samriddh, Sthir, Abhay, Yash, Kavach & Yoddha. Buy 2, get 1 free (any three for ₹1,999)."
      />
      <PerfumeCatalogView />
    </>
  );
}
