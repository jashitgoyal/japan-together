export interface EditorialImage {
  src: string;
  alt: string;
  city: string;
  caption: string;
  credit: string;
  sourceUrl: string;
}

export const JAPAN_IMAGERY: Record<string, EditorialImage> = {
  Tokyo: {
    src: "/images/hero-tokyo.jpg",
    alt: "Tokyo Tower and surrounding Tokyo skyline at dusk",
    city: "Tokyo",
    caption: "Tokyo — Metropolis, Shibuya, Asakusa & Akihabara",
    credit: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tokyo_Tower_and_around_Skyscrapers.jpg",
  },
  Kyoto: {
    src: "/images/city-kyoto.jpg",
    alt: "Early morning stone-paved pedestrian street in Higashiyama, Kyoto",
    city: "Kyoto",
    caption: "Kyoto — Higashiyama, Fushimi Inari & Arashiyama",
    credit: "Wikimedia Commons",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Pedestrian_road_with_pavements_and_paper_umbrellas,_Higashiyama-ku,_Kyoto,_Japan,_early_morning.jpg",
  },
  Osaka: {
    src: "/images/city-osaka.jpg",
    alt: "Dotonbori canal reflections at night in Osaka",
    city: "Osaka",
    caption: "Osaka — Dotonbori, Osaka Castle & Den Den Town",
    credit: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dotonbori,_Osaka,_at_night,_November_2016.jpg",
  },
  Nara: {
    src: "/images/city-nara.jpg",
    alt: "Sika deer in Nara Park",
    city: "Nara",
    caption: "Nara — Nara Park & Todai-ji Day Excursion",
    credit: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nara-Park_Deer.jpg",
  },
};

export function getCityImage(city: string): EditorialImage {
  return JAPAN_IMAGERY[city] ?? JAPAN_IMAGERY.Tokyo;
}
