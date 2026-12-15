// Física y canchas del juego. Unidades: metros, segundos. x = lateral, y = hacia el hoyo.
const G=9.8, DT=1/120;
const SUP={ // dec = frenado al rodar (m/s²), eb = rebote vertical, hb = rebote horizontal
  calle:{dec:1.9,eb:.42,hb:.78}, green:{dec:1.15,eb:.35,hb:.85},
  rough:{dec:5.5,eb:.22,hb:.5}, arena:{dec:14,eb:.08,hb:.25}
};
const HOYO_R=1.15, HOYO_VMAX=3.2, OB=75;

// Canchas: línea central de la calle, ancho, green, hoyo, obstáculos
const CANCHAS=[
 {par:3,nombre:'Hoyo 1 · El Lago',ancho:30,linea:[[0,0],[0,82]],green:[0,82,14],hoyo:[2.5,84],
  agua:[[-13,60,9],[17,50,6]],arena:[[13,76,6],[-13,90,5]],arboles:[[-24,25,4],[25,40,4.5],[-27,70,4],[26,88,4]],viento:[1.2,0.5]},
 {par:4,nombre:'Hoyo 2 · La Curva',ancho:32,linea:[[0,0],[0,58],[26,106],[32,136]],green:[32,136,14],hoyo:[35,138],
  agua:[[56,94,15]],arena:[[13,86,7],[44,120,5],[20,138,5]],arboles:[[-8,86,5],[-6,98,4.5],[-20,40,4],[18,20,4],[50,136,4.5],[14,122,4]],viento:[-1.8,1.0]},
 {par:5,nombre:'Hoyo 3 · El Gran Final',ancho:30,linea:[[0,0],[-4,66],[-20,130],[-6,185],[22,214]],green:[22,214,15],hoyo:[24,217],
  agua:[[8,120,15],[-32,178,10]],arena:[[-14,98,6],[-22,152,6],[8,208,5],[36,208,5]],arboles:[[-24,55,4],[22,60,4.5],[-48,130,5],[10,158,4.5],[-30,200,4],[42,200,4]],viento:[2.4,-1.2]}
];
function distSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}
function enCirculo(x,y,c){return Math.hypot(x-c[0],y-c[1])<c[2]}
function superficie(h,x,y){
  if(Math.abs(x)>OB||y<-25||y>h.linea[h.linea.length-1][1]+60)return 'fuera';
  for(const c of h.agua)if(enCirculo(x,y,c))return 'agua';
  for(const c of h.arena)if(enCirculo(x,y,c))return 'arena';
  if(enCirculo(x,y,h.green))return 'green';
  for(let i=0;i<h.linea.length-1;i++){const a=h.linea[i],b=h.linea[i+1];if(distSeg(x,y,a[0],a[1],b[0],b[1])<h.ancho/2)return 'calle'}
  return 'rough';
}
function arbolEn(h,x,y,z,x0,y0){if(z>7||Math.hypot(x-x0,y-y0)<7)return false;for(const c of h.arboles)if(Math.hypot(x-c[0],y-c[1])<c[2]*.8)return true;return false}

// Jugador según ranking final 1..64 (parejo: el último sigue siendo bueno)
function statsDe(rank){
  const t=(64-rank)/63;
  return {t,dmax:83+10*t, errAng:3.0-1.8*t, errPot:.045-.025*t, putt:.55+.2*(1-t)};
}
// loft según distancia pedida
function loftDe(D){if(D<14)return 0;return (8+22*Math.min(1,(D-14)/50))*Math.PI/180}

