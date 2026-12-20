export const nexoBase = "https://www.nexoabogados.cl/abogado/";
export const defaultNexoProfile = nexoBase + "bosich-ortega-abogados-7075";

export function nexoProfile(value: string | undefined) {
  if (value === undefined) return defaultNexoProfile;
  const slug = value.trim().replace(/^https:\/\/(?:www\.)?nexoabogados\.cl\/abogado\//i, "").replace(/\/$/, "");
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug) && slug.length <= 150 ? nexoBase + slug : "";
}
