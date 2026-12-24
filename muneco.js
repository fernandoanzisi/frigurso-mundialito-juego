// Muñeco de dibujo: miembros continuos, ropa con forma y rasgos propios. Mismas articulaciones y medidas
// que creaJugador() del juego (cadera .9, pierna .38 + .38, hombros ±.235, codo -.31), para reusar sus movimientos.
import * as THREE from './lib/three.module.js';

export const MUNECOS={
  60:{nombre:'Charly Schneider',camisa:'#d7192a',detalle:'#ffffff',short:'#f4f4f4',media:'#d7192a',piel:'#e9b08c',pelo:'#b9a48c',peinado:'pelado',barba:0,gorra:null,anteojos:false,talla:1.03,panza:0,hombros:1.0,mandibula:.96},
  38:{nombre:'Hernán Díaz',camisa:'#f2f4f8',detalle:'#1f6fd0',short:'#1f4fa8',media:'#f2f4f8',piel:'#d39a73',pelo:'#17120f',peinado:'corto',barba:1,gorra:null,anteojos:false,talla:1.02,panza:1,hombros:1.14,mandibula:1.1},
  20:{nombre:'Fer Gvirtz',camisa:'#f6c915',detalle:'#1c7a3e',short:'#1c7a3e',media:'#c1272d',piel:'#e3a47d',pelo:'#6e655e',peinado:'corto',barba:.35,gorra:'#17181c',anteojos:true,talla:.98,panza:.55,hombros:1.04,mandibula:1.04}
};

const rampa=(()=>{const t=new THREE.DataTexture(new Uint8Array([110,170,235,255]),4,1,THREE.RedFormat);t.needsUpdate=true;return t})();
const toon=c=>new THREE.MeshToonMaterial({color:c,gradientMap:rampa});
const borde=new THREE.MeshBasicMaterial({color:0x1b1410,side:THREE.BackSide});
borde.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.0055;')};

function pieza(padre,geo,mat,x=0,y=0,z=0,contorno=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;padre.add(m);if(contorno)m.add(new THREE.Mesh(geo,borde));return m}
// sólido de revolución a partir de [radio, altura] de arriba hacia abajo, con puntas redondeadas
function torneado(perfil,seg=20){const p=[...perfil].reverse(),a=p[0],z=p[p.length-1],pts=[];
  for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new THREE.Vector2(a[0]*Math.sin(t),a[1]-a[0]*Math.cos(t)*.8))}
  pts.push(...p.slice(1,-1).map(q=>new THREE.Vector2(q[0],q[1])));
  for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;pts.push(new THREE.Vector2(z[0]*Math.cos(t),z[1]+z[0]*Math.sin(t)*.8))}
  return new THREE.LatheGeometry(pts,seg)}

