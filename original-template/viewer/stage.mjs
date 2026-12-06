import * as T from './three.module.js';
const el=id=>document.getElementById(id),renderer=new T.WebGLRenderer({antialias:true}),cam=new T.PerspectiveCamera(70,9/16,.03,150);
renderer.setSize(720,1280,false);document.querySelector('main').append(renderer.domElement);
let scene,seq=0;
function draw(){
 if(!scene)return;
 const vals=['x','y','z','lens'].map(k=>Number(el(k).value));
 cam.position.set(...vals.slice(0,3));cam.lookAt(0,1,-.5);cam.fov=vals[3];cam.updateProjectionMatrix();
 renderer.render(scene,cam);document.querySelector('output').textContent=vals.slice(0,3).join('  /  ')+' • '+vals[3]+'°';
}
async function load(){
 const token=++seq,j=el('set').value,data=await (await fetch(j+'.json')).json(),loader=new T.TextureLoader();
 const maps=await Promise.all(Array.from({length:data.textures},(_,i)=>loader.loadAsync(j+'-'+i+'.png')));
 if(token!==seq){maps.forEach(m=>m.dispose());return}
 scene?.children.forEach(o=>{o.geometry.dispose();o.material.map.dispose();o.material.dispose()});
 scene=new T.Scene();scene.background=new T.Color(+j===0?0x8ecaff:0x171831);
 maps.forEach((map,i)=>{
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
 const g=new T.BufferGeometry(),p=[],uv=[],c=[],ix=[];
 for(const f of data.faces)if(f[12]===i){
 let a=p.length/3,u=f[14],v=f[15];p.push(...f.slice(0,12));uv.push(0,1,u,1,u,1-v,0,1-v);c.push(...Array(12).fill(f[13]**2.2));ix.push(a,a+1,a+2,a,a+2,a+3)}
 for(const [k,v,n] of [['position',p,3],['uv',uv,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(ix);
 scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.5})));
 });draw();
}
el('set').onchange=load;document.querySelectorAll('input').forEach(e=>e.oninput=draw);load();
