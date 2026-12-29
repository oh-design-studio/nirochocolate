"use client";

import React, { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface IndulgeLuxuryMotionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Orchestrates IndulgeLuxury sequentially:
 * 1) Header text fades in purely on opacity.
 * 2) Once the header finishes, the orchid tea image fades in and rises smoothly from below.
 */
export function IndulgeLuxuryMotion({
  children,
  className = "",
}: IndulgeLuxuryMotionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const header = section.querySelector<HTMLElement>(
        "[data-indulge-header]"
      );
      const image = section.querySelector<HTMLElement>("[data-indulge-image]");

      if (!header || !image) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        });

        tl.from(header, {
          opacity: 0,
          duration: 1.3,
          ease: "sine.inOut",
        }).from(
          image,
          {
            opacity: 0,
            y: 55,
            duration: 1.2,
            ease: "power4.out",
            clearProps: "transform",
          },
          ">"
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className={className}>
      {children}
    </section>
  );
}
