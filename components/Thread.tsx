"use client";

import { useEffect, useRef, type RefObject } from "react";
import { MoveHorizontal } from "lucide-react";

type Aim = RefObject<{x:number; y:number; strength:number; scroll:number}>;

export default function Thread({ pointer: pointerRef }: {pointer:Aim}) {
  const path = useRef<SVGPathElement>(null);
  const handle = useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const line = path.current!;
    const cursor = handle.current!;
    const hero = line.closest("section")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const points: {x:number;y:number;time:number}[] = [];
    let frame = 0;
    const ease = {x:0,y:0};
    function trace(){
      const now = performance.now();
      while(points.length && points[0].time < now-245) points.shift();
      if (!points.length || reduced.matches) {
        line.removeAttribute("d");
        frame=0;
        return;
      }
      let d = "M"+points[0].x+" "+points[0].y;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        d+=` Q ${a.x} ${a.y} ${(a.x+b.x)/2} ${(a.y+b.y)/2}`;
      }
      const last = points[points.length-1];
      line.setAttribute("d",d+" L"+last.x+" "+last.y);
      line.style.opacity=String(.75*(1-(now-last.time)/245));
      ease.x+=(last.x-ease.x)*.29;
      ease.y+=(last.y-ease.y)*.29;
      cursor.style.translate=ease.x+"px "+ease.y+"px";
      frame=requestAnimationFrame(trace);
    }
    function aim(x:number,y:number,mouse=false){
      if (reduced.matches) return;
      const rect=hero.getBoundingClientRect();
      x-=rect.left; y-=rect.top;
      pointerRef.current.x=x/rect.width;
      pointerRef.current.y=1-y/rect.height;
      pointerRef.current.strength=1;
      hero.style.setProperty("--pan",String(pointerRef.current.x-.5));
      hero.style.setProperty("--tilt",String(pointerRef.current.y-.5));
      const overPhoto = mouse && x>rect.width*.5 && y>rect.height*.13 && y<rect.height*.84;
      hero.toggleAttribute("data-drag-cursor",overPhoto);
      if(!frame){
        ease.x=x; ease.y=y;
        frame=requestAnimationFrame(trace);
      }
      points.push({x,y,time:performance.now()});
      if(points.length>40) points.shift();
    }
    function move(e:PointerEvent) {
      if (e.pointerType==="touch") return;
      const interactive = (e.target as Element).closest("a,button");
      aim(e.clientX,e.clientY,!interactive);
    }
    function touch(e:TouchEvent) {
      if(e.touches.length===1) aim(e.touches[0].clientX,e.touches[0].clientY);
    }
    function release(){
      pointerRef.current.strength=0;
      hero.removeAttribute("data-drag-cursor");
      hero.style.setProperty("--pan","0");
      hero.style.setProperty("--tilt","0");
    }
    function reveal(){
      const rect=hero.getBoundingClientRect();
      const value = reduced.matches ? 0 : Math.min(1,Math.max(0,-rect.top/rect.height));
      if(value===pointerRef.current.scroll) return;
      pointerRef.current.scroll=value;
      hero.style.setProperty("--departure",String(value));
    }
    reveal();
    const events=new AbortController();
    const opts={passive:true,signal:events.signal};
    hero.addEventListener("pointermove",move,opts);
    hero.addEventListener("pointerleave",release,opts);
    hero.addEventListener("touchstart",touch,opts);
    hero.addEventListener("touchmove",touch,opts);
    hero.addEventListener("touchend",release,opts);
    hero.addEventListener("touchcancel",release,opts);
    window.addEventListener("scroll",reveal,opts);
    reduced.addEventListener("change",reveal,opts);
    return ()=>{events.abort();cancelAnimationFrame(frame);};
  },[pointerRef]);
  return (
    <>
      <svg className="thread" aria-hidden="true"><path ref={path} stroke="var(--accent)" strokeWidth="1.1" fill="none" strokeLinecap="round"/></svg>
      <span className="drag-handle" ref={handle} aria-hidden="true"><MoveHorizontal size={25}/></span>
    </>
  );
}
