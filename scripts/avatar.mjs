// Build the studio's compact, original glTF asset. Measurements are in centimetres.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { writeFile } from "node:fs/promises";

globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const parts = new Map();
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const add = (name, geometry) => {
  if (!parts.has(name)) parts.set(name, []);
  parts.get(name).push(geometry);
};

function oval(name, x,y,z, w,h,d, angle = 0) {
  const g = new T.SphereGeometry(20, 16, 10);
  g.scale(w/20,h/20,d/20).rotateZ(angle).translate(x,y,z);
  add(name,g);
}

function wire(name, coords, radius) {
  const line = new T.CatmullRomCurve3(coords.map(p => new T.Vector3(...p)));
  add(name, new T.TubeGeometry(line, Math.max(6, coords.length*2),radius,6,false));
}

// A loft through elliptical cross sections. The optional folds taper toward the waist.
function loft(name, rows, folds = 0, n = 32) {
  const geometry = new T.PlaneGeometry(1,1,n,rows.length-1);
  const {position,uv} = geometry.attributes;
  rows.forEach(([y,w,d,x=0,z=0,depth=0],j) => {
    for(let i=0;i<=n;i++){
      const u=i/n, a=(u-.5)*tau;
      const pleat=depth*(sin(a*folds+y*.021)+.32*sin(a*folds*2-y*.012));
      const k=j*(n+1)+i;
      position.setXYZ(k,x+(w+pleat)*sin(a),y,z+(d+pleat)*cos(a));
      uv.setXY(k,u*2.2,y/52);
    }
  });
  geometry.computeVertexNormals();
  add(name,geometry);
}

const torso = [[143,5,5],[141,11,7],[139,16,8],[135,17,9],[131,16,10,0,1],[126,16,11,0,1],[122,15,10,0,1],[118,14,9],[113,12.7,8.5],[109,12.5,8.5],[104,14,10],[99,16,11],[94,17,11]];
loft("Skin",[[153,5,4],[149,4.6,4],[144,5,4.6],...torso]);
// Face, pinned hair and a low chignon.
loft("Skin",[[166,.1,.1],[165,6,6],[162,8,8],[158,8.6,8.5],[154,8,8.2,0,1],[151,7.4,7.6,0,1.5],[148,5,5.8,0,2.9],[146.6,2.8,3.1,0,5],[146,.1,.1,0,6]]);
loft("Hair",[[168,.1,.1],[167,5,5],[165,7.7,8],[162,9.1,9.3],[160.8,9.3,9.4]]);
oval("Hair",0,157,-4.4,9.4,10.3,7.2);
oval("Hair",0,151.3,-11,6.4,6.4,5.3);
oval("Skin",0,153.6,9,.92,1.83,1.03);
oval("Lip",0,150.6,9,1.76,.44,.43);
oval("Ruby",0,158.1,8.94,.43,.43,.3);

for(const s of [-1,1]){
  wire("Hair",[[0,162,8],[s*4,161,8.1],[s*7,159,6.1],[s*8.3,156,2],[s*8,155,-3]],1.22);
  wire("Hair",[[s*8,154,1],[s*8,151,-1],[s*6,148,-5]],.75);
  oval("Skin",8*s,153,.4,1.3,2.2,1.3);
  wire("Hair",[[1.6*s,156.6,8.7],[4*s,157.3,7.8],[6.1*s,156.9,6.1]],.28);
  wire("Hair",[[1.7*s,155,9],[3.8*s,154.7,8.25],[5.8*s,155.6,6.95]],.28);
  oval("Jhumka",s*8.8,151.8,1,.86,.86,.86);
  loft("Jhumka",[[151.4,.3,.3,s*8.8,1],[149.6,.4,.4,s*8.8,1],[149,1.5,1.5,s*8.8,1],[147.7,1.95,1.95,s*8.8,1],[147.4,.1,.1,s*8.8,1]],0,14);
  oval("Jhumka",s*8.8,147,1,.62,.74,.62);
  const arm = [[139,.3,.3,15*s],[137,4.2,4.5,16*s],[134,5,5,17*s],[129,4.8,5,18*s],[122,4.2,4.6,19.5*s],[114,3.6,4,21*s],[110,3.45,3.5,21.4*s],[106,3.5,3.7,22*s,1],[98,2.9,3.2,23*s,3],[89,2.15,2.6,24*s,6],[86,2.1,2.4,24*s,6.7],[84,1.8,2,24*s,7]];
  loft("Skin", arm,0,18);
  oval("Skin",24*s,83,7,2.12,4.5,2.95);
  for(let j=0;j<4;j++) oval("Skin",23.7*s,79.1+Math.abs(1-j)*.48,5.18+j*1.22,.98,3.4,.78,-s*.14);
  oval("Skin",22.3*s,83.1,9,1.1,3.14,1.13,-s*.34);
  for(let i=0;i<3;i++) add("Bangles",new T.TorusGeometry(3.5,.45,6,24).rotateX(1.31).translate(24*s,88.8+i*1.45,6.1-i*.4));
  loft("Trousers",[[94,8,9,8*s],[74,8.4,9,8.5*s,0,.45],[53,7.7,8,9*s,0,.48],[41,7,7,9*s,0,.4],[10,5.6,6,9*s,0,.62],[6,5.8,6,9*s,0,.5]],8,24);
  oval("Shoes",9*s,3.8,4,5.5,3.8,11);
  oval("Skin",9*s,6,1,4.5,5,5.4);
  for(const [dress,end] of [["Saree",3],["Kurti",7],["Panjabi",9]]){
    const sleeve=arm.slice(0,end+1).map(([y,w,d,x,z])=>[y+1,w+1.3,d+1.2,x,z]);
    const [y,w,d,x,z]=sleeve.at(-1);
    loft(dress,sleeve,0,22);
    loft(dress+"Trim",[[y+1,w+.28,d+.28,x,z],[y-1,w+.26,d+.26,x,z]],0,22);
  }
}

