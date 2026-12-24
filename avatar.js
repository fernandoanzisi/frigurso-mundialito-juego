// Arma un jugador sobre el cuerpo y los movimientos de gio.glb: ropa, piel, pelo, barba, forma de cabeza y gorra.
// Sin fotos en la cara: estirarlas sobre una sola cabeza deformaba el parecido.
import * as THREE from './lib/three.module.js';

// cabeza: [ancho, largo, profundidad]; barba: 0 afeitado, 1 tupida
export const AVATARES={
  46:{nombre:'Sergio Toth',camisa:'#c4101c',short:'#f2f2f2',media:'#c4101c',piel:'#c08466',pelo:'#6b5a4e',barba:.15,colorBarba:'#6b5a4e',gorra:'#c4101c',cabeza:[1.08,.98,1.04],ancho:1.08,alto:1.0},
  32:{nombre:'Tanqui Fernández',camisa:'#f4d21f',short:'#1d4fa8',media:'#f2f2f2',piel:'#b4754e',pelo:'#2e211a',barba:.25,colorBarba:'#3b2c22',gorra:'#24398f',cabeza:[1.03,1.0,1.02],ancho:1.04,alto:.98},
  62:{nombre:'Matías Perrone',camisa:'#14213f',short:'#14213f',media:'#f2c81e',piel:'#b98064',pelo:'#453c37',barba:.8,colorBarba:'#77706a',gorra:null,cabeza:[.99,1.05,1.0],ancho:1.0,alto:1.02}
};
const PIEL_GIO=new THREE.Color('#a9735a');

// guarda en cada vértice su posición en reposo: con eso se sabe qué es cara, camisa, short o media
export function marcaReposo(escena){escena.updateMatrixWorld(true);const v=new THREE.Vector3();
  escena.traverse(o=>{if(!o.isSkinnedMesh||o.geometry.attributes.aRep)return;const n=o.geometry.attributes.position.count,a=new Float32Array(n*3);
    for(let i=0;i<n;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);a.set([v.x,v.y,v.z],i*3)}o.geometry.setAttribute('aRep',new THREE.BufferAttribute(a,3))})}

function material(base,cfg,tipo){
  const m=base.clone();m.emissiveMap=m.map;m.emissive=new THREE.Color().setScalar(.22);
  // los mapas de relieve y brillo de origen manchan la boca de verde y rosa
  m.normalMap=m.roughnessMap=m.metalnessMap=null;m.roughness=.8;m.metalness=0;m.vertexColors=false;
  const col=k=>({value:new THREE.Color(cfg[k])});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uCam:col('camisa'),uSho:col('short'),uMed:col('media'),uPiel:col('piel'),uPelo:col('pelo'),uBarC:col('colorBarba'),uBar:{value:cfg.barba},uGio:{value:PIEL_GIO},uGorra:{value:cfg.gorra?1:0}});
    sh.vertexShader='attribute vec3 aRep;varying vec3 vRep;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRep=aRep;');
    sh.fragmentShader='varying vec3 vRep;uniform vec3 uCam,uSho,uMed,uPiel,uPelo,uBarC,uGio;uniform float uBar,uGorra;\n'+
      sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {vec3 t=diffuseColor.rgb;float lum=dot(t,vec3(.3,.59,.11)),mx=max(t.r,max(t.g,t.b));
       if(uGorra>.5&&${tipo==='cabeza'}&&vRep.y>1.812)discard;
       bool piel=t.r>.07&&t.r>t.g*1.25&&t.g>=t.b*.9;
       bool cabeza=${tipo==='cabeza'?'vRep.y>1.6':'false'};
       bool pelo=cabeza&&!piel&&mx<.2&&(vRep.y>1.775||(vRep.y>1.66&&vRep.z<.01));
       if(piel)t*=uPiel/uGio;
       else if(pelo)t=uPelo*(.55+lum*5.);
       else if(mx<(${tipo==='cabeza'}&&vRep.y<1.6?.34:.17)&&(!cabeza||vRep.y<1.66)){vec3 r=vRep.y>1.04?uCam:vRep.y>.56?uSho:uMed;t=r*(.72+lum*9.);}
       if(cabeza&&vRep.z>.0){
         float x=vRep.x-.008,y=vRep.y;
         // barba: mentón, mandíbula y bigote, con grano para que no parezca pintura lisa
         float zona=max((1.-smoothstep(1.668,1.690,y))*smoothstep(1.628,1.645,y),(1.-smoothstep(.022,.030,abs(x)))*smoothstep(1.700,1.705,y)*(1.-smoothstep(1.712,1.718,y)));
         float grano=fract(sin(dot(floor(vRep*900.),vec3(12.99,78.23,37.72)))*43758.5);
         t=mix(t,uBarC*(.45+grano*.9),zona*uBar*smoothstep(.02,.06,vRep.z));
         // labios con el color de la piel (la textura de origen los trae verdosos)
         float labio=1.-smoothstep(.7,1.,length(vec2(x/.042,(y-1.688)/.022)));
         if(!(t.g>t.r*.62||t.r>t.g*2.2))labio*=1.-smoothstep(.6,.9,length(vec2(x/.028,(y-1.691)/.012)));
         t=mix(t,uPiel*vec3(.82,.6,.6)*(1.-.5*(1.-smoothstep(.0008,.0022,abs(y-1.691)))),labio);
       }
       diffuseColor.rgb=t;}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=diffuseColor.rgb;')};
  m.customProgramCacheKey=()=>'avatar-'+tipo;return m}

function gorra(color){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,roughness:.85,side:THREE.DoubleSide});
  const copa=new THREE.Mesh(new THREE.SphereGeometry(.105,28,14,0,Math.PI*2,0,Math.PI*.5),m);copa.scale.set(1,.9,1.1);
  const visera=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.007,24,1,false,-Math.PI/2,Math.PI),m);visera.position.set(0,.002,.085);visera.scale.set(1,1,1.15);visera.rotation.x=.26;
  const boton=new THREE.Mesh(new THREE.SphereGeometry(.01,8,6),m);boton.position.y=.082;
  g.add(copa,visera,boton);g.traverse(o=>o.castShadow=true);return g}

export function creaAvatar(gltf,SU,cfg){
  marcaReposo(gltf.scene);
  const r=SU.clone(gltf.scene);
  r.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;o.castShadow=true;const n=o.material.name;
    if(/mechon|dientes|lengua|boca/.test(n)){o.visible=false;return}
    o.material=material(o.material,cfg,n==='cabeza'?'cabeza':'cuerpo')});
  r.updateMatrixWorld(true);
  if(cfg.gorra){const h=r.getObjectByName('Head'),g=gorra(cfg.gorra),aj=new THREE.Group();aj.add(g);
    // se ubica en coordenadas del modelo y después se cuelga del hueso de la cabeza
    aj.position.set(.008,1.8,.006);r.add(aj);r.updateMatrixWorld(true);h.attach(aj)}
  r.getObjectByName('Head').scale.set(...cfg.cabeza);r.scale.set(cfg.ancho,cfg.alto,cfg.ancho);return r}
// los clips traen la escala de la cabeza fija: sin esa pista se conserva la forma de cada uno
export const clipsPara=anims=>anims.map(c=>{const k=c.clone();k.tracks=k.tracks.filter(t=>t.name!=='Head.scale');return k});
