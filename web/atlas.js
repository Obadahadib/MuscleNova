// Orthographic projection of a small procedural 3D point model. No medical mesh.
export function atlas(canvas,active,select){
 const ctx=canvas.getContext('2d')
 let angle=0,zoom=1,drag,marks=[],offset=0
 const pieces=[[0,-136,0,23,27,19,''],[0,-102,0,12,16,12,''],[0,-36,0,40,58,21,''],[0,14,0,37,26,21,'']]
 for(const side of [-1,1]){
 const part=(x,...p)=>pieces.push([side*x,...p])
 part(49,-80,0,16,17,17,'Shoulders')
 part(57,-47,0,12,25,11,'Arms')
 part(66,-4,0,9,24,9,'Arms')
 part(70,23,0,8,11,7,'')
 part(21,-72,14,21,19,10,'Chest')
 part(20,-58,-13,22,37,12,'Back')
 part(21,54,0,18,42,18,'Legs')
 part(22,122,0,12,34,13,'Legs')
 part(22,159,6,12,7,18,'')
 }
 function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=h/365*zoom
 canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2)
 const c=Math.cos(angle),s=Math.sin(angle)
 marks=pieces.map(([x,y,z,rx,ry,rz,g])=>({x:w/2+(x*c+z*s)*scale,y:h/2+y*scale+offset,z:z*c-x*s,rx:Math.hypot(rx*c,rz*s)*scale,ry:ry*scale,g})).sort((a,b)=>a.z-b.z)
 marks.forEach(({x,y,rx,ry,g})=>{
 const grad=ctx.createLinearGradient(x-rx,y,x+rx,y)
 const colors=g===active?['#133ace','#598bff','#153ec9']:['#92a7c7','#e7effc','#788eae']
 colors.forEach((v,i)=>grad.addColorStop(i/2,v))
 ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()
 })
 }
 canvas.onpointerdown=e=>{drag=[e.offsetX,e.offsetY,angle,offset];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){angle=drag[2]+(e.offsetX-drag[0])/65;offset=Math.max(-120,Math.min(120,drag[3]+e.offsetY-drag[1]));draw()}}
 canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5){
 const hit=marks.slice().reverse().find(p=>((e.offsetX-p.x)/p.rx)**2+((e.offsetY-p.y)/p.ry)**2<1)
 if(hit?.g){active=hit.g;select(active)}
 }drag=null;draw()
 }
 canvas.onpointercancel=()=>drag=null
 canvas.parentElement.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
 const v=b.dataset.view
 if(v==='Front'||v==='Reset')angle=0
 if(v==='Reset'){zoom=1;offset=0}
 if(v==='Back')angle=Math.PI
 if(v==='+'||v==='−')zoom=Math.min(2,Math.max(.7,zoom+(v==='+'?.15:-.15)))
 draw()
 })
 draw()
}
