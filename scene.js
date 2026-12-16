// Orthographic projection. Static geometry is cached between camera movements.
const canvas=$('canvas'), layer=document.createElement('canvas'), screen=canvas.getContext('2d'), ctx=layer.getContext('2d')
let angle=Math.PI/4, scale, paused=matchMedia('(prefers-reduced-motion:reduce)').matches, start=null, frame, visible=true
const cyan='#47ffe4', blue='#54baff', violet='#ab89ff'
const modules=[
 [0,0,cyan,'API Gateway',5,182],
 [-251,0,blue,'ResearchOS',0,87],
 [0,-251,violet,'ATOM V2',1,84],
 [251,0,blue,'PostgreSQL',5,84],
 [0,251,cyan,'LogStream',2,78]
]
const labels=modules.map(([x,z,c,title,id])=>{
 let b=document.createElement('button');b.className='node';b.style.setProperty('--c',c);b.textContent=title;b.onclick=()=>show(id);$('#labels').append(b);return b
})
function project(x,z,h=0){
 return [400+.92*(x*Math.cos(angle)-z*Math.sin(angle)),332+.53*(x*Math.sin(angle)+z*Math.cos(angle))-h]
}
function line(points,color,width=1,fill=null,glow=0,g=ctx){
 g.beginPath();points.forEach(p=>g.lineTo(...p));g.strokeStyle=color;g.lineWidth=width
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 g.shadowBlur=glow*scale;g.shadowColor=color;g.stroke();g.shadowBlur=0
}
function light(g,[x,y],c,r){
 const gradient=g.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,c);gradient.addColorStop(1,c.slice(0,7)+'00')
 g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2)
}
function slab(x,z,y,r,h,c,glass=false,round=false){
 const corners=round?Array.from({length:52},(_,i)=>[r*Math.cos(i*Math.PI/26),r*Math.sin(i*Math.PI/26)]):[[-r,-r],[r,-r],[r,r],[-r,r]]
 const plane=t=>corners.map(([u,v])=>project(x+u,z+v,t))
 const a=plane(y),b=plane(y+h)
 const [px,py]=project(x,z,y)
 const grad=ctx.createLinearGradient(px-r,py,px+r,py)
 ;[0,.26,.49,.51,.8,1].forEach((n,i)=>grad.addColorStop(n,glass?c+['50','0a','34','70','09','55'][i]:['#163654','#0b192e','#224161','#091328','#132540','#081524'][i]))
 a.forEach((p,i)=>{
 let j=(i+1)%a.length
 if(a[j][0]<p[0])line([p,a[j],b[j],b[i]],round?'transparent':c+'70',.9,grad)
 })
 const top=ctx.createLinearGradient(px-r,py-r,px+r,py)
 top.addColorStop(0,glass?c+'66':'#254768');top.addColorStop(.55,glass?c+'12':'#10233b');top.addColorStop(1,c+'66')
 line([...b,b[0]],c,1.3,top,glass?9:3)
 line([...a,a[0]].filter(p=>p[1]>=py-.01).sort((u,v)=>u[0]-v[0]),c,1.5,null,8)
}
function model([x,z,c,title,id,height]){
 const center=!x&&!z,r=center?78:44,db=title==='PostgreSQL'
 const p=(u,v,h)=>project(x+u,z+v,h)
 light(ctx,p(0,0,0),c+'45',r*1.9)
 slab(x,z,0,r+9,9,c)
 for(let i=0;i<3;i++){
 const y=14+i*(center?25:19)
 slab(x,z,y,r,center?18:14,c,false,db)
 if(!db){
 for(let k=0;k<3;k++)line([p(-r+9+k*7,r,y+6),p(-r+12+k*7,r,y+6)],c,2,null,5)
 for(let k=0;k<9;k++)line([p(r,5+k*4,y+3),p(r,5+k*4,y+10)],'#050d1a',1.7)
 }
 }
 if(center){
 light(ctx,p(0,0,112),c+'88',112)
 slab(x,z,94,63,6,c,true)
 slab(x,z,109,32,38,c,true)
 slab(x,z,101,59,66,c,true)
 slab(x,z,169,61,4,c,true)
 for(let j=0;j<3;j++){
 let t=179+j*10
 line([p(-18,18,t),p(0,0,t-11),p(18,-18,t)],'#e2ffff',3,null,11)
 }
 }else if(!db){
 slab(x,z,71,24,4,c,true)
 for(let i=-1;i<=1;i++)line([p(-11,i*7,76),p(11,i*7,76)],c,2,null,5)
 }else slab(x,z,69,30,3,c,true,true)
}
function draw(){
 const bounds=canvas.getBoundingClientRect()
 scale=Math.min(devicePixelRatio,2)*bounds.width/800
 layer.width=canvas.width=Math.round(800*scale);layer.height=canvas.height=Math.round(650*scale)
 for(const g of [ctx,screen])g.setTransform(scale,0,0,scale,0,0)
 for(let i=-800;i<=800;i+=32){
 line([project(i,-800),project(i,800)],'#397ca52d',.8)
 line([project(-800,i),project(800,i)],'#397ca52d',.8)
 for(let j=-640;j<=640;j+=32){
 let [x,y]=project(i,j)
 ctx.fillStyle=(i*31+j*13)%224===0?'#63daff99':'#5194bd66';ctx.fillRect(x,y,1.6,1.6)
 }
 }
 for(let [x,z,c] of modules.slice(1)){
 for(let k=-2;k<=2;k++){
 const p=t=>project(x*t+(z?k*9:0),z*t+(x?k*9:0))
 line([p(.2),p(1.7)],c+(k?'67':'ef'),k?1:2,null,k?0:10)
 light(ctx,p(1.37+k*.06),c,4)
 }
 }
 ctx.globalCompositeOperation='destination-in'
 ctx.save();ctx.translate(400,315);ctx.scale(1,.76)
 const fade=ctx.createRadialGradient(0,0,170,0,0,399);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent')
 ctx.fillStyle=fade;ctx.fillRect(-400,-400,800,800);ctx.restore();ctx.globalCompositeOperation='source-over'
 ;[...modules].sort((a,b)=>project(...a.slice(0,2))[1]-project(...b.slice(0,2))[1]).forEach(model)
 modules.forEach(([x,z,c,title,id,h],i)=>{
 const [u,v]=project(x,z,h+21+(i===0?64:0))
 labels[i].style.left=u/8+'%';labels[i].style.top=v/6.5+'%'
 })
 render()
}
function render(now=performance.now()){
 cancelAnimationFrame(frame)
 screen.clearRect(0,0,800,650);screen.drawImage(layer,0,0,800,650)
 let elapsed=start===null?-1:now-start
 modules.slice(1).forEach(([x,z,c,title],i)=>{
 const active=elapsed>=i*850&&elapsed<(i+1)*850
 if(active)$('#status').textContent=title
 if(paused&&!active)return
 const phase=active?(elapsed-i*850)/850:(now/2900+i*.33)%1
 const t=.35+.44*phase
 const pos=project(x*t,z*t)
 light(screen,pos,c,active?24:11);light(screen,pos,'#ffffff',active?7:4)
 })
 if(elapsed>=3400){start=null;$('#status').textContent='Trace complete';$('#send').disabled=false}
 if(visible&&(!paused||start!==null))frame=requestAnimationFrame(render)
}
$('#send').onclick=()=>{start=performance.now();$('#send').disabled=true;render()}
function toggle(){
 $('#pause').innerHTML=icon(paused?'play':'pause');$('#pause').setAttribute('aria-label',paused?'Resume motion':'Pause motion');render()
}
$('#pause').onclick=()=>{paused=!paused;toggle()}
let prev
canvas.onpointerdown=e=>{prev=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=(e.clientX-prev)*.006;prev=e.clientX;draw()}}
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();angle=e.key==='Home'?Math.PI/4:angle+(e.key==='ArrowLeft'?-.1:.1);draw()}}
new ResizeObserver(draw).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render()}).observe(canvas)
draw();toggle()
