"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getSiteContent, saveSiteContent } from "@/lib/content";
import { colorLuminance, validBrandLogo, validThemeColor } from "@/lib/appearance";

export async function saveAppearanceAction(_: unknown, form: FormData) {
  try {
    await requireAdmin();
    const accent = String(form.get("accent"));
    const paper = String(form.get("paper"));
    const headings = form.get("headings") === "modern" ? "modern" : "classic";
    const headerLogo = String(form.get("headerLogo") || "").trim();
    const footerLogo = String(form.get("footerLogo") || "").trim();
    if (!validThemeColor(accent) || !validThemeColor(paper) || colorLuminance(paper) < 0.8 || colorLuminance(accent) < 0.26) {
      return { ok: false, message: "Elige un fondo claro y un acento con más contraste sobre el encabezado oscuro." };
    }
    if (!validBrandLogo(headerLogo) || !validBrandLogo(footerLogo)) return { ok: false, message: "Revisa las rutas de los logos." };
    await saveSiteContent({ ...(await getSiteContent()), appearance: { accent, paper, headings, headerLogo, footerLogo } });
    revalidatePath("/", "layout");
    return { ok: true, message: "Apariencia guardada." };
  } catch {
    return { ok: false, message: "No se pudo guardar la apariencia. Revisa tu sesión e inténtalo nuevamente." };
  }
}
