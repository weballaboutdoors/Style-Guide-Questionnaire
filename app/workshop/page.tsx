import Wizard from "@/components/Wizard";
import { workshopSections } from "@/lib/workshop";

export default function WorkshopPage() {
  return (
    <Wizard
      part="workshop"
      title="Part 2 · Competitive Analysis Workshop"
      subtitle="Map the field, score competitors, and find where to win"
      sections={workshopSections}
      nextHref="/brief"
      nextLabel="Continue to Part 3 →"
    />
  );
}
