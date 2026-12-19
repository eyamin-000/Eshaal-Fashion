"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useTheme } from "next-themes";
import { useMemo, useRef, type RefObject } from "react";
import type { MotionValue } from "framer-motion";
import { Color, MathUtils, ShaderMaterial, Vector2, DoubleSide } from "three";

type Props = {
  pointer: RefObject<{ x:number; y:number; strength:number; scroll:number }>;
  direction: RefObject<number>;
  progress: MotionValue<number>;
};

// The two long edges of the stole follow separate curves. Its pleats travel
// along the bias, with an extra gust at the moving edge of a campaign change.
const vertex = `
uniform vec2 focus;
uniform float elapsed, pressure, aspect, scroll, turn, direction;
varying vec3 normalSilk;
varying vec2 thread;
varying float depth;

vec3 drape(vec2 st) {
  float x = st.x, v = st.y, t = elapsed*.44;
  float wind = sin(t+x*5.)*.039 + sin(.69*t-8.*x)*.034;
  float lift = smoothstep(.48,1.12,x);
  float spine = .035 + .068*cos(8.*x+.6*t) + .27*lift + wind;
  float twist = sin(7.*x-t+v*2.5);
  float spread = .22+.17*lift+.055*twist;
  float phase = (v + .18*cos(x*5.-t*.62) + .12*sin(t+x*3.))*14.;
  float pleat = .034*sin(phase)+.013*cos(1.9*phase+.6*t+x*2.);
  float y = spine + (v-.5)*spread + pleat*.54;
  float radius = length((vec2(x,y)-focus)*vec2(aspect,1.));
  float ripple = sin(radius*30.+elapsed*4.)*pressure*exp(-radius*3.4);
  float seam = .73 + direction*(.5-turn)*.92;
  float billow = sin(turn*3.14159)*exp(-6.*pow(abs(x-seam),2.));
  y += (.19+.16*v)*billow + .45*scroll + ripple*.039;
  float z = .095*twist + pleat + ripple*.031 + .11*billow;
  return vec3(x+.017*twist+.03*pleat, y, z);
}
void main(){
  vec2 p = vec2(uv.x*1.18-.09,uv.y);
  vec2 h = vec2(.001,0.);
  vec3 pos = drape(p);
  vec3 du = drape(p+h.xy)-drape(p-h.xy);
  vec3 dv = drape(p+h.yx)-drape(p-h.yx);
  du.x *= aspect;
  dv.x *= aspect;
  normalSilk = normalize(cross(du,dv));
  thread = p;
  depth = pos.z;
  gl_Position = vec4(pos.xy*2.-1.,-pos.z,1.);
}`;

const fragment = `
uniform vec3 dye, lightColor, rim;
uniform float night, elapsed, scroll;
varying vec3 normalSilk;
varying vec2 thread;
varying float depth;
void main(){
  vec3 n = normalize(normalSilk);
  vec3 sun = normalize(vec3(-.38,.76,.85));
  float diffuse = abs(dot(n,sun));
  float sheen = pow(abs(dot(n,normalize(sun+vec3(0.,0.,1.)))),10.);
  float grazing = pow(1.-abs(n.z),2.);
  float filament = thread.y*170.;
  float weave = cos(filament*6.28318)*(1.-smoothstep(.2,.68,fwidth(filament)));
  float selvedge = min(thread.y,1.-thread.y);
  float gold = 1.-smoothstep(.004,.012,selvedge);
  gold += .6*(1.-smoothstep(.002,.008,abs(selvedge-.032)));
  float spec = .38*sheen + .32*grazing + .045*weave;
  float lit = .15+.39*diffuse+spec+depth*.65;
  vec3 color = mix(dye,lightColor,clamp(lit,0.,1.));
  color = mix(color,rim,clamp(gold,0.,1.));
  float alpha = (.21+spec+.34*gold+.12*diffuse)*mix(.91,.66,night);
  alpha *= smoothstep(.08,.62,thread.x)*(.5+.5*smoothstep(.52,1.,thread.x));
  alpha *= 1.-smoothstep(.48,1.,scroll)*.5;
  gl_FragColor = vec4(color,alpha);
  #include <colorspace_fragment>
}`;

function Fabric({ pointer, direction, progress, night }: Props & { night:boolean }) {
  const palettes = useMemo(() => {
    const style = getComputedStyle(document.documentElement);
    const read = (mode: string, name: string) => new Color(style.getPropertyValue("--"+mode+"-"+name).trim());
    return ["day", "night"].map(mode => ({
      dye: read(mode,"silk"), lightColor:read(mode,"light"), rim:read(mode,"rim"),
    }));
  }, []);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(()=>({
    focus:{value:new Vector2(.5,.5)},elapsed:{value:0},pressure:{value:0},aspect:{value:1},
    night:{value:0},scroll:{value:0},turn:{value:0},direction:{value:1},
    dye:{value:new Color()},lightColor:{value:new Color()},rim:{value:new Color()},
  }),[]);

  useFrame(({size},delta)=>{
    if(!material.current) return;
    const u = material.current.uniforms as typeof uniforms;
    const aim = pointer.current;
    const dt = Math.min(delta,.05);
    const palette = palettes[Number(night)];
    const blend = u.elapsed.value ? 1-Math.exp(-dt*14) : 1;
    for(const key of ["dye","lightColor","rim"] as const) u[key].value.lerp(palette[key],blend);
    u.night.value = MathUtils.lerp(u.night.value,Number(night),blend);
    u.aspect.value = size.width/size.height;
    u.elapsed.value += dt;
    u.pressure.value = MathUtils.damp(u.pressure.value,aim.strength,6,dt);
    u.focus.value.x = MathUtils.damp(u.focus.value.x,aim.x,8,dt);
    u.focus.value.y = MathUtils.damp(u.focus.value.y,aim.y,8,dt);
    u.scroll.value = aim.scroll;
    u.turn.value = progress.get();
    u.direction.value = direction.current;
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2,2,160,80]}/>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}
        side={DoubleSide} transparent forceSinglePass depthWrite={false}/>
    </mesh>
  );
}

export default function Silk({visible,...props}: Props & {visible:boolean}) {
  const {resolvedTheme} = useTheme();
  return (
    <div className="silk-live">
      <Canvas dpr={[1,1.5]} frameloop={visible?"always":"never"} gl={{antialias:true,alpha:true,powerPreference:"low-power"}}>
        <Fabric {...props} night={resolvedTheme==="dark"}/>
      </Canvas>
    </div>
  );
}
