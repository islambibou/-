import dynamic from "next/dynamic";
const StandingsViewer = dynamic(() => import("../components/StandingsViewer"), { ssr: false });

export default function StandingsPage() {
  return <StandingsViewer />;
}
