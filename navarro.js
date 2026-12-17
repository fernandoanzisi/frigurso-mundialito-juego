// Cancha del Golf Club Navarro (plano "Mundialito Match Play"): 18 hoyos en dos vueltas de par 36.
// Pares reales del plano. Largos típicos de footgolf (par 3 ≈ 85 m, par 4 ≈ 145 m, par 5 ≈ 225 m).
// Los trazados siguen la dirección de las flechas del plano; el agua y la arena, donde las muestra.
(function(root){
const CL=CANCHAS;
const CLASICA=CL.slice();
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// bosque a los dos lados de la calle (el plano lo muestra cerrado), con claros
function arbolado(p,ancho,R){
  const out=[],g=p[p.length-1];
  for(let i=0;i<p.length-1;i++){
    const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
    for(let s=6;s<L;s+=12+R()*5){
      const x=a[0]+dx*s/L,y=a[1]+dy*s/L;
      for(const lado of [-1,1]){
        if(R()<.14)continue;
        const off=ancho/2+5+R()*11,tx=x+nx*off*lado,ty=y+ny*off*lado;
        if(Math.hypot(tx-g[0],ty-g[1])<9)continue;
        out.push([+tx.toFixed(1),+ty.toFixed(1),+(3.6+R()*1.7).toFixed(1)])}}}
  // fondo detrás del green
  for(let k=-1;k<=1;k++)out.push([+(g[0]+k*15).toFixed(1),+(g[1]+17+R()*4).toFixed(1),4.6]);
  return out}
function mk(o){
  const ancho=o.ancho||28,p=o.p,g=p[p.length-1],R=mulb(o.num*7919+3);
  return {par:o.par,num:o.num,nombre:'Hoyo '+o.num+' · '+o.nom,ancho,linea:p,green:[g[0],g[1],13],hoyo:[g[0]+2,g[1]+2],
    agua:o.agua||[],arena:o.arena||[],arboles:arbolado(p,ancho,R),pend:o.pend||[],viento:o.v||[1,.4],lluvia:false,nota:o.nota||'',salidaDif:!!o.sd}}
const NAV1=[
 mk({num:1,par:4,nom:'La Casa Club',p:[[0,0],[3,60],[12,108],[20,146]],arena:[[10,134,5],[34,148,5]],v:[1.2,.6],nota:'Salís frente a la casa club y subís entre el bosque.'}),
 mk({num:2,par:5,nom:'La Cañada',p:[[0,0],[0,70],[3,140],[6,226]],arena:[[-14,170,6],[18,214,5]],pend:[[4,120,18,.6,0]],v:[-1.6,.4],sd:1,nota:'Par 5 derecho, salida diferenciada. Pegale fuerte.'}),
 mk({num:3,par:4,nom:'El Pasillo',p:[[0,0],[-5,60],[-12,108],[-16,148]],arena:[[-31,150,5],[-3,152,5]],v:[1.0,-.5],nota:'Bajás entre dos filas de árboles; arena junto al green.'}),
 mk({num:4,par:3,nom:'La Arena',ancho:24,p:[[0,0],[0,86]],arena:[[-12,90,5.5],[13,80,5],[0,102,5]],v:[1.4,.6],nota:'Par 3 cercado de arena.'}),
 mk({num:5,par:4,nom:'El Callejón',p:[[0,0],[-2,70],[2,148]],pend:[[0,100,16,-.5,.2]],v:[-1.0,.8],sd:1,nota:'Largo y derecho, salida diferenciada.'}),
 mk({num:6,par:4,nom:'La Subida',p:[[0,0],[6,70],[14,146]],arena:[[-1,140,5]],v:[1.6,-.4],nota:'Se levanta apenas hacia la derecha.'}),
 mk({num:7,par:5,nom:'La Diagonal Larga',p:[[0,0],[-14,60],[-36,130],[-52,185],[-60,228]],arena:[[-73,222,5],[-46,238,5]],v:[2.2,-.8],sd:1,nota:'Par 5 en diagonal hacia la izquierda, salida diferenciada.'}),
 mk({num:8,par:3,nom:'Los Bunkers',ancho:24,p:[[0,0],[4,48],[8,84]],arena:[[-4,88,5],[20,86,5],[8,101,5],[24,70,4]],pend:[[8,84,14,.4,-.3]],v:[-1.2,.9],nota:'Green rodeado de arena y con lomada.'}),
 mk({num:9,par:4,nom:'La Vuelta',p:[[0,0],[-14,56],[-36,104],[-52,146]],arena:[[-67,150,5],[-42,162,5]],v:[1.4,-.6],nota:'Curva a la izquierda, bunkers en el green.'})];
const NAV2=[
 mk({num:10,par:5,nom:'El Rodeo',p:[[0,0],[6,60],[2,120],[-22,176],[-44,226]],arena:[[-31,198,6]],v:[1.8,-.5],sd:1,nota:'Par 5 que se curva a la izquierda, salida diferenciada.'}),
 mk({num:11,par:3,nom:'Entre Arenas',ancho:24,p:[[0,0],[0,86]],arena:[[-11,82,5.5],[12,84,5.5],[0,99,5],[0,70,4]],v:[-1.0,.8],nota:'Par 3 con arena por todos lados.'}),
 mk({num:12,par:4,nom:'La Diagonal',p:[[0,0],[6,70],[18,146]],arena:[[31,150,5]],v:[1.2,.4],nota:'Sube en diagonal hacia la derecha.'}),
 mk({num:13,par:3,nom:'El Estanque',ancho:24,p:[[0,0],[-2,44],[-4,84]],agua:[[-23,76,10],[-27,54,6]],arena:[[8,92,5]],v:[1.6,.5],nota:'Estanque junto al green: ojo con el agua a la izquierda.'}),
 mk({num:14,par:4,nom:'Hacia el Fondo',p:[[0,0],[-6,70],[-8,148]],arena:[[-23,142,5]],pend:[[-6,100,16,.5,0]],v:[-1.4,.6],sd:1,nota:'Salida diferenciada, hacia el fondo del campo.'}),
 mk({num:15,par:4,nom:'El Lago',p:[[0,0],[-4,64],[-12,110],[-20,146]],agua:[[-41,146,12],[-35,120,8]],arena:[[-4,154,5]],v:[2.0,-.4],nota:'Lago a la izquierda del green.'}),
 mk({num:16,par:5,nom:'Costa del Lago',p:[[0,0],[0,70],[4,142],[8,226]],agua:[[-27,40,10],[-31,150,9]],arena:[[22,214,5],[-8,238,5]],v:[2.4,1.0],sd:1,nota:'Largo y derecho, con agua a la izquierda. Salida diferenciada.'}),
 mk({num:17,par:4,nom:'Los Bunkers del Fondo',p:[[0,0],[3,66],[10,146]],arena:[[-14,60,5],[16,64,5],[-12,142,5]],v:[1.0,-.8],nota:'Arena a la salida y al llegar al green.'}),
 mk({num:18,par:4,nom:'Cierre en la Casa Club',p:[[0,0],[0,56],[24,104],[56,140]],arena:[[71,144,5],[44,152,5]],v:[-1.4,.6],nota:'Curvás a la derecha hacia la casa club.'})];
const CURSOS={clasica:{n:'Clásica',arr:CLASICA},nav1:{n:'Navarro · Vuelta 1',arr:NAV1},nav2:{n:'Navarro · Vuelta 2',arr:NAV2}};
function ponCurso(k){const a=(CURSOS[k]||CURSOS.clasica).arr;CL.length=0;a.forEach(x=>CL.push(x))}
const API={CURSOS,ponCurso,NAV1,NAV2,CLASICA};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.NAVARRO=API;
})(typeof window!=='undefined'?window:globalThis);
