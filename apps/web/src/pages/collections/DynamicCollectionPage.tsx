import { useParams } from "react-router";
import { SgcCategoryPage } from "@/features/sgc-collection";

export default function DynamicCollectionPage() {
  const { slug = "bestseller" } = useParams<{ slug: string }>();
  return <SgcCategoryPage slug={slug} />;
}