export function creaMuneco(c){
  const G=new THREE.Group(),P={},piel=toon(c.piel),cam=toon(c.camisa),det=toon(c.detalle),sho=toon(c.short),med=toon(c.media),pelo=toon(c.pelo),
    bota=toon(c.gorra||'#23252b'),suela=toon('#f2f2f2'),negro=toon('#17120f'),blanco=toon('#fbf8f2');
  const hips=new THREE.Group();hips.position.y=.9;G.add(hips);P.hips=hips;
  const pierna=sx=>{const th=new THREE.Group();th.position.set(sx,0,0);hips.add(th);
    pieza(th,torneado([[.078,0],[.075,-.14],[.056,-.38]]),piel);
    pieza(th,torneado([[.09,.0],[.092,-.1],[.088,-.23]]),sho);
    const kn=new THREE.Group();kn.position.y=-.38;th.add(kn);
    pieza(kn,torneado([[.056,0],[.066,-.11],[.042,-.34]]),piel);
    pieza(kn,torneado([[.064,-.07],[.069,-.13],[.047,-.34]]),med);
    pieza(kn,new THREE.TorusGeometry(.063,.009,8,20),det,0,-.075,0,false).rotation.x=Math.PI/2;
    const bt=pieza(kn,new THREE.CapsuleGeometry(.058,.14,6,14),bota,0,-.375,-.05);bt.rotation.x=Math.PI/2;bt.scale.set(1.05,1,.82);
    pieza(kn,new THREE.BoxGeometry(.11,.022,.25),suela,0,-.428,-.05,false);
    return {th,kn}};
  P.R=pierna(.1);P.L=pierna(-.1);
  const torso=new THREE.Group();torso.position.y=.02;hips.add(torso);P.torso=torso;
  const H=c.hombros,z=.7;
  const tronco=pieza(torso,torneado([[.075,.63],[.17*H,.57],[.19*H,.47],[.165*H,.3],[.15+c.panza*.025,.16],[.152,.05]],28),cam);tronco.scale.z=z;
  // la panza sale del mismo torso, sin un bulto aparte
  {const p=tronco.geometry.attributes.position;for(let i=0;i<p.count;i++){const zz=p.getZ(i);if(zz<0){const d=(p.getY(i)-.2)/.14;p.setZ(i,zz*(1+c.panza*.55*Math.exp(-d*d)))}}tronco.geometry.computeVertexNormals()}
  const cadera=pieza(torso,torneado([[.158,.07],[.168,-.02],[.13,-.08]],28),sho);cadera.scale.z=.74;
  pieza(torso,new THREE.TorusGeometry(.078,.016,10,24),det,0,.632,0,false).rotation.x=Math.PI/2;
  const brazo=sx=>{const lado=Math.sign(sx),sh=new THREE.Group();sh.position.set(sx*H,.55,0);torso.add(sh);
    pieza(sh,torneado([[.056,0],[.052,-.16],[.043,-.31]]),piel);
    pieza(sh,torneado([[.069,.005],[.066,-.08],[.062,-.15]]),cam);
    pieza(sh,new THREE.TorusGeometry(.061,.008,8,20),det,0,-.165,0,false).rotation.x=Math.PI/2;
    const el=new THREE.Group();el.position.y=-.31;sh.add(el);
    pieza(el,torneado([[.043,0],[.047,-.07],[.029,-.25]]),piel);
    const mano=pieza(el,new THREE.SphereGeometry(.045,16,12),piel,0,-.3,0);mano.scale.set(.6,1.15,.95);
    pieza(el,new THREE.CapsuleGeometry(.015,.035,4,8),piel,-lado*.012,-.285,-.04).rotation.x=.6;
    return {sh,el,mano}};
  P.aR=brazo(.225);P.aL=brazo(-.225);
  pieza(torso,new THREE.CylinderGeometry(.052,.06,.11,18),piel,0,.66,0);

  const head=new THREE.Group();head.position.y=.815;torso.add(head);P.head=head;
  const R=.135,cabeza=new THREE.SphereGeometry(R,40,32);
  {const p=cabeza.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)*.92,y=p.getY(i)*1.08,zz=p.getZ(i)*.95;if(y<0){const t=Math.min(1,-y/(R*1.08));x*=1-t*t*(.42-(c.mandibula-1)*1.6);zz*=1-t*t*.18}p.setXYZ(i,x,y,zz)}cabeza.computeVertexNormals()}
  pieza(head,cabeza,piel);
  const frente=-R*.95;
  for(const s of [-1,1]){
    pieza(head,new THREE.SphereGeometry(.03,16,12),piel,s*R*.91,-.005,.01).scale.set(.45,1.1,.8);
    pieza(head,new THREE.SphereGeometry(.022,18,14),blanco,s*.045,.012,frente+.012,false).scale.set(1.15,.85,.5);
    pieza(head,new THREE.SphereGeometry(.0105,14,10),negro,s*.043,.01,frente-.001,false).scale.z=.5;
    pieza(head,new THREE.CapsuleGeometry(.007,.04,4,8),c.peinado==='pelado'?pelo:negro,s*.047,.047,frente+.008,false).rotation.z=Math.PI/2-s*.12}
  pieza(head,new THREE.SphereGeometry(.024,18,14),piel,0,-.022,frente-.006,false).scale.set(.95,1.15,1.05);
  if(c.barba){const b=new THREE.SphereGeometry(R*1.04,48,28,0,Math.PI*2,Math.PI*.46,Math.PI*.54);const p=b.attributes.position;
    for(let i=0;i<p.count;i++){let x=p.getX(i)*.92,y=p.getY(i)*1.085,zz=p.getZ(i)*.955;
      // borde de arriba: baja por debajo de la nariz y sube en patillas
      y=Math.min(y,-.036+Math.pow(Math.min(1,Math.abs(x)/(R*.9)),3)*.052);if(zz>.03)y=Math.min(y,-.085);
      const t=Math.min(1,Math.max(0,-y/(R*1.085)));x*=1-t*t*(.42-(c.mandibula-1)*1.6);zz*=1-t*t*.18;p.setXYZ(i,x,y,zz)}b.computeVertexNormals();
    const tupida=c.barba>=.8;pieza(head,b,tupida?pelo:new THREE.MeshToonMaterial({color:c.pelo,gradientMap:rampa,transparent:true,opacity:c.barba,depthWrite:false}),0,0,0,false)}
  const boca=pieza(head,new THREE.TorusGeometry(.028,.0055,8,18,Math.PI*.8),toon('#a8443d'),0,-.056,frente-(c.barba>=.8?.012:0),false);boca.rotation.z=Math.PI*1.1;
  if(c.peinado==='corto'){const casco=pieza(head,new THREE.SphereGeometry(R*1.06,36,20,0,Math.PI*2,0,Math.PI*.46),pelo,0,.012,.006);casco.scale.set(.93,1.08,.98);casco.rotation.x=.34;
    pieza(head,new THREE.SphereGeometry(R*1.035,30,16,0,Math.PI,Math.PI*.3,Math.PI*.36),pelo,0,0,.004,false).scale.set(.93,1.08,.97)}
  if(c.gorra){const g=toon(c.gorra),copa=pieza(head,new THREE.SphereGeometry(R*1.12,32,18,0,Math.PI*2,0,Math.PI*.5),g,0,.055,.004);copa.scale.set(.93,.86,1.02);
    const v=pieza(head,new THREE.CylinderGeometry(.092,.092,.012,28,1,false,Math.PI/2,Math.PI),g,0,.064,-R*.95);v.rotation.x=-.3;v.scale.set(1.12,1,1.1);
    pieza(head,new THREE.SphereGeometry(.013,10,8),g,0,.152,.004,false)}
  if(c.anteojos){const lente=new THREE.MeshStandardMaterial({color:0x101418,roughness:.15,metalness:.4});
    for(const s of [-1,1]){pieza(head,new THREE.CylinderGeometry(.033,.03,.008,22),lente,s*.046,.012,frente-.018).rotation.x=Math.PI/2;
      pieza(head,new THREE.BoxGeometry(.006,.008,.13),negro,s*.108,.02,frente+.05,false).rotation.y=-s*.22}
    pieza(head,new THREE.BoxGeometry(.028,.007,.007),negro,0,.026,frente-.018,false)}
  G.scale.setScalar(c.talla);P.G=G;return P}
