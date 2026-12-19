export type ResolutionEnding = "a" | "b";
export const RESOLUTION = {
  kicker: "05 / NEXT STEP",
  title: "Bring the real problem.",
  body: "Which decision keeps your team guessing? Tell us how it works today. We will say plainly whether a funded pilot fits — and what would make us stop.",
} as const;
export const GLASS_MATERIALS = ["clear", "blur", "refract"] as const;

export type GlassMaterial = (typeof GLASS_MATERIALS)[number];

export const AQUARIUM_MEDIA = {
  title: "Tropical Aquarium",
  creator: "Engin Akyurt",
  platform: "Pexels",
  videoId: "20615960",
  sourceUrl: "https://www.pexels.com/video/tropical-aquarium-20615960/",
  creatorUrl: "https://www.pexels.com/@enginakyurt/",
  licenseLabel: "Pexels License",
  licenseUrl: "https://www.pexels.com/license/",
} as const;
