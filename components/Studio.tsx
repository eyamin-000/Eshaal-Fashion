"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, Download, RotateCcw, UserRound, Gem, Handbag, CircleDot } from "lucide-react";
import { products, price } from "@/lib/data";
import { extras, initialLook, patterns, shades, type Accessory, type Look } from "@/lib/studio";
import type { AvatarActions } from "./Avatar";
import PhotoFitting from "./PhotoFitting";

const Avatar = dynamic(()=>import("./Avatar"),{ssr:false});
const icons = [Gem,CircleDot,Handbag];

class StageBoundary extends Component<{children:ReactNode; alternative:()=>void}, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render(){
    if(!this.state.failed) return this.props.children;
    return <div className="stage unavailable">
      <div><p>The 3D preview could not load on this device.</p>
      <button onClick={this.props.alternative}>Use My Photo</button></div>
    </div>;
  }
}

function Sliders({look,update}:{look:Look;update:(p:Partial<Look>)=>void}) {
  return (
    <fieldset className="measures">
      <legend>Avatar settings</legend>
      {([["height","Height"],["build","Body type"],["skin","Skin tone"]] as const).map(([key,label])=>(
        <label key={key}>
          <span>{label}</span>
          <input type="range" min={key==="height"?148:0} max={key==="height"?188:100}
            value={look[key]} aria-label={label} className={key}
            onChange={e=>update({[key]:Number(e.target.value)})}/>
          <output>{look[key]}{key==="height"?" cm":"%"}</output>
        </label>
      ))}
    </fieldset>
  );
}

export default function Studio({selected,live}:{selected:number;live:boolean}) {
  const [photo,setPhoto]=useState(false);
  const [look,setLook]=useState<Look>({...initialLook,garment:selected,color:selected});
  const [ready,setReady]=useState(false);
  const [drag,setDrag]=useState("");
  const tools=useRef<AvatarActions|null>(null);
  const current=products[look.garment];
  const update=(p:Partial<Look>)=>setLook(old=>({...old,...p}));
  function apply(id:string,drop=false){
    const index=products.findIndex(p=>p.image===id);
    if(index!==-1) update({garment:index,color:index});
    else if(extras.some(a=>a===id)) {
      const piece=id as Accessory;
      const on=look.accessories.includes(piece);
      if(!on || !drop) update({accessories:on?look.accessories.filter(a=>a!==piece):[...look.accessories,piece]});
    }
  }
  function choice(id:string, label:string, selected:boolean, content:ReactNode){
    return (
      <button key={id} draggable={!photo} title={label} aria-label={label} aria-pressed={selected}
        onClick={()=>apply(id)}
        onDragStart={e=>{e.dataTransfer.setData("text/plain",id);e.dataTransfer.effectAllowed="copy";setDrag(id)}}
        onDragEnd={()=>setDrag("")}>{content}</button>
    );
  }
  const wardrobe=(
    <fieldset className="wardrobe">
      <legend>Choose a garment</legend>
      <div className="garments">
        {products.map((p,i)=>choice(p.image,p.name,i===look.garment,
          <Image src={"/images/"+p.image+".webp"} alt="" fill draggable={false} sizes="110px"/>))}
      </div>
      <div className="piece" aria-live="polite"><span>{current.name}</span><span>{price(current.price)}</span></div>
    </fieldset>
  );
  return (
    <main className="studio">
      <div className="studio-title">
        <h1>Try-on <em>Studio</em></h1>
        <div className="mode-switch" role="group" aria-label="Fitting mode">
          <button aria-pressed={!photo} onClick={()=>setPhoto(false)}><UserRound size={18}/>Avatar</button>
          <button aria-pressed={photo} onClick={()=>{setReady(false);setPhoto(true)}}><Camera size={18}/>My Photo</button>
        </div>
      </div>
      {photo ? <PhotoFitting wardrobe={wardrobe} item={current} live={live} back={()=>setPhoto(false)}/> :
        <div className="fitting">
          <StageBoundary alternative={()=>setPhoto(true)}>
          <div className={"stage"+(drag?" dropping":"")} onDragOver={e=>{if(drag)e.preventDefault()}}
            onDrop={e=>{e.preventDefault();if(drag)apply(drag,true);setDrag("")}}>
            <div className="arch" aria-hidden="true"/>
            <div className="plinth" aria-hidden="true"/>
            <span className="stage-label eyebrow">Look 0{look.garment+1}</span>
            {!ready && <p role="status" className="preparing">Preparing your avatar…</p>}
            <Avatar look={look} controlsRef={tools} ready={setReady}/>
            <div className="turn">
              <button aria-label="Rotate left" onClick={()=>tools.current?.turn(-.46)}><ArrowLeft size={18}/></button>
              <span>{drag?"Drop to wear":"Drag to rotate"}</span>
              <button aria-label="Rotate right" onClick={()=>tools.current?.turn(.46)}><ArrowRight size={18}/></button>
            </div>
          </div>
          </StageBoundary>
          <div className="options">
            {wardrobe}
            <div className="options-row">
              <fieldset>
                <legend>Fabric colour</legend>
                <div className="swatches">{shades.map((shade,i)=>(
                  <button key={shade} title={shade} aria-label={shade} aria-pressed={look.color===i}
                    onClick={()=>update({color:i})}>
                    <span style={{background:"var(--dye-"+shade+")"}}/>
                  </button>
                ))}</div>
              </fieldset>
              <label className="pattern">Pattern
                <select value={look.pattern} onChange={e=>update({pattern:Number(e.target.value)})}>
                  {patterns.map((pattern,i)=><option value={i} key={pattern}>{pattern}</option>)}
                </select>
              </label>
            </div>
            <fieldset className="mix">
              <legend>Mix &amp; match</legend>
              <p className="hint">Drag pieces onto the avatar or tap to wear.</p>
              <div>{extras.map((name,i)=>{
                const Icon=icons[i];
                return choice(name,name,look.accessories.includes(name),
                  <><Icon size={17}/>{name}{look.accessories.includes(name)&&<Check size={15}/>}</>);
              })}</div>
            </fieldset>
            <Sliders look={look} update={update}/>
            <div className="flex gap-3">
              <button className="action grow" disabled={!ready} onClick={()=>tools.current?.save()}><Download size={18}/>Save look</button>
              <button className="circle" aria-label="Reset look" title="Reset look" onClick={()=>{setLook({...initialLook,garment:selected,color:selected});tools.current?.reset()}}><RotateCcw size={19}/></button>
            </div>
          </div>
        </div>}
    </main>
  );
}
