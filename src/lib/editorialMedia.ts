import photos from "./photoCredits.json";

export const heroPhoto = photos.find(photo => photo.id === "uganda-football-lineup")!;
export const sportPhotos: Record<string, string> = {
  football: "uganda-football", volleyball: "makerere-volleyball", basketball: "uganda-basketball",
  athletics: "uganda-athletics", rugby: "uganda-rugby", netball: "uganda-netball",
  boxing: "uganda-boxing", tennis: "uganda-tennis",
};
export function sportPhoto(sport: string) {
  return photos.find(photo => photo.id === sportPhotos[sport.toLowerCase()]);
}
// Old seed records can still contain generic stock/generated imagery. Do not
// substitute a different event photograph into an unrelated news report.
export function editorialImage(url?: string): string {
  if (!url) return "";
  const path = url.split(/[?#]/)[0];
  if (/^\/images\/(?:.*-report\.jpg|community-sport\.jpg|.*-editorial\.(?:png|jpg)|west-nile-(?:football-hero-v2|hero)\.png)$/.test(path)) return "";
  return url;
}
export function photoCredit(src: string) { return photos.find(photo => photo.src === src); }