// Pleated skirt, blouse and a sweeping shoulder drape with zari selvedges.
loft("Saree",torso.slice(0,9).map(([y,w,d,x,z])=>[y+.5,w+.85,d+.8,x,z]));
loft("Saree",[[111,13.8,9.9],[105,15.7,11,0,0,.16],[99,17.4,11.7,0,0,.3],[92,18.4,12.6,0,0,.46],[78,18.1,13,0,0,.82],[55,17.9,13.3,0,0,1],[31,19,14,0,0,1.4],[10,22,16,0,0,1.74],[3,23,17,0,0,1.8]],16,80);
loft("SareeTrim",[[11,22.5,16.6,0,0,1.74],[4,23.4,17.4,0,0,1.8]],16,80);
const sash = [[-11,96,3],[-10,105,8],[-8,113,12],[0,122,14],[7,131,14],[12,138,10],[14,142,3],[15,142,-5],[16,132,-11],[18,114,-12],[20,90,-14],[22,67,-15],[23,44,-16]];
const panel = new T.PlaneGeometry(1,1,24,sash.length-1);
const edges=[[],[]];
sash.forEach(([x,y,z],j)=>{
  const tilt=[0,.18,.4,.64,.7,.45][j]??0;
  for(let i=0;i<=24;i++){
    const v=i/24-.5, width=[5,12,15,20,20,17,13,13][j]??18+j*.35;
    const p=[x+v*width,y-tilt*v*width,z+.72*sin(v*25+j*.39)-v*v*(j<6?10:0)];
    panel.attributes.position.setXYZ(j*25+i,...p);
    panel.attributes.uv.setXY(j*25+i,i/48,j*.26);
    if(i===0||i===24) edges[i/24].push(p);
  }
});
panel.computeVertexNormals();
add("Saree",panel);
edges.forEach(coords=>wire("SareeTrim",coords,.8));

for (const dress of ["Kurti","Panjabi"]) {
  const straight=dress==="Panjabi";
  const body=torso.map(([y,w,d,x,z])=>[y+.45,straight?Math.max(w+1.6,Math.min(17,145-y)):w+1.1,d+1.1,x,z]);
  const hem=straight?54:45;
  const width=straight?19:23;
  loft(dress,[...body,[82,18.6,12.2,0,0,.45],[65,width-1,12.6,0,0,.8],[hem,width,13,0,0,1]],12,52);
  loft(dress+"Trim",[[hem+.8,width+.3,13.3,0,0,1],[hem-1,width+.3,13.3,0,0,1]],12,52);
  if(straight) loft(dress,[[146,5.7,5.3],[142,6.5,6]]);
  for(const s of [-1,1]) wire(dress+"Trim",[[s*5,142.7,3],[s*4,141.5,7.5],[s*1.2,137,10],[s*1,130,12.6],[s*1,122,12.3]],.58);
}
const bag=new T.BoxGeometry(14,8,4).translate(-24,72,8);
add("Clutch",bag);
wire("ClutchTrim",[[-30,76,8],[-28,82,8],[-24,83,8],[-20,82,8],[-18,76,8]],.5);
oval("ClutchTrim",-24,74,10,1,1,.6);

const scene = new T.Scene();
for (const [name,geometries] of parts) {
  const g=mergeGeometries(geometries);
  const pos=g.attributes.position;
  const height=[], build=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const body=Math.max(0, Math.min(1,(147-y)/34,y/58));
    // Changes in stature come mostly from the legs. Head and feet retain their proportions.
    height.push(0,Math.max(0,Math.min(1,(y-6)/138))*24,0);
    build.push(x*.31*body,0,z*.29*body);
  }
  g.morphAttributes.position=[height,build].map(a=>new T.Float32BufferAttribute(a,3));
  g.morphTargetsRelative=true;
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide}));
  mesh.name=name;
  mesh.morphTargetDictionary={Height:0,Build:1};
  scene.add(mesh);
}
const bytes=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile("public/atelier.glb",new Uint8Array(bytes));
