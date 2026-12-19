"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, Suspense, type RefObject } from "react";
import { useTheme } from "next-themes";
import { BufferAttribute, CanvasTexture, Color, DoubleSide, Group, Mesh, RepeatWrapping, SRGBColorSpace } from "three";
import { shades, type Look } from "@/lib/studio";
import { brandName, products } from "@/lib/data";

export type AvatarActions = { reset: () => void; save: () => void; turn: (amount:number) => void };
type Motion = { angle:number; speed:number; x:number; time:number; pointer:number; redraw:()=>void };
type Props = { look: Look; controlsRef: RefObject<AvatarActions | null>; ready: (ok:boolean) => void };

function token(name:string) {
  return getComputedStyle(document.documentElement).getPropertyValue("--" + name).trim();
}

function textile(color: number, pattern: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = token("dye-" + shades[color]);
  ctx.fillRect(0,0,256,256);
  ctx.strokeStyle = token("thread");
  ctx.lineWidth = 2;
  ctx.fillStyle = token("thread");
  for(let j=0;j<4;j++) for(let i=0;i<4;i++){
    ctx.save();
    ctx.translate(32+i*64,32+j*64);
    if (pattern === 1) {
      ctx.rotate(Math.PI/4);
      ctx.strokeRect(-12,-12,24,24);
      ctx.fillRect(-5,-5,10,10);
      for(let k=0;k<4;k++){
        ctx.rotate(Math.PI/2);
        ctx.fillRect(-3,15,6,5);
      }
    }
    if (pattern === 2) {
      ctx.setLineDash([5,4]);
      for(const y of [-16,0,16]) {
        ctx.beginPath(); ctx.moveTo(-32,y+7); ctx.lineTo(0,y-7); ctx.lineTo(32,y+7); ctx.stroke();
      }
    }
    ctx.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

function Model({ look, controlsRef, ready, motionRef }: Props & { motionRef: RefObject<Motion> }) {
  const {scene} = useGLTF("/atelier.glb", false, false);
  const { gl, invalidate, scene: world, camera } = useThree();
  const { resolvedTheme } = useTheme();
  const group = useRef<Group>(null);
  const map = useMemo(()=>textile(look.color,look.pattern),[look.color,look.pattern]);
  useEffect(()=>()=>map.dispose(),[map]);
  const meshes = useMemo(() => {
    const parts: Mesh[] = [];
    scene.traverse(obj => { if(obj instanceof Mesh) parts.push(obj); });
    return parts;
  },[scene]);
  const skin = useMemo(() => {
    // glTF supplies shape morphs. Add a relative vertex colour morph for pigmentation.
    const g = meshes.find(m=>m.name==="Skin")!.geometry.clone();
    const light = new Color(token("skin-light")), dark = new Color(token("skin-deep"));
    const count = g.attributes.position.count;
    const rgb = new BufferAttribute(new Float32Array(count*3),3);
    const delta = rgb.clone(), zero = rgb.clone();
    for(let i=0;i<count;i++) {
      rgb.setXYZ(i,light.r,light.g,light.b);
      delta.setXYZ(i,dark.r-light.r,dark.g-light.g,dark.b-light.b);
    }
    g.setAttribute("color",rgb);
    g.morphAttributes.position!.push(zero);
    g.morphAttributes.color = [zero,zero,delta];
    return g;
  },[meshes]);
  useEffect(()=>()=>skin.dispose(),[skin]);

  useEffect(()=>{
    const state = motionRef.current;
    state.redraw = invalidate;
    controlsRef.current = {
      reset() {
        state.angle = -.17; state.speed = 0;
        invalidate();
      },
      turn(amount) {
        state.angle += amount;
        state.speed = 0;
        invalidate();
      },
      save() {
        const out = document.createElement("canvas");
        out.width = gl.domElement.width;
        out.height = gl.domElement.height;
        const ctx = out.getContext("2d")!;
        const gradient = ctx.createRadialGradient(out.width/2,out.height/2,0,out.width/2,out.height/2,out.height*.78);
        gradient.addColorStop(0,token("stage-light"));
        gradient.addColorStop(1,token("stage-deep"));
        ctx.fillStyle = gradient;
        ctx.fillRect(0,0,out.width,out.height);
        gl.render(world,camera);
        ctx.drawImage(gl.domElement,0,0);
        ctx.fillStyle = token("text");
        ctx.font = "500 "+Math.round(out.height*.027)+"px serif";
        ctx.fillText(brandName.toUpperCase(),out.width*.05,out.height*.075);
        out.toBlob(blob => {
          if (!blob) return;
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = brandName+"-"+products[look.garment].image+".png";
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),15_000);
        });
      },
    };
    ready(true);
    invalidate();
    return () => { controlsRef.current = null; state.redraw = ()=>{}; };
  },[controlsRef,gl,world,camera,motionRef,invalidate,look,ready,resolvedTheme]);

  useFrame((_,dt)=>{
    const state = motionRef.current;
    if (state.pointer === -1 && Math.abs(state.speed)>.01) {
      state.angle += state.speed*Math.min(dt,.04);
      state.speed *= Math.exp(-6*Math.min(dt,.04));
      invalidate();
    }
    if (group.current) group.current.rotation.y = state.angle;
  });
  const dress = ["Saree","Panjabi","Kurti"][look.garment%3];
  const custom: Record<string,string> = {
    Hair:"hair",Shoes:"hair",Lip:"lip",Ruby:"lip",Clutch:"bag",Trousers:"trousers",
  };
  return (
    <group ref={group} position={[0,-90,0]}>
      {meshes.map(({name,geometry})=>{
        const part = name.replace(/Trim$/,"");
        if (["Saree","Kurti","Panjabi"].includes(part) && part!==dress) return null;
        if (["Clutch","Jhumka","Bangles"].includes(part) && !look.accessories.some(a=>a===part)) return null;
        if (name==="Trousers" && dress==="Saree") return null;
        const fabric = name===dress;
        const body = name==="Skin";
        const metal = !fabric && !body && !custom[name];
        const weights = [(look.height-168)/24,look.build/100];
        if(body) weights.push(1-(1-look.skin/100)**2);
        return (
          <mesh key={name} geometry={body?skin:geometry} morphTargetInfluences={weights} frustumCulled={false}>
            <meshStandardMaterial vertexColors={body} side={DoubleSide} roughness={metal?.28:.65}
              metalness={metal?.56:0} map={fabric?map:null}
              color={body||fabric ? token("neutral") : token(custom[name] || "jewel")} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Avatar(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const motionRef = useRef<Motion>({angle:-.17,speed:0,x:0,time:0,pointer:-1,redraw:()=>{}});
  const [active,setActive] = useState(true);
  useEffect(()=>{
    const observer = new IntersectionObserver(([entry])=>setActive(entry.isIntersecting));
    observer.observe(host.current!);
    return ()=>observer.disconnect();
  },[]);
  return (
    <div ref={host} className="mannequin" role="group" tabIndex={0} aria-label="3D avatar. Drag or use left and right arrows to rotate."
      onKeyDown={e=>{
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
          e.preventDefault();
          props.controlsRef.current?.turn(e.key==="ArrowLeft"?-.38:.38);
        }
      }}
      onPointerDown={e=>{
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(motionRef.current,{pointer:e.pointerId,x:e.clientX,time:e.timeStamp,speed:0});
      }}
      onPointerMove={e=>{
        const m = motionRef.current;
        if(m.pointer!==e.pointerId) return;
        const delta = (e.clientX-m.x)*.014;
        m.angle += delta;
        m.speed = Math.max(-6,Math.min(6,delta*1000/Math.max(8,e.timeStamp-m.time)));
        m.time=e.timeStamp; m.x=e.clientX;
        m.redraw();
      }}
      onLostPointerCapture={e=>{
        const m=motionRef.current;
        m.pointer=-1;
        if(e.timeStamp-m.time>100 || matchMedia("(prefers-reduced-motion: reduce)").matches) m.speed=0;
        m.redraw();
      }}>
      <Canvas frameloop={active?"demand":"never"} dpr={[1,1.5]} camera={{ position:[0,0,420],fov:27 }}
        gl={{alpha:true,antialias:true}} fallback={<p>WebGL is unavailable. Try My Photo.</p>}>
        <hemisphereLight intensity={1.45}/>
        <directionalLight intensity={2.1} position={[-140,210,220]}/>
        <directionalLight intensity={1.7} position={[110,150,-180]}/>
        <Suspense fallback={null}><Model {...props} motionRef={motionRef}/></Suspense>
      </Canvas>
    </div>
  );
}
