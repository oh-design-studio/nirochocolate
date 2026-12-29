"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

let registered = false;

if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  registered = true;
}

/** Shared "Subtle Editorial Luxury" motion tokens used across the platform. */
export const MOTION = {
  ease: "power3.out",
  duration: {
    reveal: 0.9,
    hero: 1.05,
    staggerItem: 0.85,
  },
  offset: {
    y: 24,
    heroY: 22,
  },
  stagger: {
    default: 0.08,
    cards: 0.07,
    logos: 0.05,
  },
  scrollStart: "top 86%",
} as const;

export { gsap, ScrollTrigger, useGSAP };
