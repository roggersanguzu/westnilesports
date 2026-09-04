"use client";

import { useEffect } from "react";

const revealSelector = [
  "main > section", "main > article", ".section-landing > header", ".context-page > header",
  ".article-page > header", ".inside-page > header", ".section-card", ".sport-tile",
  ".brief", ".rank-grid > a", ".score-card", ".external-desk > div > a",
  ".fixture-grid > a", ".world-news > a", ".competition-facts > span",
].join(",");

const pressSelector = "a, button, [role='button'], input[type='submit']";

export default function InteractionEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("motion-visible");
      observer.unobserve(entry.target);
    }), { threshold: 0.08, rootMargin: "0px 0px -35px" });
    const register = () => document.querySelectorAll<HTMLElement>(revealSelector).forEach((node, index) => {
      if (node.dataset.motionApplied) return;
      node.dataset.motionApplied = "true";
      node.classList.add("motion-reveal");
      node.style.setProperty("--motion-delay", `${Math.min(index % 4, 3) * 55}ms`);
      observer.observe(node);
    });
    const onPointerDown = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>(pressSelector);
      if (!target) return;
      target.classList.remove("motion-pressed");
      void target.offsetWidth;
      target.classList.add("motion-pressed");
      window.setTimeout(() => target.classList.remove("motion-pressed"), 360);
    };
    register();
    const mutations = new MutationObserver(register);
    mutations.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    const safetyTimer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>(".motion-reveal").forEach((node) => node.classList.add("motion-visible"));
    }, 1200);
    return () => { window.clearTimeout(safetyTimer); observer.disconnect(); mutations.disconnect(); document.removeEventListener("pointerdown", onPointerDown); };
  }, []);
  return null;
}
