"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play, Plus } from "lucide-react";
import { brandName, products, slides, type Product } from "@/lib/data";
import Thread from "./Thread";
import { Arrows } from "./Controls";
import { ProductDialog } from "./Collection";
import { Motif } from "./Brand";
import { useCampaign } from "./useCampaign";

const Silk = dynamic(() => import("./Silk"), { ssr: false });

function canRender() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if ((device.deviceMemory ?? 8) < 4 || navigator.hardwareConcurrency < 4 || device.connection?.saveData ||
    matchMedia("(pointer: coarse) and (max-height: 600px)").matches) return false;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

export default function Hero() {
  const {
    hero, current, next, error, visible, reduced, paused, setPaused, move, begin, loaded,
    failed, progress, direction, gestures,
  } = useCampaign();
  const [render,setRender] = useState(false);
  const [item,setItem] = useState<Product>();
  const pointer = useRef({ x: .5, y: .5, strength: 0, scroll:0 });
  const slide = slides[current];
  const product = products.find(p=>p.image===slide.product)!;
  const frames = next === null ? [current] : [current,next];
  const playing = visible && !paused && !reduced && !item && next===null;

  useEffect(() => {
    const query = matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)");
    const update = () => setRender(query.matches && canRender());
    const timer = setTimeout(update, 900);
    query.addEventListener("change", update);
    return () => {
      clearTimeout(timer);
      query.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <section id="home" className="hero" ref={hero} aria-label={`${brandName} campaign`}
        aria-roledescription="carousel" data-look={slide.image}
        data-changing={next!==null} data-playing={playing} data-visible={visible}
        onFocus={e=>{ if(e.target.matches(":focus-visible")) setPaused(true); }}
        onKeyDown={e=>{
          if (e.key==="ArrowRight" || e.key==="ArrowLeft") {
            e.preventDefault();
            move(e.key==="ArrowRight" ? 1 : -1);
          }
        }} {...gestures}>
        <Thread pointer={pointer} />
        <div className="hero-art" aria-hidden="true">
          <div className="courtyard">
            <Image src="/images/courtyard.webp" fill alt="" sizes="(max-width: 767px) 100vw, 76vw" loading="eager" fetchPriority="high"/>
          </div>
          <div className="window-light" />
          <div className="embroidery"/>
        </div>
        <div className="campaign-stage">
          {frames.map((index,i)=>(
            <div key={index} className={"exposure "+(i===0?"outgoing":"incoming")} aria-hidden={i!==0}>
              <div className={"portrait "+slides[index].image}>
                <Image src={`/images/${slides[index].image}.webp`} alt={slides[index].alt}
                  fill sizes="(max-width: 767px) 100vw, 70vw" quality={85} draggable={false}
                  loading="eager" fetchPriority={i===0 ? "high":"auto"}
                  onLoad={()=>loaded(index)} onError={()=>failed(index)} />
              </div>
            </div>
          ))}
          {next!==null && <div className="selvedge" aria-hidden="true"/>}
        </div>
        <div className="hero-shade" />
        <div className="couture-silk" aria-hidden="true">
          <Image className="silk-still" src="/images/silk.webp" fill sizes="100vw" alt=""/>
          {render && <Silk pointer={pointer} visible={visible && !item} progress={progress} direction={direction}/>}
        </div>
        <div className="hero-copy">
          <p className="eyebrow"><Motif />Bangladeshi Couture</p>
          <h1 aria-live={paused?"polite":"off"} aria-atomic="true" aria-label={slide.title+" "+slide.emphasis}>
            {(["title","emphasis"] as const).map(key=>(
              <span className="line" aria-hidden="true" key={key}>
                {frames.map((index,i)=><span key={index} className={i===0?"outgoing":"incoming"}>{slides[index][key]}</span>)}
              </span>
            ))}
          </h1>
          <p className="intro">Timeless Panjabi, Saree &amp; Kurti, crafted with care in the heart of Bangladesh.</p>
          <div className="hero-links">
            <a className="action magnetic" href="#collection">Explore Collection <ArrowUpRight size={20} /></a>
            <a href={"/studio?garment="+product.image} className="studio-link">Try this look <ArrowUpRight size={16}/></a>
          </div>
        </div>
        <button className="shop-look" aria-label={"Quick view "+product.name} aria-haspopup="dialog"
          onClick={()=>{setPaused(true); setItem(product)}}>
          <span className="look-dot"><Plus size={20}/></span>
          <span className="look-name">{product.name}</span>
        </button>
        <div className="hero-controls">
          <Arrows name="campaign" move={move}/>
          <span className="index" aria-hidden="true">0{current+1}
            <span className="track">
              <span key={current} onAnimationEnd={e=>{
                if (playing && e.animationName==="look-duration") begin(1);
              }}/>
            </span>
            <span className="text-muted">0{slides.length}</span>
          </span>
          {!reduced && <button className="playback" aria-label={paused?"Play slideshow":"Pause slideshow"}
            onClick={()=>setPaused(!paused)}>
            {paused?<Play size={15}/>:<Pause size={15}/>}
          </button>}
        </div>
        <a href="#collection" className="scroll-label">Scroll to explore <ArrowDown size={16} /></a>
        {error && <span className="look-error" role="status">This look couldn’t load. Try again.</span>}
      </section>
      {item && <ProductDialog item={item} close={()=>setItem(undefined)}/>}
    </>
  );
}
