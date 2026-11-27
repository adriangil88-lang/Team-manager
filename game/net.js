/* Juego en red jugador-contra-jugador sin servidor propio: WebRTC DataChannel entre dos navegadores.
   La conexión se establece intercambiando dos códigos de texto (oferta/respuesta) por cualquier mensajería.
   El motor es determinista (semilla compartida): ambos clientes ejecutan la misma partida y solo se envían las respuestas
   de cada jugador (modelo "lockstep"). Mensajes JSON: hello, start, ans, sync, ping. */
(function(root){
'use strict';
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'}];
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/\s+/g,'')))));
const Net={ pc:null, dc:null, role:null, open:false, onmsg:null, onstate:null, ver:'bb-lockstep-1' };
function state(s){ Net.state=s; if(Net.onstate)Net.onstate(s); }
function wait(pc){ return new Promise(res=>{ if(pc.iceGatheringState==='complete')return res(); const f=()=>{ if(pc.iceGatheringState==='complete'){ pc.removeEventListener('icegatheringstatechange',f); res(); } }; pc.addEventListener('icegatheringstatechange',f); setTimeout(res,6000); }); }
function setup(dc){
  Net.dc=dc; dc.onopen=()=>{ Net.open=true; state('conectado'); }; dc.onclose=()=>{ Net.open=false; state('desconectado'); };
  dc.onmessage=ev=>{ let m=null; try{ m=JSON.parse(ev.data); }catch(e){ return; } if(m&&m.t==='ping')return; if(Net.onmsg)Net.onmsg(m); };
}
function mk(){ const pc=new RTCPeerConnection({iceServers:ICE}); Net.pc=pc; pc.onconnectionstatechange=()=>{ const s=pc.connectionState; if(s==='failed'||s==='disconnected'||s==='closed'){ Net.open=false; state('desconectado'); } }; return pc; }
Net.supported=()=>typeof RTCPeerConnection!=='undefined';
// Anfitrión: genera el código de oferta
Net.host=async function(){ Net.role='host'; state('creando'); const pc=mk(); setup(pc.createDataChannel('bb',{ordered:true})); await pc.setLocalDescription(await pc.createOffer()); await wait(pc); state('esperando respuesta'); return enc({v:Net.ver,sdp:pc.localDescription});};
// Invitado: recibe el código de oferta y genera el código de respuesta
Net.join=async function(code){ Net.role='guest'; const o=dec(code); if(o.v!==Net.ver)throw new Error('versión incompatible'); state('creando'); const pc=mk(); pc.ondatachannel=e=>setup(e.channel); await pc.setRemoteDescription(o.sdp); await pc.setLocalDescription(await pc.createAnswer()); await wait(pc); state('esperando conexión'); return enc({v:Net.ver,sdp:pc.localDescription}); };
// Anfitrión: aplica el código de respuesta del invitado
Net.accept=async function(code){ const o=dec(code); if(o.v!==Net.ver)throw new Error('versión incompatible'); await Net.pc.setRemoteDescription(o.sdp); state('conectando'); };
Net.send=function(m){ if(Net.dc&&Net.open){ Net.dc.send(JSON.stringify(m)); return true; } return false; };
Net.close=function(){ try{ if(Net.dc)Net.dc.close(); if(Net.pc)Net.pc.close(); }catch(e){} Net.open=false; Net.pc=null; Net.dc=null; Net.role=null; };
root.BBNet=Net;
if(typeof module!=='undefined')module.exports=Net;
})(typeof window!=='undefined'?window:globalThis);
