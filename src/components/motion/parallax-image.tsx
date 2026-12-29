"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
  intensity?: number;
}

/** Light scroll-linked parallax image wrapper (respects prefers-reduced-motion). */
export function ParallaxImage({
  src,
  alt,
  className = "relative h-[52vh] sm:h-[62vh] min-h-[340px] sm:min-h-[440px] overflow-hidden",
  imageClassName = "object-cover object-center",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  intensity = 0.08,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const media = mediaRef.current;
      if (!container || !media) return;

      const travelPercent = Math.min(Math.max(intensity, 0.02), 0.16) * 100;
      const scale = 1 + (travelPercent * 2.2) / 100;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(media, { scale });
        gsap.fromTo(
          media,
          { yPercent: -travelPercent },
          {
            yPercent: travelPercent,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [intensity] }
  );

  return (
    <div ref={containerRef} className={`${className} overflow-hidden`}>
      <div
        ref={mediaRef}
        className="relative w-full h-full will-change-transform"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={imageClassName}
        />
      </div>
    </div>
  );
}
