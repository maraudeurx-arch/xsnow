import { LocalizedFeature } from "@/components/LocalizedFeature";
import { HumanRoleBoard } from "@/components/features/HumanRoleBoard";

export const metadata = { title: "Vérifier les vidéos" };

export default function VerifierVideosPage() {
  return (
    <LocalizedFeature feature="verifierVideos" compact>
      <HumanRoleBoard role="videoVerify" />
    </LocalizedFeature>
  );
}
