"use client";

import React, { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

interface HeroMotionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Adds Subtle Editorial Luxury motion to the Hero section while keeping the LCP image
 * visible from initial SSR paint (scale settle + light scroll parallax + staggered headline lift).
 */
export function HeroMotion({ children, className = "" }: HeroMotionProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      const bgMedia = root.querySelector<HTMLElement>("[data-hero-media]");
      const lines = root.querySelectorAll<HTMLElement>("[data-hero-line]");

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (bgMedia) {
          // Gentle settle on load without hiding the LCP image
          gsap.fromTo(
            bgMedia,
            { scale: 1.05 },
            {
              scale: 1,
              duration: 1.5,
              ease: "power2.out",
              clearProps: "scale",
            }
          );

          // Light scroll-linked parallax as the user leaves the hero
          gsap.to(bgMedia, {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }

        if (lines.length > 0) {
          gsap.from(lines, {
            opacity: 0,
            y: MOTION.offset.heroY,
            duration: MOTION.duration.hero,
            delay: 0.08,
            stagger: 0.14,
            ease: MOTION.ease,
            clearProps: "transform",
          });
        }
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
