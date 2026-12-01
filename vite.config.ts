import { basename } from "node:path";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import { imagetools } from "vite-imagetools";
import { HERO_IMAGE_SIZES } from "./src/utils/constants";

const includeSandbox = process.env.BUILD_SANDBOX === "true";

const PRESET_WIDTHS = {
  hero: "360;540;760;1080",
  about: "400;640;900",
  menu: "400;680;1000",
  thumb: "96;192",
} as const;

const HERO_AVIF_SRCSET_REGEX =
  /["'`](\/assets\/hero-frutas-vermelhas-cutout-[^"'`]+\.avif\s+\d+w(?:\s*,\s*\/assets\/hero-frutas-vermelhas-cutout-[^"'`]+\.avif\s+\d+w)*)["'`]/;

interface BundleItem {
  readonly type: string;
  readonly fileName: string;
  readonly code?: string;
}

function findHeroAvifSrcSet(bundle: Record<string, BundleItem>): string {
  const chunks = Object.values(bundle).filter(
    (item): item is BundleItem & { readonly code: string } =>
      item.type === "chunk" && typeof item.code === "string",
  );

  for (const chunk of chunks) {
    const match = chunk.code.match(HERO_AVIF_SRCSET_REGEX);
    if (!match?.[1]) continue;

    const srcSet = match[1];
    const expectedWidths = PRESET_WIDTHS.hero.split(";").map((w) => `${w}w`);
    const entries = srcSet.split(",").map((entry) => entry.trim().split(/\s+/));

    for (const width of expectedWidths) {
      if (!entries.some(([, descriptor]) => descriptor === width)) {
        throw new Error(
          `[preload-critical-assets] Hero AVIF srcset is missing expected width ${width}: ${srcSet}`,
        );
      }
    }

    for (const [assetUrl] of entries) {
      const bundleKey = assetUrl?.replace(/^\//, "");
      if (!bundleKey || !bundle[bundleKey]) {
        throw new Error(
          `[preload-critical-assets] Hero AVIF srcset references missing bundle asset: ${assetUrl}`,
        );
      }
    }

    return srcSet;
  }

  throw new Error(
    "[preload-critical-assets] Could not locate Hero slide 1 AVIF srcset in emitted chunks.",
  );
}

function preloadCriticalAssetsPlugin(): Plugin {
  return {
    name: "preload-critical-assets",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle || basename(ctx.filename) !== "index.html") {
          return html;
        }

        const bundle = ctx.bundle as Record<string, BundleItem>;
        const heroAvifSrcSet = findHeroAvifSrcSet(bundle);

        const tags: HtmlTagDescriptor[] = [
          {
            tag: "link",
            attrs: {
              rel: "preload",
              as: "image",
              type: "image/avif",
              imagesrcset: heroAvifSrcSet,
              imagesizes: HERO_IMAGE_SIZES,
              fetchpriority: "high",
            },
            injectTo: "head-prepend",
          },
        ];

        return { html, tags };
      },
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    imagetools({
      defaultDirectives(url) {
        for (const [preset, w] of Object.entries(PRESET_WIDTHS)) {
          if (url.searchParams.has(preset)) {
            return new URLSearchParams({
              w,
              format: "avif;webp",
              quality: "75",
              as: "picture",
            });
          }
        }
        return new URLSearchParams();
      },
    }),
    preloadCriticalAssetsPlugin(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      input: includeSandbox
        ? {
            main: fileURLToPath(new URL("./index.html", import.meta.url)),
            sandbox: fileURLToPath(new URL("./sandbox.html", import.meta.url)),
          }
        : {
            main: fileURLToPath(new URL("./index.html", import.meta.url)),
          },
    },
  },
});
