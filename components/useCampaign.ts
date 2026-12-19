"use client";

import { animate, useMotionValue, useMotionValueEvent } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { slides } from "@/lib/data";

type Gesture = { id: number; x: number; y: number; width: number; distance: number };
type Change = { index: number; direction: number; loaded: boolean; held: boolean; target: number };

export function useCampaign() {
  const hero = useRef<HTMLElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const change = useRef<Change | null>(null);
  const [current, setCurrent] = useState(0);
  const [next,setNext] = useState<number | null>(null);
  const [paused,setPaused] = useState(false);
  const [reduced,setReduced] = useState(false);
  const [visible,setVisible] = useState(true);
  const [error,setError] = useState(false);
  const progress = useMotionValue(0);
  const direction = useRef(1);

  // One clock drives the two complementary masks, the type and the fabric.
  useMotionValueEvent(progress, "change", value => {
    hero.current?.style.setProperty("--turn", String(value));
  });

  // Keep the last frame intact until React has promoted the incoming portrait.
  useLayoutEffect(() => {
    if (next === null) progress.jump(0);
  }, [next,progress]);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    let inFrame = true;
    function update() {
      setReduced(query.matches);
      setVisible(inFrame && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inFrame = entry.isIntersecting && entry.intersectionRatio >= .01;
      update();
    },{ threshold: [.01] });
    observer.observe(hero.current!);
    query.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    update();
    return () => {
      observer.disconnect();
      query.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",update);
      progress.stop();
    };
  },[progress]);

  const settle = useCallback((commit:boolean) => {
    const pending = change.current;
    if(!pending) return;
    pending.held = false;
    const complete = () => {
      if (change.current !== pending) return;
      if (commit) setCurrent(pending.index);
      setNext(null);
      change.current = null;
    };
    if (!pending.loaded && commit) return;
    if (reduced || (!commit && !progress.get())) {
      complete();
      return;
    }
    const remaining = Math.abs(Number(commit)-progress.get());
    animate(progress, Number(commit), {
      duration: (commit ? 1.18 : .55) * Math.sqrt(remaining),
      ease: progress.get() ? [.2,.76,.24,1] : [.65,.02,.19,1],
      onComplete: complete,
    });
  }, [progress,reduced]);

  function begin(step:number,held=false) {
    if (change.current) return;
    const index = (current+step+slides.length)%slides.length;
    setError(false);
    direction.current = step;
    hero.current?.style.setProperty("--direction",String(step));
    change.current = { index, direction:step, held, loaded:false, target:0 };
    setNext(index);
  }

  function loaded(index:number) {
    const pending = change.current;
    if (!pending || pending.index!==index || pending.loaded) return;
    pending.loaded = true;
    if (!pending.held) settle(true);
    else if (!reduced) progress.set(pending.target);
  }

  function failed(index:number) {
    if (change.current?.index!==index) return;
    setError(true);
    setPaused(true);
    gesture.current = null;
    settle(false);
  }

  function move(step:number) {
    setPaused(true);
    begin(step);
  }
  function startDrag(e:PointerEvent<HTMLElement>) {
    if(!e.isPrimary || e.button!==0 || change.current || (e.target as Element).closest("button,a,dialog")) return;
    gesture.current = { id:e.pointerId, x:e.clientX, y:e.clientY, width:Math.min(560,e.currentTarget.clientWidth*.72), distance:0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e:PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if(!g || g.id!==e.pointerId) return;
    const dx = g.x-e.clientX;
    if(!change.current) {
      const dy = Math.abs(e.clientY-g.y);
      if(Math.max(Math.abs(dx),dy)<7) return;
      if(dy>Math.abs(dx)) { gesture.current=null; return; }
      setPaused(true);
      begin(Math.sign(dx),true);
    }
    const pending = change.current;
    if (!pending?.held) return;
    g.distance = dx*pending.direction;
    pending.target = Math.min(.98,Math.max(0,g.distance/g.width));
    if (pending.loaded && !reduced) progress.set(pending.target);
  }
  function endDrag(e:PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g || g.id!==e.pointerId) return;
    gesture.current = null;
    if (change.current?.held) settle(e.type==="pointerup" && g.distance>Math.min(90,g.width*.18));
  }

  return {
    hero, current, next, error, visible, reduced, paused, setPaused, move, begin, loaded, failed, progress, direction,
    gestures: {onPointerDown:startDrag,onPointerMove:drag,onPointerUp:endDrag,onPointerCancel:endDrag,onLostPointerCapture:endDrag},
  };
}
