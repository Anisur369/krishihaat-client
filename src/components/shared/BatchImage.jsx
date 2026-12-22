"use client";

import { useState } from "react";

const CATEGORY_FALLBACKS = {
  Fruit: "/images/crop-fruit.svg",
  Vegetable: "/images/crop-vegetable.svg",
  "Rice & Grain": "/images/crop-rice.svg",
  Fish: "/images/crop-fish.svg",
  "Honey & Dairy": "/images/crop-honey.svg",
  Spice: "/images/crop-spice.svg",
};

export default function BatchImage({
  src,
  alt = "Harvest batch",
  category,
  className = "",
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const fallback = CATEGORY_FALLBACKS[category] || "/images/hero-farm.svg";
  const resolvedSrc = src && failedSrc !== src ? src : fallback;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(node) => {
        if (
          node &&
          src &&
          failedSrc !== src &&
          node.complete &&
          node.naturalWidth === 0
        ) {
          setFailedSrc(src);
        }
      }}
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (src && failedSrc !== src) setFailedSrc(src);
      }}
    />
  );
}
