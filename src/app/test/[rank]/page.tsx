import { notFound } from "next/navigation";
import Game from "../../../ui/first-promotion/game";
export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: 8 }, (_, i) => ({ rank: String(i + 1) }));
}
export default async function TestLevel({
  params,
}: {
  params: Promise<{ rank: string }>;
}) {
  const { rank } = await params;
  if (!/^[1-8]$/.test(rank)) notFound();
  return <Game play testRank={Number(rank)} />;
}
