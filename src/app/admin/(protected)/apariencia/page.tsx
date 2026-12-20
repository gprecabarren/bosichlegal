import { AppearanceForm } from "../../AppearanceForm";
import { appearanceOf } from "@/lib/appearance";
import { getSiteContent } from "@/lib/content";
import { requireAdmin } from "@/lib/auth";

export default async function AppearancePage() {
  await requireAdmin();
  return <AppearanceForm initial={appearanceOf((await getSiteContent()).appearance)} />;
}
