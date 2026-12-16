"use client";

import { useEffect } from "react";

/**
 * Añade la clase `in` a cada `.reveal` cuando entra en el viewport
 * (umbral 0.12) y deja de observarlo. Equivale a `useReveal` de home.jsx.
 */
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
