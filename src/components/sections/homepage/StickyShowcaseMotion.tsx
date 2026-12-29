"use client";

import React, { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface StickyShowcaseMotionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Drives the desktop 5-phase pinned 3-column showcase choreography
 * plus light scroll-scrubbed parallax on the green lifestyle photos.
 */
export function StickyShowcaseMotion({
  children,
  className = "",
}: StickyShowcaseMotionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const leftPhase2 = section.querySelector<HTMLElement>(
            "[data-showcase-left-phase2]"
          );
          const leftPhase4 = section.querySelector<HTMLElement>(
            "[data-showcase-left-phase4]"
          );
          const middleTrack = section.querySelector<HTMLElement>(
            "[data-showcase-middle-track]"
          );
          const middlePhase3 = section.querySelector<HTMLElement>(
            "[data-showcase-middle-phase3]"
          );
          const middlePhase5 = section.querySelector<HTMLElement>(
            "[data-showcase-middle-phase5]"
          );
          const rightPhase2 = section.querySelector<HTMLElement>(
            "[data-showcase-right-phase2]"
          );
          const teapotParallax = section.querySelector<HTMLElement>(
            "[data-showcase-parallax-teapot]"
          );
          const cocktailParallax = section.querySelector<HTMLElement>(
            "[data-showcase-parallax-cocktail]"
          );
          const teapotCurtain = section.querySelector<HTMLElement>(
            "[data-showcase-curtain-teapot]"
          );
          const cocktailCurtain = section.querySelector<HTMLElement>(
            "[data-showcase-curtain-cocktail]"
          );
          const bloomingItem = section.querySelector<HTMLElement>(
            "[data-showcase-item-blooming]"
          );
          const disksItem = section.querySelector<HTMLElement>(
            "[data-showcase-item-disks]"
          );
          const boxItem = section.querySelector<HTMLElement>(
            "[data-showcase-item-box]"
          );
          const luxeItem = section.querySelector<HTMLElement>(
            "[data-showcase-item-luxe]"
          );

          if (
            !leftPhase2 ||
            !leftPhase4 ||
            !middleTrack ||
            !middlePhase3 ||
            !middlePhase5 ||
            !rightPhase2
          ) {
            return;
          }

          // Start all overlay layers tucked neatly beneath their column viewports
          gsap.set(
            [leftPhase2, leftPhase4, middlePhase3, middlePhase5, rightPhase2],
            { yPercent: 100 }
          );
          gsap.set(middleTrack, { yPercent: 0 });

          // Non-scrubbed smooth black bottom-to-top curtain reveals on both green lifestyle photos
          if (teapotCurtain) {
            gsap.fromTo(
              teapotCurtain,
              { scaleY: 1 },
              {
                scaleY: 0,
                duration: 1.1,
                ease: "power3.inOut",
                scrollTrigger: {
                  trigger: section,
                  start: "top 90%",
                  once: true,
                },
              }
            );
          }

          let cocktailCurtainRevealed = false;
          if (cocktailCurtain) {
            gsap.set(cocktailCurtain, { scaleY: 1 });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 88px",
              // Use the full sticky scroll distance right up until IndulgeLuxury (-mt-[calc(100vh-88px)]) enters
              end: () => {
                const distance =
                  section.offsetHeight - (window.innerHeight * 2 - 88);
                return `+=${Math.max(window.innerHeight * 2.5, distance)}`;
              },
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (!cocktailCurtain) return;
                if (!cocktailCurtainRevealed && self.progress >= 0.22) {
                  cocktailCurtainRevealed = true;
                  gsap.to(cocktailCurtain, {
                    scaleY: 0,
                    duration: 1.1,
                    ease: "power3.inOut",
                    overwrite: "auto",
                  });
                } else if (cocktailCurtainRevealed && self.progress < 0.08) {
                  cocktailCurtainRevealed = false;
                  gsap.set(cocktailCurtain, { scaleY: 1 });
                }
              },
            },
          });

          // Phase 1: Middle column slides up to reveal Tea Disks
          tl.to(
            middleTrack,
            { yPercent: -50, duration: 1, ease: "none" },
            0
          );

          // Phase 2: Left cocktail photo & Right Hand Made Tea Cakes text slide up together
          tl.to(
            [leftPhase2, rightPhase2],
            { yPercent: 0, duration: 1, ease: "none" },
            1
          );

          // Phase 3: Middle column reveals Tea Box Gift Set
          tl.to(
            middlePhase3,
            { yPercent: 0, duration: 1, ease: "none" },
            2
          );

          // Phase 4: Left column reveals Luxe Fall Tea loose leaf photo
          tl.to(
            leftPhase4,
            { yPercent: 0, duration: 1, ease: "none" },
            3
          );

          // Phase 5: Middle column reveals Jenwey Luxe Fall Teas text panel
          tl.to(
            middlePhase5,
            { yPercent: 0, duration: 1, ease: "none" },
            4
          );

          // Light scroll-scrubbed parallax on the green lifestyle photography while visible
          if (teapotParallax) {
            tl.fromTo(
              teapotParallax,
              { yPercent: -6 },
              { yPercent: 6, duration: 2, ease: "none" },
              0
            );
          }

          if (cocktailParallax) {
            tl.fromTo(
              cocktailParallax,
              { yPercent: -6 },
              { yPercent: 6, duration: 3, ease: "none" },
              1
            );
          }

          // Direct 1:1 linear zoom-in / scale-up scroll reveal on all 4 white product images
          if (bloomingItem) {
            gsap.fromTo(
              bloomingItem,
              { scale: 0.45 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "top 88px",
                  scrub: true,
                },
              }
            );
          }

          if (disksItem) {
            tl.fromTo(
              disksItem,
              { scale: 0.45 },
              {
                scale: 1,
                duration: 1,
                ease: "none",
              },
              0
            );
          }

          if (boxItem) {
            tl.fromTo(
              boxItem,
              { scale: 0.45 },
              {
                scale: 1,
                duration: 1,
                ease: "none",
              },
              2
            );
          }

          if (luxeItem) {
            tl.fromTo(
              luxeItem,
              { scale: 0.45 },
              {
                scale: 1,
                duration: 1,
                ease: "none",
              },
              3
            );
          }
        }
      );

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
