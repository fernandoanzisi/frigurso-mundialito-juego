// Física y canchas del juego. Unidades: metros, segundos. x = lateral, y = hacia el hoyo.
const G=9.8, DT=1/120;
const SUP={ // dec = frenado al rodar (m/s²), eb = rebote vertical, hb = rebote horizontal
  calle:{dec:3.3,eb:.36,hb:.6}, green:{dec:1.5,eb:.3,hb:.8},
  rough:{dec:7,eb:.2,hb:.4}, arena:{dec:16,eb:.06,hb:.2}
};
const HOYO_R=1.15, HOYO_VMAX=3.2, OB=75;

// Canchas: línea central de la calle, ancho, green, hoyo, obstáculos.
// pend = zonas con desnivel [x,y,radio,ax,ay] (aceleración de la pelota que rueda, m/s²) · lluvia = suelo mojado
// tee = isla de tierra para salir cuando hay agua alrededor
const CANCHAS=[
 {par:3,nombre:'Hoyo 1 · El Lago',ancho:30,linea:[[0,0],[0,82]],green:[0,82,14],hoyo:[2.5,84],
  agua:[[-13,60,9],[17,50,6]],arena:[[13,76,6],[-13,90,5]],arboles:[[-24,25,4],[25,40,4.5],[-27,70,4],[26,88,4]],pend:[],viento:[1.2,0.5],lluvia:false,
  nota:'Para entrar en calor: dos lagos y un green generoso.'},
 {par:4,nombre:'Hoyo 2 · La Curva',ancho:32,linea:[[0,0],[0,58],[26,106],[32,136]],green:[32,136,14],hoyo:[35,138],
  agua:[[56,94,15]],arena:[[13,86,7],[44,120,5],[20,138,5]],arboles:[[-8,86,5],[-6,98,4.5],[-20,40,4],[18,20,4],[50,136,4.5],[14,122,4]],pend:[[40,112,16,.7,0]],viento:[-1.8,1.0],lluvia:false,
  nota:'Doglegs a la derecha. Cortar la esquina tiene premio… y árboles.'},
 {par:5,nombre:'Hoyo 3 · La Serpiente',ancho:30,linea:[[0,0],[-4,66],[-20,130],[-6,185],[22,214]],green:[22,214,15],hoyo:[24,217],
  agua:[[8,120,15],[-32,178,10]],arena:[[-14,98,6],[-22,152,6],[8,208,5],[36,208,5]],arboles:[[-24,55,4],[22,60,4.5],[-48,130,5],[10,158,4.5],[-30,200,4],[42,200,4]],pend:[[-6,176,14,-.8,.2]],viento:[2.4,-1.2],lluvia:false,
  nota:'Par 5 en S: lago al medio y otro a la izquierda del tercer tiro.'},
 {par:4,nombre:'Hoyo 4 · Bosque Alto',ancho:22,linea:[[0,0],[0,70],[10,138]],green:[12,148,12],hoyo:[14,150],
  agua:[],arena:[[-3,118,6],[26,150,5],[-3,152,5]],arboles:[[-14,18,4],[14,28,4.5],[-15,46,4],[15,60,4.5],[-17,80,5],[17,94,4],[-14,108,4.5],[22,122,4.5],[-8,134,4],[3,86,3.2],[26,76,4.5],[-28,60,4.5]],pend:[[8,98,18,.9,0]],viento:[1.0,-0.8],lluvia:false,
  nota:'Calle angosta entre árboles y un desnivel que te empuja a la derecha.'},
 {par:3,nombre:'Hoyo 5 · Isla Verde',ancho:12,linea:[[0,0],[0,62]],green:[0,62,14],hoyo:[1.5,64],tee:[0,0,10],
  agua:[[0,30,27],[-27,62,13],[27,62,13]],arena:[[0,86,6],[-16,82,5],[17,84,5]],arboles:[[-32,10,4.5],[32,14,4.5],[-34,92,5],[34,96,5],[0,112,5]],pend:[],viento:[3.2,1.0],lluvia:false,
  nota:'El green es una isla: hay que pasar el agua por aire. Probá el tiro alto.'},
 {par:5,nombre:'Hoyo 6 · La Cañada',ancho:28,linea:[[0,0],[14,58],[46,108],[54,168],[36,218]],green:[36,218,14],hoyo:[38,221],
  agua:[[44,70,13],[22,150,12]],arena:[[30,100,6],[66,150,5],[20,214,5]],arboles:[[-22,40,4.5],[34,40,4.5],[70,110,5],[20,95,4],[75,170,4.5],[30,190,4],[52,226,4.5]],pend:[[30,85,20,.8,.4],[52,150,22,-1.0,.2]],viento:[-2.2,0.6],lluvia:true,
  nota:'Llueve: la pelota corre menos. Los desniveles te tiran hacia el agua.'},
 {par:4,nombre:'Hoyo 7 · Dos Aguas',ancho:24,linea:[[0,0],[0,70],[0,142]],green:[0,150,13],hoyo:[2,152],
  agua:[[-26,60,13],[26,95,14],[-24,120,12],[-17,138,8],[17,140,8]],arena:[[0,98,6],[-10,160,5],[11,161,5],[0,126,4]],arboles:[[-40,30,5],[40,30,5],[-34,85,4],[38,130,4.5],[0,172,5]],pend:[],viento:[3.4,-1.4],lluvia:false,
  nota:'Agua a los dos lados y ventarrón de costado.'},
 {par:3,nombre:'Hoyo 8 · La Colina',ancho:24,linea:[[0,0],[-8,46],[-14,76]],green:[-14,80,13],hoyo:[-12,82],
  agua:[[-34,72,11]],arena:[[-4,74,5],[-28,90,5],[-14,98,6]],arboles:[[10,30,4],[8,66,4.5],[-38,50,4.5],[4,90,4]],pend:[[-14,80,16,.55,-.35],[-9,54,20,-.7,0]],viento:[-1.5,1.5],lluvia:true,
  nota:'Green en lomada: los putts se doblan. Con lluvia.'},
 {par:5,nombre:'Hoyo 9 · La Cumbre',ancho:26,linea:[[0,0],[-10,60],[-34,118],[-30,180],[-4,226]],green:[-4,228,14],hoyo:[-2,231],
  agua:[[-6,48,11],[-48,120,13],[-8,150,12]],arena:[[-16,70,6],[-20,118,6],[-44,170,5],[6,215,5],[-18,232,5]],arboles:[[-30,30,4.5],[16,40,4.5],[-10,92,4.5],[-52,70,5],[-8,128,4.5],[6,176,5],[-56,196,4.5],[-34,210,4],[18,236,4.5]],pend:[[-34,118,22,.9,.2],[-30,178,18,.7,-.5],[-4,226,16,.45,-.3]],viento:[-3,1.8],lluvia:true,
  nota:'La gran final: lluvia, viento, agua, desniveles y árboles.'}
];
function distSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}
function enCirculo(x,y,c){return Math.hypot(x-c[0],y-c[1])<c[2]}
function distLinea(h,x,y){let m=1e9;for(let i=0;i<h.linea.length-1;i++){const a=h.linea[i],b=h.linea[i+1];m=Math.min(m,distSeg(x,y,a[0],a[1],b[0],b[1]))}return m}
function superficie(h,x,y){
  if(enCirculo(x,y,h.green))return 'green';
  if(distLinea(h,x,y)>62)return 'fuera';
  if(h.tee&&enCirculo(x,y,h.tee))return 'calle';
  for(const c of h.agua)if(enCirculo(x,y,c))return 'agua';
  for(const c of h.arena)if(enCirculo(x,y,c))return 'arena';
  if(distLinea(h,x,y)<h.ancho/2)return 'calle';
  return 'rough';
}
const ALTO_ARBOL=6;
function arbolEn(h,x,y,z,x0,y0){if(z>ALTO_ARBOL||Math.hypot(x-x0,y-y0)<7)return false;for(const c of h.arboles)if(Math.hypot(x-c[0],y-c[1])<c[2]*.8)return true;return false}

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
  const pts=[[x,y,z]],ev=[];let t=0,fin='quieta',pasada=false,dprev=9;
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
        if(Math.hypot(x-hy[0],y-hy[1])<HOYO_R&&Math.hypot(vx,vy)<HOYO_VMAX*1.3){fin='hoyo';pts.push([x,y,0]);x=hy[0];y=hy[1];break}
        const S=SUP[s],f=1-(1-S.hb)*Math.min(1,Math.abs(vz)/5);vz=-vz*S.eb;vx*=f;vy*=f;if(Math.abs(vz)<1)vz=0;
      }
    }else{ // rodando
      z=0;const s=superficie(h,x,y);
      if(s==='agua'){fin='agua';break}
      if(s==='fuera'){fin='fuera';break}
      const sp=Math.hypot(vx,vy),S=SUP[s];
      if(arbolEn(h,x,y,0,x0,y0)){vx*=.2;vy*=.2}
      {const dh=Math.hypot(x-hy[0],y-hy[1]);
       if(dh>1.7){pasada=false;dprev=9}
       else if(dh<HOYO_R){
        if((sp<1.8&&dh<.8)||(sp<HOYO_VMAX&&dh<.5)){fin='hoyo';pts.push([x,y,0]);x=hy[0];y=hy[1];break}
        if(!pasada&&dh>dprev){ // punto de mayor acercamiento: ¿palo, borde o pasa de largo?
          pasada=true;
          if(dprev<.32&&sp>=HOYO_VMAX&&sp<9&&Math.random()<.55){
            ev.push({i:pts.length,tipo:'palo'});
            if(sp<6){fin='hoyo';pts.push([x,y,0]);x=hy[0];y=hy[1];break}
            vx*=-.3;vy*=-.3;
          }else if(dprev<.85&&sp<HOYO_VMAX*1.7&&Math.random()<.65){
            const a=(Math.random()<.5?-1:1)*(.4+Math.random()*.6),c=Math.cos(a),sn=Math.sin(a),k=.8;
            const nvx=(vx*c-vy*sn)*k,nvy=(vx*sn+vy*c)*k;vx=nvx;vy=nvy;ev.push({i:pts.length,tipo:'borde'});
          }
        }
        dprev=dh;
       }}
      const dec=S.dec*(h.lluvia&&s!=='arena'?1.3:1),ns=Math.max(0,sp-dec*DT);if(sp>0){vx*=ns/sp;vy*=ns/sp}
      let ax=0,ay=0;if(h.pend)for(const z of h.pend)if(Math.hypot(x-z[0],y-z[1])<z[2]){ax+=z[3];ay+=z[4]}
      vx+=ax*DT;vy+=ay*DT;
      x+=vx*DT;y+=vy*DT;
      if(ns<.04&&Math.hypot(ax,ay)<dec){break}
    }
    if(i%(paso||4)===0)pts.push([x,y,z]);
  }
  pts.push([x,y,0]);
  return {pts,fin,x,y,sup:superficie(h,x,y),t,ev};
}
// Velocidad inicial para que, sobre superficie llana de 'sup', la pelota recorra D metros
const _tabla={};
function velParaDistancia(D,sup,loftX){
  const loft=loftX==null?loftDe(D):loftX,S=SUP[sup]||SUP.calle,k=sup+'|'+loft.toFixed(3);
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
if(typeof module!=="undefined")module.exports={CANCHAS,simular,velParaDistancia,loftDe,statsDe,superficie,gauss,HOYO_R};
