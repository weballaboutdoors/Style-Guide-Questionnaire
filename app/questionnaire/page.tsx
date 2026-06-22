import Wizard from "@/components/Wizard";
import { questionnaireSections } from "@/lib/questions";

export default function QuestionnairePage() {
  return (
    <Wizard
      part="questionnaire"
      title="Part 1 · Executive Questionnaire"
      subtitle="Brand & style discovery for company owners, executives, and GMs"
      sections={questionnaireSections}
      nextHref="/brief"
      nextLabel="Continue to AI Brief →"
    />
  );
}
