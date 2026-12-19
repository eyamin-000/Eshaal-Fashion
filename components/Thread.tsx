"use client";

import { useEffect, useRef, type RefObject } from "react";

type Aim = RefObject<{ x: number; y: number; strength: number }>;

export default function Thread({ pointer }: { pointer: Aim }) {
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    const line = path.current!;
    const hero = line.closest("section")!;
    const prefersStatic = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const points: {x:number; y:number; t:number}[] = [];
    function trace() {
      const now = performance.now();
      while (points.length && points[0].t < now - 360) points.shift();
      if (!points.length || prefersStatic.matches) {
        line.removeAttribute("d");
        frame = 0;
        return;
      }
      let d = "M" + points[0].x + " " + points[0].y;
      for(let i=1; i<points.length; i++) {
        const a = points[i-1], b = points[i];
        d += ` Q ${a.x} ${a.y} ${(a.x+b.x)/2} ${(a.y+b.y)/2}`;
      }
      const last = points[points.length-1];
      line.setAttribute("d", d + " L" + last.x + " " + last.y);
      line.style.opacity = String(1-(now-last.t)/360);
      frame = requestAnimationFrame(trace);
    }
    function aim(x: number, y: number) {
      if (prefersStatic.matches) return;
      const rect = hero.getBoundingClientRect();
      x -= rect.left;
      y -= rect.top;
      pointer.current = { x:x/rect.width, y:1-y/rect.height, strength:1 };
      points.push({x,y,t:performance.now()});
      if(points.length > 52) points.shift();
      if(!frame) frame = requestAnimationFrame(trace);
    }
    function move(e: PointerEvent) { if(e.pointerType !== "touch") aim(e.clientX,e.clientY); }
    function touch(e: TouchEvent) { if(e.touches.length) aim(e.touches[0].clientX,e.touches[0].clientY); }
    function release() { pointer.current.strength = 0; }
    function reveal() {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--reveal",String(prefersStatic.matches ? 0 : Math.min(1,Math.max(0,-rect.top/rect.height*2.6))));
    }
    reveal();
    const controller = new AbortController();
    const opts = { passive:true, signal:controller.signal };
    hero.addEventListener("pointermove",move,opts);
    hero.addEventListener("pointerleave",release,opts);
    hero.addEventListener("touchstart",touch,opts);
    hero.addEventListener("touchmove",touch,opts);
    hero.addEventListener("touchend",release,opts);
    hero.addEventListener("touchcancel",release,opts);
    window.addEventListener("scroll",reveal,opts);
    prefersStatic.addEventListener("change",reveal,opts);
    return () => { controller.abort(); cancelAnimationFrame(frame); };
  }, [pointer]);
  return <svg className="thread" aria-hidden="true"><path ref={path} stroke="var(--accent)" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>;
}
