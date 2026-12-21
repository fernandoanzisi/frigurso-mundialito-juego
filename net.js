// Sala online por código: Supabase Realtime (solo broadcast, no guarda nada) con el protocolo Phoenix directo, sin librerías.
(function(root){
const URL_='wss://prvdfelblexbdwkoptwm.supabase.co/realtime/v1/websocket',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBydmRmZWxibGV4YmR3a29wdHdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MDg4NzUsImV4cCI6MjExMDA4NDg3NX0.neize_woNvHJjTjxmfv-DZc9sVCCyfK-gAd0NuPYFRI';
const WS_=function(u){return new (typeof WebSocket!=='undefined'?WebSocket:require('ws'))(u)};
function sala(codigo,onMsg,onEstado){
  const topic='realtime:mmjuego-'+codigo.toLowerCase();let ws,ref=0,hb=null,cerrada=false,listo=false,cola=[],reint=0;
  const send=o=>{try{ws.send(JSON.stringify(o))}catch(e){}};
  function abrir(){
    ws=new WS_(URL_+'?apikey='+KEY+'&vsn=1.0.0');
    ws.onopen=()=>{reint=0;send({topic,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:String(++ref),join_ref:'1'});clearInterval(hb);hb=setInterval(()=>send({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)}),20000)};
    ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
      if(m.event==='phx_reply'&&m.topic===topic&&m.payload&&m.payload.status==='ok'&&!listo){listo=true;onEstado&&onEstado('ok');cola.forEach(c=>enviar(c));cola=[]}
      else if(m.event==='phx_reply'&&m.payload&&m.payload.status==='error'&&m.topic===topic){onEstado&&onEstado('error')}
      else if(m.event==='broadcast'&&m.payload&&m.payload.event==='m')onMsg(m.payload.payload)};
    ws.onclose=()=>{clearInterval(hb);listo=false;if(cerrada)return;onEstado&&onEstado('caida');setTimeout(()=>{if(!cerrada){reint++;abrir()}},Math.min(5000,800*(reint+1)))};
    ws.onerror=()=>{};
  }
  function enviar(p){if(!listo){cola.push(p);if(cola.length>40)cola.shift();return}send({topic,event:'broadcast',payload:{type:'broadcast',event:'m',payload:p},ref:String(++ref)})}
  abrir();
  return {enviar,get ok(){return listo},cerrar(){cerrada=true;clearInterval(hb);try{ws.close()}catch(e){}}};
}
const API={sala,codigoNuevo(){const L='ABCDEFGHJKMNPQRSTUVWXYZ';let c='';for(let i=0;i<4;i++)c+=L[Math.floor(Math.random()*L.length)];return c}};
if(typeof module!=='undefined'&&module.exports){global.WebSocket=global.WebSocket||require('ws');module.exports=API}else root.NET=API;
})(typeof window!=='undefined'?window:globalThis);