// Simula un tiro. dir en radianes (0 = +x, π/2 = +y). Devuelve {pts, fin:'quieta'|'hoyo'|'agua'|'fuera', x,y, sup}
function simular(h,x0,y0,v,dir,loft,viento,paso){
  let x=x0,y=y0,z=.02,vh=v*Math.cos(loft),vz=v*Math.sin(loft),vx=vh*Math.cos(dir),vy=vh*Math.sin(dir);
  const pts=[[x,y,z]];let t=0,fin='quieta';
  const hy=h.hoyo;
  for(let i=0;i<120*40;i++){
    t+=DT;
    if(z>.001||vz>0){ // aire
      vz-=G*DT;z+=vz*DT;
      if(viento){vx+=viento[0]*.22*DT;vy+=viento[1]*.22*DT}
      x+=vx*DT;y+=vy*DT;
      if(arbolEn(h,x,y,z,x0,y0)){vx*=.05;vy*=.05;vz=Math.min(vz,0)*.3}
      if(z<=0){
        z=0;const s=superficie(h,x,y);
        if(s==='agua'){fin='agua';pts.push([x,y,0]);break}
        if(s==='fuera'){fin='fuera';pts.push([x,y,0]);break}
        if(Math.hypot(x-hy[0],y-hy[1])<HOYO_R&&Math.hypot(vx,vy)<HOYO_VMAX*1.3){fin='hoyo';x=hy[0];y=hy[1];pts.push([x,y,0]);break}
        const S=SUP[s],f=1-(1-S.hb)*Math.min(1,Math.abs(vz)/5);vz=-vz*S.eb;vx*=f;vy*=f;if(Math.abs(vz)<1)vz=0;
      }
    }else{ // rodando
      z=0;const s=superficie(h,x,y);
      if(s==='agua'){fin='agua';break}
      if(s==='fuera'){fin='fuera';break}
      const sp=Math.hypot(vx,vy),S=SUP[s];
      if(arbolEn(h,x,y,0,x0,y0)){vx*=.2;vy*=.2}
      if(Math.hypot(x-hy[0],y-hy[1])<HOYO_R&&sp<HOYO_VMAX){fin='hoyo';x=hy[0];y=hy[1];pts.push([x,y,0]);break}
      const ns=Math.max(0,sp-S.dec*DT);if(sp>0){vx*=ns/sp;vy*=ns/sp}
      x+=vx*DT;y+=vy*DT;
      if(ns<.04){break}
    }
    if(i%(paso||4)===0)pts.push([x,y,z]);
  }
  pts.push([x,y,0]);
  return {pts,fin,x,y,sup:superficie(h,x,y),t};
}
// Velocidad inicial para que, sobre superficie llana de 'sup', la pelota recorra D metros
const _tabla={};
function velParaDistancia(D,sup){
  const loft=loftDe(D),S=SUP[sup]||SUP.calle,k=sup+'|'+loft.toFixed(3);
  if(!_tabla[k]){const R=[];for(let v=.4;v<=40;v+=.25)R.push([v,simPlano(v,loft,S)]);const T=[];let mx=0;for(let i=0;i<R.length;i++){const w=[];for(let j=Math.max(0,i-3);j<=Math.min(R.length-1,i+3);j++)w.push(R[j][1]);w.sort((a,b)=>a-b);mx=Math.max(mx,w[w.length>>1]);T.push([R[i][0],mx])}_tabla[k]=T}
  const T=_tabla[k];for(let i=0;i<T.length;i++)if(T[i][1]>=D){if(!i)return T[0][0];const a=T[i-1],b=T[i];return a[0]+(b[0]-a[0])*(D-a[1])/Math.max(1e-6,b[1]-a[1])}
  return T[T.length-1][0];
}
function simPlano(v,loft,S){
  let x=0,z=.02,vh=v*Math.cos(loft),vz=v*Math.sin(loft);
  for(let i=0;i<120*40;i++){
    if(z>.001||vz>0){vz-=G*DT;z+=vz*DT;x+=vh*DT;
      if(z<=0){z=0;vh*=1-(1-S.hb)*Math.min(1,Math.abs(vz)/5);vz=-vz*S.eb;if(Math.abs(vz)<1)vz=0}
    }else{vh=Math.max(0,vh-S.dec*DT);x+=vh*DT;if(vh<.04)break}
  }
  return x;
}
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
if(typeof module!=='undefined')module.exports={CANCHAS,simular,velParaDistancia,loftDe,statsDe,superficie,gauss,HOYO_R};
