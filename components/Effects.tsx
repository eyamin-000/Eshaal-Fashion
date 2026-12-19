"use client";

import { useEffect } from "react";

export default function Effects() {
  useEffect(() => {
    const indicator = document.querySelector<HTMLElement>(".progress")!;
    const update = () => {
      const page = document.documentElement;
      indicator.style.clipPath = `inset(0 ${100 - scrollY * 100 / Math.max(1, page.scrollHeight - innerHeight)}% 0 0)`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();

    let dispose: (() => void) | undefined;
    let cleanupMotion: (() => void) | undefined;
    let generation = 0;
    const query = matchMedia("(prefers-reduced-motion: no-preference)");
    async function setup() {
      const version = ++generation;
      dispose?.();
      cleanupMotion?.();
      dispose = cleanupMotion = undefined;
      if (!query.matches) return;
      const { start } = await import("@/lib/motion");
      if (version !== generation) return;
      cleanupMotion = start();
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const cursor = document.querySelector<HTMLElement>(".cursor")!;
        const buttons = Array.from(document.querySelectorAll<HTMLElement>(".magnetic"));
        function pointer(event: PointerEvent) {
          cursor.style.translate = event.clientX + "px " + event.clientY + "px";
          cursor.classList.toggle("hovering", Boolean((event.target as Element).closest("a,button")));
          cursor.style.opacity = "1";
          for (const button of buttons) {
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;
            button.style.translate = Math.abs(x) < rect.width * 0.65 && Math.abs(y) < 52
              ? `${x * 0.09}px ${y * 0.16}px` : "";
          }
        }
        const hide = () => { cursor.style.opacity = "0"; };
        document.addEventListener("pointermove", pointer);
        document.documentElement.addEventListener("pointerleave", hide);
        dispose = () => {
          document.removeEventListener("pointermove", pointer);
          document.documentElement.removeEventListener("pointerleave", hide);
          buttons.forEach(b => b.style.translate = "");
          hide();
        };
      }
    }
    setup();
    query.addEventListener("change", setup);
    return () => {
      generation++;
      dispose?.();
      cleanupMotion?.();
      dispose = cleanupMotion = undefined;
      query.removeEventListener("change", setup);
      window.removeEventListener("scroll", update);
    };
  }, []);
  return <><div className="progress" aria-hidden="true" /><div className="cursor" aria-hidden="true" /></>;
}
