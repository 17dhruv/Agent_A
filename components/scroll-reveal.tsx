"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-ready");
    let scrollFrame = 0;
    let pointerFrame = 0;
    let activeImage: HTMLElement | null = null;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const updateScrollProgress = () => {
      scrollFrame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      root.style.setProperty("--scroll-progress", `${Math.min(Math.max(progress, 0), 1)}`);
    };

    const requestScrollProgress = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateScrollProgress);
    };

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], .reveal-on-scroll"));

    targets.forEach((target, index) => {
      target.classList.add("reveal-item");
      const parentIndex = Array.from(target.parentElement?.children || []).indexOf(target);
      target.style.setProperty("--reveal-delay", target.dataset.delay || `${Math.min(Math.max(parentIndex, 0) * 70, 220)}ms`);
      target.dataset.reveal = target.dataset.reveal || "up";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );

    const updatePointerImage = () => {
      pointerFrame = 0;
      if (!activeImage) return;
      activeImage.style.setProperty("--mx", pointerX.toFixed(3));
      activeImage.style.setProperty("--my", pointerY.toFixed(3));
    };

    const onPointerMove = (event: PointerEvent) => {
      const image = (event.target as Element | null)?.closest<HTMLElement>(".image-placeholder");
      if (!image) return;
      activeImage = image;
      const rect = image.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width;
      pointerY = (event.clientY - rect.top) / rect.height;
      if (!pointerFrame) pointerFrame = window.requestAnimationFrame(updatePointerImage);
    };

    const onPointerOut = (event: PointerEvent) => {
      const image = (event.target as Element | null)?.closest<HTMLElement>(".image-placeholder");
      if (!image || image.contains(event.relatedTarget as Node | null)) return;
      image.style.removeProperty("--mx");
      image.style.removeProperty("--my");
      if (activeImage === image) activeImage = null;
    };

    targets.forEach((target) => observer.observe(target));
    updateScrollProgress();
    window.addEventListener("scroll", requestScrollProgress, { passive: true });
    window.addEventListener("resize", requestScrollProgress);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });

    return () => {
      observer.disconnect();
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      window.removeEventListener("scroll", requestScrollProgress);
      window.removeEventListener("resize", requestScrollProgress);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      root.classList.remove("reveal-ready");
      root.style.removeProperty("--scroll-progress");
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
