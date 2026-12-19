"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useTheme } from "next-themes";
import { useMemo, type RefObject } from "react";
import { Color, Vector2, MathUtils } from "three";

type Pointer = RefObject<{ x: number; y: number; strength: number }>;

const vertex = `
uniform float elapsed, pressure, aspect;
uniform vec2 focus;
varying vec3 point;
varying vec2 weave;
void main(){
  vec2 p = uv;
  float t = elapsed * .35;
  float r = length((p-focus)*vec2(aspect,1.));
  // Constant phase moves inward as time increases.
  float ripple = .021*pressure*sin(r*45.+elapsed*5.)*exp(-r*4.);
  float v = p.y-.2*sin(p.x*4.+t)-.19*p.x+.035*sin(p.x*8.-t);
  float folds = .082*sin(v*14.+t) + .027*cos(v*31.+p.x*4.-t)
              + .009*sin(v*55.+2.*cos(p.x*7.+t));
  float height = folds + ripple;
  weave = vec2(p.x,v+height*.2);
  point = vec3((p.x-.5)*aspect,p.y-.5,height);
  gl_Position = vec4(position.xy*1.08+vec2(height*.07,height*.23),height,1.);
}`;

const fragment = `
uniform vec3 base, dye, lightColor, rim;
uniform float night;
varying vec3 point;
varying vec2 weave;
void main(){
  vec3 normal = normalize(cross(dFdx(point),dFdy(point)));
  vec3 key = normalize(mix(vec3(.32,.63,1.),vec3(-.65,.38,1.),night));
  float diffuse = max(0.,dot(normal,key));
  float sheen = pow(max(0.,dot(normal,normalize(key+vec3(0.,0.,1.)))),13.);
  float thread = .012*cos(weave.y*1900.);
  float edge = pow(1.-abs(normal.z),3.);
  vec3 fabric = mix(dye,lightColor,diffuse*.56+sheen*.35+thread)+rim*edge*.14;
  float opacity = mix(.74,.24,night)*(.25+.6*diffuse+.15*sheen);
  gl_FragColor=vec4(mix(base,fabric,opacity),1.);
  #include <colorspace_fragment>
}`;

function Fabric({ pointer, night }: { pointer: Pointer; night: boolean }) {
  const palettes = useMemo(() => {
    const style = getComputedStyle(document.documentElement);
    const read = (mode: string, name: string) => new Color(style.getPropertyValue("--"+mode+"-"+name).trim());
    return ["day", "night"].map(mode => ({
      base: read(mode, "bg"), dye: read(mode, "silk"), lightColor: read(mode, "light"), rim: read(mode, "rim"),
    }));
  }, []);
  const uniforms = useMemo(() => ({
    focus: { value: new Vector2(.5,.5) }, elapsed: { value: 0 }, pressure: { value: 0 },
    aspect: { value: 1 }, night: { value: 0 },
    base: { value: new Color() }, dye: { value: new Color() },
    lightColor: { value: new Color() }, rim: { value: new Color() },
  }), []);

  useFrame(({size}, delta) => {
    const dt = Math.min(.05, delta);
    const u = uniforms;
    const aim = pointer.current;
    const active = palettes[Number(night)];
    const blend = u.elapsed.value ? 1 - Math.exp(-dt * 14) : 1;
    for (const key of ["base","dye","lightColor","rim"] as const) u[key].value.lerp(active[key], blend);
    u.night.value = MathUtils.lerp(u.night.value, Number(night), blend);
    u.elapsed.value += dt;
    u.aspect.value = size.width / size.height;
    u.pressure.value = MathUtils.damp(u.pressure.value, aim.strength, 6, dt);
    u.focus.value.x = MathUtils.damp(u.focus.value.x, aim.x, 10, dt);
    u.focus.value.y = MathUtils.damp(u.focus.value.y, aim.y, 10, dt);
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2,2,160,112]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} />
    </mesh>
  );
}

export default function Silk({ pointer, visible }: { pointer: Pointer; visible: boolean }) {
  const { resolvedTheme } = useTheme();
  return (
    <div className="silk-live">
      <Canvas dpr={[1,1.5]} frameloop={visible ? "always" : "never"} gl={{ antialias: false, powerPreference: "low-power" }}>
        <Fabric pointer={pointer} night={resolvedTheme === "dark"} />
      </Canvas>
    </div>
  );
}
