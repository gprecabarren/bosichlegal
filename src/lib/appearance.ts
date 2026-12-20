import type { SiteContent } from "../types/site";

export const defaultAppearance = {
  accent: "#c79c67",
  paper: "#fbfaf7",
  headings: "classic",
  headerLogo: "/assets/brand/logo-web.svg",
  footerLogo: "/assets/brand/logo-mark.jpg",
} as const;

export function validThemeColor(input: unknown) {
  return typeof input === "string" && /^#[a-f0-9]{6}$/i.test(input);
}

export function validBrandLogo(value: string) {
  if (/^\/assets\/[a-zA-Z0-9/_\-.]+\.(svg|png|jpe?g|webp)$/i.test(value)) return !value.split("/").some(part => part === "." || part === "..");
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}

export function appearanceOf(value: SiteContent["appearance"]) {
  return {
    accent: validThemeColor(value?.accent) ? value!.accent! : defaultAppearance.accent,
    paper: validThemeColor(value?.paper) ? value!.paper! : defaultAppearance.paper,
    headings: value?.headings === "modern" ? "modern" as const : "classic" as const,
    headerLogo: value?.headerLogo && validBrandLogo(value.headerLogo) ? value.headerLogo : defaultAppearance.headerLogo,
    footerLogo: value?.footerLogo && validBrandLogo(value.footerLogo) ? value.footerLogo : defaultAppearance.footerLogo,
  };
}

export function colorLuminance(color: string) {
  const components = color.slice(1).match(/.{2}/g)!.map(value => {
    const unit = Number.parseInt(value, 16) / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * components[0] + 0.7152 * components[1] + 0.0722 * components[2];
}
