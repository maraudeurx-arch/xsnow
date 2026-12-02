import { LocalizedFeature } from "@/components/LocalizedFeature";
import { HumanRoleBoard } from "@/components/features/HumanRoleBoard";

export const metadata = { title: "Devenir relecteur" };

export default function DevenirRelecteurPage() {
  return (
    <LocalizedFeature feature="devenirRelecteur" compact>
      <HumanRoleBoard role="reviewer" />
    </LocalizedFeature>
  );
}
