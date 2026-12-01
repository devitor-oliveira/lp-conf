import type { Picture } from "vite-imagetools";

const heroPictures = import.meta.glob<Picture>("../assets/hero-*.webp", {
  eager: true,
  import: "default",
  query: "?hero",
});

const aboutPictures = import.meta.glob<Picture>("../assets/about-*.webp", {
  eager: true,
  import: "default",
  query: "?about",
});

const menuPictures = import.meta.glob<Picture>("../assets/menu-*.webp", {
  eager: true,
  import: "default",
  query: "?menu",
});

const menuThumbPictures = import.meta.glob<Picture>("../assets/menu-*.webp", {
  eager: true,
  import: "default",
  query: "?thumb",
});

function resolvePictureAsset(globMap: Record<string, Picture>, path: string): Picture {
  const asset = globMap[path];
  if (
    !asset?.img?.src ||
    asset.img.w <= 0 ||
    asset.img.h <= 0 ||
    !asset.sources ||
    typeof asset.sources !== "object"
  ) {
    throw new Error(`Missing or invalid picture asset: ${path}`);
  }
  return asset;
}

const MENU_ASSET_PATHS = {
  poteFrutasVermelhas: "../assets/menu-pote-frutas-vermelhas.webp",
  poteBanoffee: "../assets/menu-pote-banoffee.webp",
  potePistache: "../assets/menu-pote-pistache.webp",
  cacauCereja: "../assets/menu-cacau-cereja.webp",
  citricoImperial: "../assets/menu-citrico-imperial.webp",
  pistacheSilvestre: "../assets/menu-pistache-silvestre.webp",
  caixaDegustacao8: "../assets/menu-caixa-degustacao-8.webp",
  caixaLuxo16: "../assets/menu-caixa-botanica-16.webp",
  loteEventos50: "../assets/menu-mesa-eventos.webp",
} as const;

type MenuAssetKey = keyof typeof MENU_ASSET_PATHS;

function mapMenuPictures(globMap: Record<string, Picture>): Record<MenuAssetKey, Picture> {
  const result: Partial<Record<MenuAssetKey, Picture>> = {};
  for (const key of Object.keys(MENU_ASSET_PATHS) as MenuAssetKey[]) {
    result[key] = resolvePictureAsset(globMap, MENU_ASSET_PATHS[key]);
  }
  return result as Record<MenuAssetKey, Picture>;
}

export const HERO_IMAGES = {
  frutasVermelhas: resolvePictureAsset(heroPictures, "../assets/hero-frutas-vermelhas-cutout.webp"),
  banoffee: resolvePictureAsset(heroPictures, "../assets/hero-banoffee-cutout.webp"),
  pistache: resolvePictureAsset(heroPictures, "../assets/hero-pistache-cutout.webp"),
} as const;

export const ABOUT_SERVICE_IMAGES = {
  delivery: resolvePictureAsset(aboutPictures, "../assets/about-delivery.webp"),
  encomendas: resolvePictureAsset(aboutPictures, "../assets/about-encomendas.webp"),
  presentes: resolvePictureAsset(aboutPictures, "../assets/about-presentes.webp"),
} as const;

export const MENU_ITEM_IMAGES = mapMenuPictures(menuPictures);
export const MENU_ITEM_THUMBS = mapMenuPictures(menuThumbPictures);
