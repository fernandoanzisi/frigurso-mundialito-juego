// Física compartida del tiro + rival máquina. Funciona en el navegador y en Node (para calibrarlo).
(function(root){
const F=typeof module!=='undefined'&&module.exports?require('./fisica.js'):root;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(){let h=2166136261;for(let i=0;i<arguments.length;i++){h^=(arguments[i]|0)+0x9e3779b9;h=Math.imul(h,16777619)}return h>>>0}
// viento de cada golpe: igual para los dos jugadores si usan la misma semilla, hoyo y número de golpe
function viento(h,seed,hoyoI,g,vient){const R=mulberry(hash(seed,hoyoI,g,7)),b=h.viento,k=(.75+R()*.5)*vient,rot=(R()-.5)*.7,c=Math.cos(rot),s=Math.sin(rot);return [(b[0]*c-b[1]*s)*k,(b[0]*s+b[1]*c)*k]}
const LOFT_ALTO=44*Math.PI/180;
function tiroGen(h,ST,x,y,pot,dir,ruido,alto,errK,gauss){
  gauss=gauss||F.gauss;
  const D=pot*ST.dmax,sup=F.superficie(h,x,y),corto=D<14,ref=(corto&&sup==='green')?'green':'calle',lf=alto&&D>=5?Math.max(F.loftDe(D),LOFT_ALTO):F.loftDe(D);let v=F.velParaDistancia(D,ref,lf);
  if(sup==='arena')v*=.82;else if(sup==='rough')v*=.92;
  if(ruido){const f=corto?ST.putt:1,malo=(sup==='arena'||sup==='rough')?1.5:1,al=alto?1.2:1;dir+=gauss()*ST.errAng*(.35+.65*pot)*f*malo*al*errK*Math.PI/180;v*=1+gauss()*ST.errPot*f*malo*al*errK}
  return {v,dir,loft:lf,D};
}
function entrada(h,r){const Pp=r.pts;let i=Pp.length-1;while(i>0&&['agua','fuera'].includes(F.superficie(h,Pp[i][0],Pp[i][1])))i--;let x=Pp[i][0],y=Pp[i][1];const j=Math.max(0,i-2),dx=x-Pp[j][0],dy=y-Pp[j][1],l=Math.hypot(dx,dy);if(l>.01){x-=dx/l*1.6;y-=dy/l*1.6}if(['agua','fuera'].includes(F.superficie(h,x,y))){x=Pp[i][0];y=Pp[i][1]}return {x,y}}
// el bot prueba combinaciones de dirección/fuerza/altura sin error y se queda con la mejor; después patea con el error de su ranking
function decide(h,ST,x,y,vi,errK,skill){
  const hd=Math.atan2(h.hoyo[1]-y,h.hoyo[0]-x),dd=Math.hypot(h.hoyo[0]-x,h.hoyo[1]-y),gs=F.gauss;
  const vv=[vi[0]*(1+gs()*.3*(1-skill)),vi[1]*(1+gs()*.3*(1-skill))];
  let best=null;
  for(const alto of(dd>25?[false,true]:[false]))for(let o=-7;o<=7;o++){const dir=hd+o*.022;
    for(let k=.55;k<=1.32;k+=.07){const D=Math.min(ST.dmax,dd*k),pot=D/ST.dmax;if(pot<.04)continue;
      const t=tiroGen(h,ST,x,y,pot,dir,false,alto,errK),r=F.simular(h,x,y,t.v,t.dir,t.loft,vv,5);
      let sc=r.fin==='hoyo'?-5:Math.hypot(r.x-h.hoyo[0],r.y-h.hoyo[1]);if(r.fin==='agua')sc+=30;else if(r.fin==='fuera')sc+=55;else if(r.sup==='arena')sc+=3;
      sc+=Math.abs(o)*.12;if(!best||sc<best.sc)best={sc,pot,dir,alto}}}
  return best||{pot:Math.min(1,dd/ST.dmax),dir:hd,alto:false};
}
// juega un hoyo entero y devuelve la lista de golpes con dónde queda la pelota
function jugarHoyo(h,ST,seed,hoyoI,errK,vient,skill,tope){
  let x=h.linea[0][0],y=h.linea[0][1],g=0;const shots=[];
  while(g<tope){
    const vi=viento(h,seed,hoyoI,g,vient),d=decide(h,ST,x,y,vi,errK,skill),t=tiroGen(h,ST,x,y,d.pot,d.dir,true,d.alto,errK),r=F.simular(h,x,y,t.v,t.dir,t.loft,vi,2);
    g++;
    if(r.fin==='hoyo'){shots.push({x:h.hoyo[0],y:h.hoyo[1],g,hecho:true});return {shots,total:g}}
    if(r.fin==='agua'||r.fin==='fuera'){g++;const e=entrada(h,r);x=e.x;y=e.y;if(g>=tope){g=tope;shots.push({x,y,g,hecho:true,lev:true});return {shots,total:g}}shots.push({x,y,g,agua:true});continue}
    x=r.x;y=r.y;if(g>=tope){shots.push({x,y,g,hecho:true,lev:true});return {shots,total:g}}shots.push({x,y,g})
  }
  return {shots,total:g};
}
const API={mulberry,hash,viento,tiroGen,entrada,decide,jugarHoyo};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.BOT=API;
})(typeof window!=='undefined'?window:globalThis);
