"use client";

import dynamic from "next/dynamic";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { brandName, slides } from "@/lib/data";
import Thread from "./Thread";
import { Arrows } from "./Controls";
import { Motif } from "./Brand";

const portraitProps = { fill: true, sizes: "(max-width: 767px) 100vw, 68vw", quality: 85 } as const;
const Silk = dynamic(() => import("./Silk"), { ssr: false });

function canRender() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if ((device.deviceMemory ?? 8) < 4 || navigator.hardwareConcurrency < 4 || device.connection?.saveData ||
    matchMedia('(pointer: coarse) and (max-height: 600px)').matches) return false;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const target = useRef(0);
  const [changed, setChanged] = useState(false);
  const [render, setRender] = useState(false);
  const [visible, setVisible] = useState(true);
  const pointer = useRef({ x: .5, y: .5, strength: 0 });
  const slide = slides[current];

  useEffect(() => {
    const query = matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)");
    const update = () => setRender(query.matches && canRender());
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero.current!);
    const timer = setTimeout(update, 900);
    query.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      query.removeEventListener("change", update);
    };
  }, []);

  async function move(step: number) {
    const index = (target.current + step + slides.length) % slides.length;
    target.current = index;
    // Keep the current campaign visible until its replacement has decoded.
    const { props } = getImageProps({ ...portraitProps, alt: "", src: `/images/${slides[index].image}.webp` });
    const next = new window.Image();
    next.sizes = portraitProps.sizes;
    next.srcset = props.srcSet ?? "";
    next.src = props.src;
    try {
      await next.decode();
    } catch {
      if (target.current === index) target.current = current;
      return;
    }
    if (target.current === index) {
      setChanged(true);
      setCurrent(index);
    }
  }

  return (
    <section id="home" className="hero" ref={hero} aria-label={`${brandName} campaign`}>
      <Thread pointer={pointer} />
      <div className="hero-art" aria-hidden="true">
        <Image className="silk-still" loading="eager" fetchPriority="high" src="/images/silk.webp" alt="" fill sizes="100vw" />
        {render && <Silk pointer={pointer} visible={visible} />}
        <div className="embroidery" />
        <div className="aura" />
      </div>
      <div key={slide.image} className={"portrait " + slide.image}>
        <Image src={`/images/${slide.image}.webp`} alt={slide.alt} {...portraitProps} preload={!changed} loading={changed ? "eager" : undefined} />
      </div>
      <div className="hero-shade" />
      <div className="hero-copy">
        <p className="eyebrow"><Motif />Bangladeshi Couture</p>
        <h1 key={current} className={changed ? "changed" : ""} aria-live="polite" aria-atomic="true" aria-label={slide.title + " " + slide.emphasis}>
          {[slide.title, slide.emphasis].map(line => (
            <span className="line" aria-hidden="true" key={line}>
              {line.split("").map((c, i) => <span key={i} style={{animationDelay: ((changed ? 0 : 540) + i * 32) + "ms"}}>{c === " " ? "\u00a0" : c}</span>)}
            </span>
          ))}
        </h1>
        <p className="intro">Timeless Panjabi, Saree &amp; Kurti, crafted with care in the heart of Bangladesh.</p>
        <div className="hero-links">
          <a className="action magnetic" href="#collection">Explore Collection <ArrowUpRight size={20} /></a>
          <a href="/studio" className="studio-link">Try-on Studio <ArrowUpRight size={16}/></a>
        </div>
      </div>
      <div className="hero-controls">
        <Arrows name="campaign" move={move} />
        <span className="index" aria-hidden="true">0{current + 1}
          <span className="track"><span style={{ transform: `translateX(${current * 100}%)` }} /></span>
          <span className="text-muted">0{slides.length}</span>
        </span>
      </div>
      <a href="#collection" className="scroll-label">Scroll to explore <ArrowDown size={16} /></a>
    </section>
  );
}
