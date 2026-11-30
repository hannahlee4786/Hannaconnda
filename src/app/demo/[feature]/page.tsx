import { notFound } from "next/navigation";
import { DEMOS, demoFor } from "../../../content/demos";
import Game from "../../../ui/first-promotion/game";
export const dynamicParams = false;
export function generateStaticParams() {
  return DEMOS.map((d) => ({ feature: d.id }));
}
export default async function FeatureDemo({
  params,
}: {
  params: Promise<{ feature: string }>;
}) {
  const { feature } = await params,
    demo = demoFor(feature);
  if (!demo) notFound();
  return <Game play testRank={demo.rank} demo={demo.id} />;
}
