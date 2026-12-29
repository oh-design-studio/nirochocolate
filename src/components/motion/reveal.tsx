"use client";

import React, { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  ease?: string;
  className?: string;
  once?: boolean;
}

/** Refined scroll-triggered fade & gentle vertical lift (respects prefers-reduced-motion). */
export function Reveal({
  children,
  delay = 0,
  duration = MOTION.duration.reveal,
  yOffset = MOTION.offset.y,
  ease = MOTION.ease,
  once = true,
  className = "",
  ...props
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(el, {
          opacity: 0,
          y: yOffset,
          duration,
          delay,
          ease,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: MOTION.scrollStart,
            once,
            toggleActions: once
              ? "play none none none"
              : "play none none reverse",
          },
        });
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [delay, duration, yOffset, ease, once] }
  );

  return (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  );
}

interface StaggerContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  staggerChildren?: number;
  delayChildren?: number;
  className?: string;
  once?: boolean;
}

/** Coordinates calm editorial staggered entrance across nested `<StaggerItem />` elements. */
export function StaggerContainer({
  children,
  staggerChildren = MOTION.stagger.default,
  delayChildren = 0,
  once = true,
  className = "",
  ...props
}: StaggerContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const revealedSetRef = useRef<WeakSet<HTMLElement>>(new WeakSet());
  const hasRevealedBatchRef = useRef(false);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const allItems = Array.from(
        container.querySelectorAll<HTMLElement>("[data-gsap-stagger-item]")
      );
      const pendingItems = allItems.filter(
        (el) => !revealedSetRef.current.has(el)
      );
      if (pendingItems.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Items appended dynamically (e.g. "Load More") animate gently without re-running existing items
        const hasPreviousBatch = hasRevealedBatchRef.current;
        const markRevealed = () => {
          hasRevealedBatchRef.current = true;
          pendingItems.forEach((el) => revealedSetRef.current.add(el));
        };

        gsap.from(pendingItems, {
          opacity: 0,
          y: MOTION.offset.y,
          duration: MOTION.duration.staggerItem,
          delay: hasPreviousBatch ? 0.05 : delayChildren,
          stagger: staggerChildren,
          ease: MOTION.ease,
          clearProps: "transform",
          onStart: markRevealed,
          scrollTrigger: hasPreviousBatch
            ? undefined
            : {
                trigger: container,
                start: MOTION.scrollStart,
                once,
                toggleActions: once
                  ? "play none none none"
                  : "play none none reverse",
              },
        });
      });

      return () => mm.revert();
    },
    {
      scope: containerRef,
      dependencies: [
        React.Children.count(children),
        staggerChildren,
        delayChildren,
        once,
      ],
    }
  );

  return (
    <div ref={containerRef} className={className} {...props}>
      {children}
    </div>
  );
}

interface StaggerItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export function StaggerItem({
  children,
  className = "",
  ...props
}: StaggerItemProps) {
  return (
    <div data-gsap-stagger-item className={className} {...props}>
      {children}
    </div>
  );
}
