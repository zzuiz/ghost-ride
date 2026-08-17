const video=document.querySelector("#video"),view=document.querySelector("#view"),ctx=view.getContext("2d");
const start=document.querySelector("#start"),capture=document.querySelector("#capture"),ghostBtn=document.querySelector("#ghost");
const center=document.querySelector("#center"),cameraState=document.querySelector("#cameraState"),segState=document.querySelector("#segState"),handState=document.querySelector("#handState"),plateState=document.querySelector("#plateState"),gesture=document.querySelector("#gesture"),ghostText=document.querySelector("#ghostText"),hint=document.querySelector("#hint"),fpsEl=document.querySelector("#fps"),instruction=document.querySelector("#instruction");
let stream,seg,hands,plate=null,ghost=false,last=performance.now(),frames=0;

function resize(){if(video.videoWidth){view.width=video.videoWidth;view.height=video.videoHeight}}
function mirrorImage(source,targetCtx,w,h){targetCtx.save();targetCtx.translate(w,0);targetCtx.scale(-1,1);targetCtx.drawImage(source,0,0,w,h);targetCtx.restore()}

async function startCamera(){
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:"user"},audio:false});
  video.srcObject=stream;await video.play();resize();center.textContent="";document.querySelector(".stage").classList.add("ready");
  cameraState.textContent="LIVE";cameraState.classList.add("live");start.disabled=true;capture.disabled=false;ghostBtn.disabled=false;
  segState.textContent="READY";handState.textContent="READY";
  seg=new SelfieSegmentation({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${f}`});
  seg.setOptions({modelSelection:1});seg.onResults(render);
  hands=new Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`});
  hands.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:.55,minTrackingConfidence:.55});
  hands.onResults(handResult);requestAnimationFrame(loop);
 }catch(e){center.textContent="CAMERA PERMISSION REQUIRED"}
}
async function loop(t){
 if(video.readyState>=2)try{await seg.send({image:video})}catch(e){}
 frames++;if(t-last>1000){fpsEl.textContent=frames+" FPS";frames=0;last=t}requestAnimationFrame(loop)
}
function render(r){
 if(!view.width)resize();ctx.clearRect(0,0,view.width,view.height);
 if(!ghost){
  mirrorImage(video,ctx,view.width,view.height);
 }else if(plate){
  mirrorImage(plate,ctx,view.width,view.height);
  // Remove only the person from the live frame, leaving the captured room.
  const live=document.createElement("canvas");live.width=view.width;live.height=view.height;const l=live.getContext("2d");
  l.drawImage(video,0,0,view.width,view.height);
  l.globalCompositeOperation="destination-in";l.drawImage(r.segmentationMask,0,0,view.width,view.height);
  ctx.globalAlpha=.10;ctx.drawImage(l,0,0);ctx.globalAlpha=1;
 }else{
  mirrorImage(video,ctx,view.width,view.height);
 }
}
function handResult(r){
 handState.textContent=r.multiHandLandmarks?.length?"TRACKING":"SEARCHING";
 if(!r.multiHandLandmarks?.length){gesture.textContent="NONE";return}
 const h=r.multiHandLandmarks[0],d=Math.hypot(h[4].x-h[8].x,h[4].y-h[8].y);
 const pinched=d<.075;gesture.textContent=pinched?"PINCH":"OPEN";
 if(pinched&&!ghost)toggleGhost(true); if(!pinched&&ghost)toggleGhost(false);
 ctx.save();ctx.translate(view.width,0);ctx.scale(-1,1);drawConnectors(ctx,h,HAND_CONNECTIONS,{color:"#f26a7d",lineWidth:2});drawLandmarks(ctx,h,{color:"#e7c553",lineWidth:1,radius:3});ctx.restore();
}
function toggleGhost(on){ghost=on;ghostText.textContent=on?"GHOST 100%":"GHOST 0%";hint.textContent=on?"RELEASE TO REAPPEAR":"PINCH AGAIN — REAPPEAR";instruction.textContent=on?"PORTAL ACTIVE • YOU ARE INVISIBLE":"CAPTURE BACKGROUND → STEP IN → PINCH";ghostBtn.textContent=on?"DEACTIVATE GHOST":"GHOST MODE"}
capture.onclick=()=>{
 resize();plate=document.createElement("canvas");plate.width=view.width;plate.height=view.height;const p=plate.getContext("2d");p.drawImage(video,0,0,plate.width,plate.height);
 plateState.textContent="CAPTURED";instruction.textContent="BACKGROUND LOCKED • STEP INTO FRAME";ghostBtn.disabled=false;
}
ghostBtn.onclick=()=>toggleGhost(!ghost);start.onclick=startCamera;addEventListener("resize",resize);
