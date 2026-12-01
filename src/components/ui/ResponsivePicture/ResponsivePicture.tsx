import type { ReactNode } from "react";
import type { Picture } from "vite-imagetools";
import styles from "./ResponsivePicture.module.scss";

interface ResponsivePictureBaseProps {
  readonly asset: Picture;
  readonly sizes: string;
}

interface ResponsivePictureDefaultImgProps extends ResponsivePictureBaseProps {
  readonly alt: string;
  readonly className?: string;
  readonly loading?: "eager" | "lazy";
  readonly decoding?: "async" | "sync" | "auto";
  readonly fetchPriority?: "high" | "low" | "auto";
  readonly children?: never;
}

interface ResponsivePictureCustomImgProps extends ResponsivePictureBaseProps {
  readonly children: ReactNode;
  readonly alt?: never;
  readonly className?: never;
  readonly loading?: never;
  readonly decoding?: never;
  readonly fetchPriority?: never;
}

export type ResponsivePictureProps =
  | ResponsivePictureDefaultImgProps
  | ResponsivePictureCustomImgProps;

const FORMAT_PRIORITY: Record<string, number> = {
  "image/avif": 0,
  "image/webp": 1,
};

function normalizeMimeType(format: string): string {
  return format.startsWith("image/") ? format : `image/${format}`;
}

export function ResponsivePicture(props: ResponsivePictureProps) {
  const { asset, sizes } = props;

  const sortedSources = Object.entries(asset.sources ?? {})
    .filter(([, srcSet]) => typeof srcSet === "string" && srcSet.trim().length > 0)
    .map(([format, srcSet]) => [normalizeMimeType(format), srcSet] as const)
    .sort(([typeA], [typeB]) => (FORMAT_PRIORITY[typeA] ?? 99) - (FORMAT_PRIORITY[typeB] ?? 99));

  return (
    <picture className={styles.picture}>
      {sortedSources.map(([mimeType, srcSet]) => (
        <source key={mimeType} type={mimeType} srcSet={srcSet} sizes={sizes} />
      ))}
      {"children" in props && props.children !== undefined ? (
        props.children
      ) : (
        <img
          src={asset.img.src}
          alt={props.alt}
          width={asset.img.w}
          height={asset.img.h}
          className={props.className}
          loading={props.loading}
          decoding={props.decoding}
          fetchPriority={props.fetchPriority}
        />
      )}
    </picture>
  );
}
