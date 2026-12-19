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
