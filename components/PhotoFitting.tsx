"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Camera, Trash2, UserRound, ArrowRight, Download } from "lucide-react";
import { brandName, type Product } from "@/lib/data";
import { maxPhotoBytes } from "@/lib/studio";

async function compress(file:File) {
  if(!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>10*1024*1024)
    throw Error("Choose a JPEG, PNG or WebP file up to 10 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d")!;
    context.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--neutral");
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",.84));
    if(!blob||blob.size>maxPhotoBytes) throw Error("Choose a smaller image.");
    return blob;
  } finally { bitmap.close(); }
}

type Upload = {blob:Blob;url:string};
type Results = {images:string[];id:string};
type Props = {wardrobe:ReactNode;item:Product;live:boolean;back:()=>void};

export default function PhotoFitting({wardrobe,item,live,back}:Props) {
  const [photo,setPhoto]=useState<Upload>();
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [result,setResult]=useState<Results>();
  const [index,setIndex]=useState(0);
  const request=useRef<AbortController|null>(null);
  const generation=useRef(0);
  const images=result?.id===item.image ? result.images : undefined;
  const shown=images?.[index] ?? photo?.url;
  useEffect(()=>()=>{if(photo) URL.revokeObjectURL(photo.url)},[photo]);
  useEffect(()=>()=>{request.current?.abort();generation.current++},[]);
  const preview = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(images && matchMedia("(max-width:899px)").matches) preview.current?.scrollIntoView({block:"center"});
  },[images]);

  function clear(){
    generation.current++;
    request.current?.abort();
    setPhoto(undefined); setResult(undefined); setIndex(0);
    setConsent(false); setError(""); setBusy(false);
  }
  async function upload(file:File){
    clear();
    const id=generation.current;
    try{
      const blob=await compress(file);
      if(id===generation.current) setPhoto({blob,url:URL.createObjectURL(blob)});
    }catch(e){
      if(id===generation.current) setError(e instanceof Error?e.message:"Could not open this photo.");
    }
  }
  async function generate(){
    if(!photo||!consent||busy)return;
    const controller=new AbortController();
    request.current=controller;
    setError("");setBusy(true);setResult(undefined);setIndex(0);
    const form=new FormData();
    form.set("photo",photo.blob,"photo.jpg");
    form.set("consent","yes");form.set("mode",live?"live":"mock");form.set("garment",item.image);
    try{
      const res=await fetch("/api/tryon",{method:"POST",body:form,signal:controller.signal,cache:"no-store"});
      const data=await res.json();
      if (!res.ok||!data.images?.length) throw Error(data.error||"Unable to create a fitting.");
      if (!controller.signal.aborted) setResult({images:data.images,id:item.image});
    } catch(e){
      if(!controller.signal.aborted) setError(e instanceof Error?e.message:"Please try again.");
    } finally { if(!controller.signal.aborted)setBusy(false); }
  }
  return (
    <div className="fitting">
      <div className="stage photo-stage" ref={preview}>
        {shown ? <Image src={shown} alt={images?(live?"Your generated fitting":"Sample outfit "+(index+1)):"Your uploaded photo"}
          fill unoptimized className="preview"/> : <div className="photo-empty"><Camera size={44}/><h2>Your photo</h2>
            <p>Use a well-lit, front-facing photo with your full outfit visible.</p></div>}
        {busy && <div className="working" role="status"><span/>{live?"Fitting your garment…":"Preparing sample looks…"}</div>}
        {images && <div className="results">
          <span>{live?"Your fitting":"Sample looks"}</span>
          {images.length>1 && images.map((_,i)=><button key={i} aria-label={"Sample "+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}>{i+1}</button>)}
          <a href={shown} download={brandName+"-"+item.image+(live?".jpg":".webp")} aria-label="Download result"><Download size={19}/></a>
        </div>}
      </div>
      <div className="options">
        <fieldset disabled={busy}>{wardrobe}</fieldset>
        <div className="photo-actions">
          <label className="file-button">
            <Camera size={18}/>{photo?"Change photo":"Upload photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{
              const file=e.target.files?.[0];e.target.value="";if(file) upload(file);
            }}/>
          </label>
          {photo && <button className="delete" onClick={clear}><Trash2 size={18}/> Delete</button>}
        </div>
        <p className="hint">JPEG, PNG or WebP up to 10 MB. Compressed on your device.</p>
        <div className="privacy">
          <strong>Photos are not stored by {brandName}.</strong>
          <p>{live?"Live fitting sends your compressed photo to fal.ai for processing. Deleting clears your local photo and results. It cannot recall a request already sent.":"Demo mode sends your compressed photo to our server for validation only. You’ll see three pre-made samples of the selected garment. Your likeness won’t appear in them."}</p>
          <label><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>
            I have permission to use this photo and consent to {live?"processing by fal.ai.":"the demo upload."}</label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="action" disabled={!photo||!consent||busy} onClick={generate}>
          {busy?"Please wait…":live?"Try on garment":"Show sample looks"}<ArrowRight size={18}/></button>
        <button className="alternative" onClick={back}><UserRound size={17}/> Use avatar instead</button>
      </div>
    </div>
  );
}
