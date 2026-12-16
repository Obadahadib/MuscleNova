// Original low-poly training mannequin. Coordinates are schematic landmarks,
// not muscle boundaries. A point on a deep muscle marks its surface region.
const points={
 'Biceps brachii':[56,-53,12],Brachialis:[60,-37,9],Brachioradialis:[67,-22,9],
 'Triceps brachii':[56,-51,-13],'Forearm flexors':[70,-8,10],'Forearm extensors':[70,-8,-10],
 'Flexor carpi radialis':[75,2,7],'Flexor carpi ulnaris':[69,6,6],
 'Extensor carpi radialis brevis':[75,1,-7],'Extensor carpi ulnaris':[68,6,-6],
 'Anterior deltoid':[44,-83,16],'Lateral deltoid':[55,-79,9],'Posterior deltoid':[47,-78,-16],
 'Rotator cuff':[38,-81,-18],'Serratus anterior':[36,-52,14],Supraspinatus:[30,-87,-17],
 Infraspinatus:[30,-70,-22],'Teres minor':[39,-63,-18],Subscapularis:[32,-76,18],
 'Pectoralis major':[21,-72,23],'Clavicular portion':[18,-82,22],'Sternal portion':[9,-66,23],
 'Pectoralis minor':[30,-67,21],Subclavius:[30,-86,17],
 'Latissimus dorsi':[29,-45,-20],Trapezius:[9,-84,-21],Rhomboids:[16,-66,-22],
 'Erector spinae':[8,-23,-19],'Teres major':[37,-58,-17],'Levator scapulae':[17,-93,-15],
 Quadriceps:[22,50,21],'Rectus femoris':[20,37,21],'Vastus lateralis':[32,56,17],
 'Vastus medialis':[14,69,16],'Vastus intermedius':[23,62,18],Hamstrings:[21,47,-21],
 'Biceps femoris':[29,60,-17],Semitendinosus:[14,58,-18],Semimembranosus:[17,69,-15],
 'Gluteal muscles':[16,9,-23],Adductors:[8,40,16],Abductors:[37,20,12],
 Gastrocnemius:[22,111,-17],Soleus:[22,130,-12],'Tibialis anterior':[25,116,14],
 'Gluteus maximus':[22,22,-23],'Gluteus medius':[34,6,-16],'Gluteus minimus':[36,16,-14],
 'Fibularis longus':[32,106,11]
}
export const landmark=name=>points[name] instanceof Array?points[name]:null
// Each ring defines its height, center and two radii. Build actual 3D faces
// once, then transform the vertices for display and hit testing.
function model(){
  const faces=[],n=20
  function tube(group,rings,side=1){
    const layers=rings.map(([y,x,z,w,d])=>Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n
      return [side*x+w*Math.cos(a),y,z+d*Math.sin(a)]
    }))
    for(let i=1;i<layers.length;i++){
      const a=layers[i-1],b=layers[i]
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        faces.push({group,quad:[a[j],a[k],b[k],b[j]]})
      }
    }
  }
  tube('',[[-163,0,0,0,0],[-160,0,0,12,12],[-151,0,0,18,19],[-134,0,1,18,20],[-121,0,5,14,16],[-115,0,8,7,10],[-114,0,8,0,0]])
  tube('',[[-127,0,0,11,11],[-104,0,0,13,13],[-90,0,0,26,16]])
  tube('Core',[[-106,0,0,12,11],[-91,0,0,39,19],[-76,0,0,46,22],[-54,0,0,41,20],[-27,0,0,29,17],[-12,0,0,29,16],[3,0,0,34,19],[15,0,0,36,19],[28,0,0,20,14],[30,0,0,0,0]])
  for(const s of [-1,1]){
    const part=(group,rings)=>tube(group,rings,s)
    part('Shoulders',[[-94,39,0,1,1],[-91,41,0,12,12],[-84,46,0,15,16],[-73,49,0,15,16],[-62,52,0,11,12]])
    part('Arms',[[-72,49,0,11,12],[-53,55,0,13,14],[-39,60,0,10,11],[-30,63,0,8,9],[-19,66,0,10,10],[0,72,1,7,7],[12,75,1,5,5]])
    part('',[[10,75,1,5,6],[20,77,2,7,8],[33,80,2,5,6],[36,80,2,0,0]])
    part('Legs',[[1,17,0,14,15],[17,18,0,20,22],[37,20,1,19,21],[59,21,2,16,17],[78,22,3,11,13],[88,22,2,11,12],[103,22,-1,13,15],[115,22,-2,12,14],[140,22,-1,7,8],[151,22,0,7,7]])
    part('',[[147,22,0,7,8],[154,22,4,9,13],[160,22,10,10,20],[165,22,10,10,20],[166,22,10,0,0]])
  }
  return faces
}
const faces=model()
export function atlas(canvas,active,select,muscles=[],open=()=>{},focus=null){
  const ctx=canvas.getContext('2d')
  let angle=focus&&landmark(focus.name)?.[2]<0?Math.PI:0,zoom=1,drag,dx=0,dy=0,markers=[],polys=[]
  const hover=canvas.parentElement.querySelector('output')
  const hint=()=>focus?.name||active+' · select a point'
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(h/360,w/190)*zoom
    const ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=w*ratio;canvas.height=h*ratio
    ctx.scale(ratio,ratio)
    const c=Math.cos(angle),s=Math.sin(angle)
    const project=([x,y,z])=>[w/2+dx+(x*c+z*s)*scale,h/2+dy+y*scale,z*c-x*s]
    polys=[]
    for(const {group,quad} of faces){
      const pts=quad.map(project)
      const [a,b,,d]=pts
      const u=b.map((v,i)=>v-a[i]),v=d.map((p,i)=>p-a[i])
      const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
      if(nz>=0)continue
      const light=(.42*nx+.48*ny-.72*nz)/Math.hypot(nx,ny,nz)
      const [x,y,z]=quad[0]
      const g=group!=='Core'?group:z<0&&y<0?'Back':y>=-91&&y<-54?'Chest':''
      const path=new Path2D()
      pts.forEach(([x,y])=>path.lineTo(x,y))
      path.closePath()
      const color=g===active?`hsl(224 86% ${38+23*light}%)`:`hsl(216 31% ${58+26*light}%)`
      polys.push({depth:pts.reduce((t,p)=>t+p[2],0),path,g,color})
    }
    polys.sort((a,b)=>a.depth-b.depth)
    for(const p of polys){
      ctx.strokeStyle=ctx.fillStyle=p.color
      ctx.lineWidth=.8;ctx.stroke(p.path);ctx.fill(p.path)
    }
    markers=[]
    for(const m of focus?[focus]:muscles.filter(m=>m.group===active)){
      const point=landmark(m.name)
      if(!point)continue
      for(const sign of [-1,1]){
        const [x,y,z]=project([point[0]*sign,point[1],point[2]])
        if(point[2]*c<0||z<0)continue
        markers.push({x,y,m})
        ctx.beginPath();ctx.arc(x,y,focus?7:4.4,0,Math.PI*2)
        ctx.fillStyle='#beff60';ctx.fill();ctx.strokeStyle='#10264d';ctx.lineWidth=1.5;ctx.stroke()
      }
    }
    if(hover)hover.textContent=markers.length?hint():'Rotate to see the other side'
  }
  function nearest(e){
    return markers.map(p=>({...p,d:Math.hypot(p.x-e.offsetX,p.y-e.offsetY)})).sort((a,b)=>a.d-b.d).find(p=>p.d<11)
  }
  canvas.onpointerdown=e=>{drag=[e.offsetX,e.offsetY,angle,dx,dy];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!drag){if(hover)hover.textContent=nearest(e)?.m.name||hint();return}
    const x=e.offsetX-drag[0],y=e.offsetY-drag[1]
    if(e.shiftKey)dx=Math.max(-canvas.clientWidth/2,Math.min(canvas.clientWidth/2,drag[3]+x))
    else angle=drag[2]+x/65
    dy=Math.max(-450,Math.min(450,drag[4]+y));draw()
  }
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5){
      const mark=nearest(e)
      if(mark&&!focus){drag=null;open(mark.m.id);return}
      ctx.save();ctx.resetTransform()
      const hit=polys.slice().reverse().find(p=>ctx.isPointInPath(p.path,e.offsetX,e.offsetY))
      ctx.restore()
      if(hit?.g&&!focus){active=hit.g;select(active)}
    }
    drag=null;draw()
  }
  canvas.onpointercancel=()=>{drag=null}
  canvas.parentElement.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
    const v=b.dataset.view
    if(v==='Front'||v==='Reset')angle=0
    if(v==='Reset'){zoom=1;dx=0;dy=0}
    if(v==='Back')angle=Math.PI
    if(v==='+'||v==='−')zoom=Math.min(3,Math.max(.7,zoom+(v==='+'?.25:-.25)))
    draw()
  })
  draw()
  return draw
}
