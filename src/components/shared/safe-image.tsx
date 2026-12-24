"use client";

import * as React from "react";
import { FALLBACK_PIZZA_IMAGE } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SafeImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallbackSrc?: string;
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackSrc = FALLBACK_PIZZA_IMAGE,
  ...props
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = React.useState<string>(
    typeof src === "string" && src.trim().length > 0 ? src : fallbackSrc
  );

  React.useEffect(() => {
    setImgSrc(
      typeof src === "string" && src.trim().length > 0 ? src : fallbackSrc
    );
  }, [src, fallbackSrc]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt || "PizzaHub image"}
      className={cn("object-cover", className)}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      {...props}
    />
  );
}
