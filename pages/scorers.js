import dynamic from "next/dynamic";
const TopScorers = dynamic(() => import("../components/TopScorers"), { ssr: false });

export default function ScorersPage() {
  return <TopScorers />;
}
