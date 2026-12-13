import * as T from './node_modules/three/build/three.module.js'
import {plates} from './plates.js'

const W=1152,H=648,X=W/2,Y=H/2,white='#e8e8e8',ink='#101010'
const canvas=document.querySelector('canvas')
canvas.width=1920
canvas.height=1080
const ctx=canvas.getContext('2d',{alpha:false})
ctx.scale(5/3,5/3)
ctx.imageSmoothingQuality='high'
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const images={}
await Promise.all(['dawn','room','sky','studio','fashion','lookbook','runway','aura','strip'].map(async name=>{
  const img=new Image()
  img.src=`assets/${name}.jpg`
  await img.decode()
  images[name]=img
}))
await document.fonts.load('400 40px Inter')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1920,1080,false)
const clamp=x=>Math.max(0,Math.min(1,x))
const span=(x,a,b)=>clamp((x-a)/(b-a))
const mix=(a,b,t)=>a+(b-a)*t
function track(f,keys){
  for(let i=1;i<keys.length;i++){
    const [end,b]=keys[i], [start,a]=keys[i-1]
    if(f<=end)return mix(a,b,span(f,start,end))
  }
  return keys.at(-1)[1]
}
const out=(x,a,b)=>1-(1-span(x,a,b))**4
const ease=(x,a,b)=>{const p=span(x,a,b);return p<.5?8*p**4:1-8*(1-p)**4}
const rand=i=>{const x=43758.54*Math.sin(i*83.11+7.01);return x-Math.floor(x)}
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
const text=(label,x,y,size,color=ink,align='center',spacing=-.04,weight=400)=>{
  ctx.fillStyle=color
  ctx.textAlign=align
  ctx.textBaseline='middle'
  ctx.font=`${weight} ${size}px Inter`
  ctx.letterSpacing=`${size*spacing}px`
  ctx.fillText(label,x,y)
  return ctx.measureText(label).width
}
function handles(w,h,s=15,skew=0){
  for(const dx of [-1,1])for(const dy of [-1,1]){
    rect(X+dx*w/2-s/2,Y+dy*h/2+dx*dy*skew-s/2,s,s,ink)
  }
}
function logo(){
  const frame=surface(2304,1296),p=frame.getContext('2d')
  p.drawImage(images.sky,0,0,2304,1296)
  p.scale(2,2)
  p.fillStyle='#53caf6'
  const glyph=(x,d)=>{
    p.save()
    p.translate(x,0)
    p.fill(new Path2D(d),'evenodd')
    p.restore()
  }
  glyph(106,'M0 404V394Q21 394 32 368L101 178H115L192 373Q201 394 221 394V404H140V394Q169 394 161 372L145 330H65L50 372Q42 394 72 394V404ZM71 314H139L104 222Z')
  const piece='M0 252H47V272Q62 247 94 247C176 247 175 406 91 406Q63 406 47 387V439Q47 458 73 458V468H0V458Q23 458 23 439V277Q23 262 0 262ZM47 326C47 415 126 406 126 326C126 246 47 237 47 326Z'
  glyph(315,piece)
  glyph(475,piece)
  const a='M10 275Q30 247 69 247Q124 247 124 298V378Q124 395 142 395V404H102V382Q87 407 52 407C-12 407 -21 313 71 313H100V298Q100 266 68 266Q42 266 26 288ZM100 330H76C11 330 19 388 58 388Q100 388 100 346Z'
  glyph(635,a)
  glyph(783,'M0 252H44V285Q61 243 107 249V274Q46 265 46 330V382Q46 394 75 394V404H0V394Q21 394 21 382V277Q21 262 0 262Z')
  glyph(899,a)
  return frame
}
const screen=logo(),plate=plates(renderer,images,screen)
const glass=surface(1000,110),gc=glass.getContext('2d')
gc.filter='blur(10px)'
gc.drawImage(screen,636,593,1000,110,0,0,1000,110)
gc.fillStyle='rgba(184,247,238,.49)'
gc.fillRect(0,0,1000,110)
const photos=[]
for(const [img,cols,rows] of [[images.fashion,4,3],[images.lookbook,3,2],[images.runway,3,4]]){
  const w=img.width/cols,h=img.height/rows
  for(let i=0;i<cols*rows;i++){
    const pic=surface(720,960),width=Math.min(w-8,(h-8)*.75)
    pic.getContext('2d').drawImage(img,i%cols*w+(w-width)/2,Math.floor(i/cols)*h+4,width,h-8,0,0,720,960)
    photos.push(pic)
  }
}
function opening(frame){
  const t=frame/38
  ctx.drawImage(plate(0,t),0,0,W,H)
  ctx.save()
  ctx.globalAlpha=span(frame,12,25)
  ctx.beginPath()
  ctx.rect(295,275,565*span(frame,12,26),90)
  ctx.clip()
  const line=ctx.createLinearGradient(240,0,940,0)
  const p=span(frame,25,46)
  line.addColorStop(Math.max(0,p*1.28-.28),'white')
  line.addColorStop(Math.min(1,p*1.28+.001),'#bc345f')
  text('Imagine to have all your tool',X,Y-2,46,line,'center',-.062)
  ctx.restore()
  if(frame<64)return
  for(let i=0;i<58;i++){
    const wave=track(frame,[[64,0],[69,286],[72,497],[75,648],[79,798],[85,1010],[87,1070]])
    const h=Math.floor((wave-i*6+62*Math.sin(.16*i)+30*Math.cos(i*.38)+rand(i)*22)/14)*14
    rect(i*20,0,20.5,h,white)
    rect(i*20,h,20.5,14,['#fdaf68','#ffedab','#d762dc','#f8e19e'][Math.floor(rand(i+72)*4)])
  }
}
function intro(frame){
  if(frame<74)return
  ctx.save()
  for(const dx of [-1,1])for(const dy of [-1,1]){
    const f=frame-(dy>0?4:0)-(dx<0?1:0)
    if(f<75||f>=155)continue
    const x=f<87?73:f<95?144:f<118?432:f<120?288:144
    rect(X+dx*x-7.5,Y+dy*(f<87?55:108)-7.5,15,15,ink)
  }
  ctx.globalAlpha=span(frame,74,76)*(1-span(frame,146,151))
  if(frame<117){
    const label=frame<87?'in':frame<95?'in  one':'in one place'
    text(`{ ${label} }`,X,Y-2,46,ink,'center',-.061)
  }else{
    const f=out(frame,118,143),gap=96+24*f
    const color=frame<126?'#69203a':ink
    text('{ intro',X-gap/2,Y-2,46,color,'right',-.061)
    text('ducing }',X+gap/2,Y-2,46,color,'left',-.061)
    ctx.save()
    ctx.globalAlpha*=1-span(frame,118,134)
    for(const d of [-1,1])text(d<0?'←':'→',X+d*(280+148*f),Y,70,'#d8bfa8')
    ctx.restore()
    const index=frame<124?1:frame<133?0:frame<137?2:1
    for(let j=-1;j<=1;j++){
      const size=(j===0?49:29)*f+2
      ctx.drawImage(images.strip,(index+j+4)%3*320,0,320,320,X-20+41*j*f-size/2,Y-size/2,size,size)
    }
  }
  ctx.restore()
}
function office(frame){
  const t=track(frame,[[159,0],[166,.17],[189,.65],[196,.91],[215,1.24],[249,2.2]])
  const z=frame<216?1+.008*span(frame,159,215):1.63+.03*span(frame,216,249)
  ctx.drawImage(plate(1,t,z),0,0,W,H)
}
function prompt(frame){
  const full='Create a neo goth model for a clothing brand.'
  const punch=span(frame,266,267)-span(frame,315,317)
  const zoom=1+7.64*punch
  const typed=track(frame,[[250,0],[256,2],[264,8],[267,11],[268,12],[270,13],[275,14],[280,15],[283,16],[285,17],[288,18],[290,19],[292,20],[294,21],[296,22],[298,23],[300,23],[301,30],[302,31],[304,32],[305,33],[307,34],[309,35],[311,37],[313,38],[315,40],[319,42],[327,45]])
  const count=Math.floor(typed),submit=span(frame,350,356)**1.7
  const phrase=full.slice(0,Math.min(count,Math.floor(45*(1-submit))))
  ctx.save()
  ctx.font='450 18px Inter'
  ctx.letterSpacing='-.45px'
  const caret=-226+ctx.measureText(phrase).width
  const cursor=[409,475,460,482,473,466,458,451,533,527,521,516,510,592,587,582,626,622,703,699,694,731,726,847,838,918,904,983,943,1006,974,970,919,728,529,463,430,440,497,483,521,509,590,609,692,685,772,766,890][frame-267]??X
  ctx.translate(X+punch*(cursor-X-zoom*caret),Y)
  ctx.scale(zoom,zoom)
  ctx.drawImage(screen,-X,-Y,W,H)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-240,-23,480,46,18)
  ctx.shadowBlur=20
  ctx.shadowColor='#30789848'
  ctx.shadowOffsetY=9
  ctx.fillStyle='#cef1f2'
  ctx.fill()
  ctx.shadowColor='transparent'
  ctx.clip()
  ctx.drawImage(glass,-250,-27.5,500,55)
  if(punch){
    ctx.save()
    ctx.globalAlpha=punch
    ctx.fillStyle='#83d9e9'
    ctx.fillRect(-240,-24,480,48)
    ctx.filter='blur(15px)'
    ctx.drawImage(images.sky,-500,-320,1020,574)
    ctx.globalAlpha=punch*.40
    ctx.fillRect(-240,-24,480,48)
    ctx.restore()
  }
  ctx.lineWidth=1.2
  ctx.strokeStyle='#ffffffee'
  ctx.stroke()
  ctx.restore()
  text(phrase,-226,.7,18,ink,'left',-.025,450)
  if(count<full.length)rect(caret+2,-11,1.45,22,ink)
  const press=span(frame,325,328)-span(frame,328,331)
  ctx.save()
  ctx.translate(210,0)
  ctx.scale(1-.15*press,1-.15*press)
  ctx.fillStyle=frame<320||frame>348?'#f6d47c99':'#dcfdfac9'
  ctx.beginPath()
  ctx.roundRect(-14,-14,28,28,6)
  ctx.fill()
  ctx.translate(-submit*434,0)
  ctx.rotate(-submit*1.57)
  ctx.lineWidth=1.7
  ctx.strokeStyle=ink
  ctx.stroke(new Path2D('M0 9V-8M-6 -1L0 -8L6 -1'))
  ctx.restore()
  if(frame>316&&frame<329){
    const f=out(frame,316,327)
    ctx.translate(316-104*f,149-143*f)
    ctx.fillStyle=ink
    const mouse=new Path2D('M0 0L0 22L6 16L11 25L15 23L10 14L19 14Z')
    ctx.strokeStyle='white'
    ctx.lineWidth=2
    ctx.stroke(mouse)
    ctx.fill(mouse)
  }
  ctx.restore()
}
function badge(x,y,c,i){
  ctx.save()
  ctx.translate(x,y)
  ctx.lineWidth=2.4
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.strokeStyle=c
  ctx.beginPath()
  ctx.roundRect(-15,-15,30,30,7)
  if(!i)ctx.setLineDash([12,10])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.stroke(new Path2D(['M-3 -7Q-2 -2 3 -1Q-2 0 -3 5Q-4 0 -9 -1Q-4 -2 -3 -7M6 1V7M3 4H9','M-11 8L-6 3L-2 7L5 0L11 6M-2 -6A3 3 0 1 1 -8 -6A3 3 0 1 1 -2 -6','M-9 8L-4 -3L-1 2L3 0L8 8ZM8 -12V-4M4 -8H12'][i]))
  ctx.restore()
}
function build(t){
  const starts=[379,388,396,404],colors=['#c437b6','#669dd8','#e7c344','#aa435e']
  const slide=starts.reduce((a,b)=>a+ease(t,b-2,b+7),0)
  const move=span(t,373,375)
  const y=Y-62*span(t,375,401)*move-47*slide
  ctx.save()
  ctx.globalAlpha=span(t,358,365)
  const tint=ctx.createLinearGradient(350,0,800,0)
  tint.addColorStop(0,'#f3bb40')
  tint.addColorStop(.45,'#69aace')
  tint.addColorStop(1,'#692899')
  text('Building Image',mix(X,253,move),y,59-18*move,t<364?tint:ink,'center',-.026)
  ctx.restore()
  if(t<375)return
  ctx.save()
  ctx.globalAlpha=span(t,374,377)
  rect(141,y+48,1,510-y-48,'#505050')
  text('Working',111,544,31,'#868686','left',-.04)
  starts.forEach((start,i)=>{
    const a=out(t,start-1,start+5)
    if(!a)return
    ctx.globalAlpha=a
    const top=y+61+i*98+22*(1-a)
    if(i<3)badge(195,top,colors[i],i)
    const x=i===3?261:222
    const width=text(['Processing','Generating','Image','Assemble'][i],x,top+2,30,t<start+6?colors[i]:ink,'left',-.03)
    text(' - Asian neo goth',x+width,top+2,30,'#aaa','left',-.032)
    text('model portrait',x+width+51,top+33,30,'#aaa','left',-.032)
  })
  ctx.restore()
}
const mini=surface(24,32).getContext('2d')
mini.drawImage(photos[12],0,0,24,32)
const rgb=mini.getImageData(0,0,24,32).data
function dots(t){
  const s=18.3-2.1*ease(t,.54,.72)
  const cols=['#ba4a86','#a847aa','#f1aa76','#df767e','#e9c278']
  for(let i=0;i<768;i++){
    const r=rand(i),f=out(t,r**.37*.54,r**.37*.54+.052)
    if(!f)continue
    ctx.fillStyle=t<.50+r*.11?cols[Math.floor(rand(i+783)*5)]:`rgb(${rgb[i*4]},${rgb[i*4+1]},${rgb[i*4+2]})`
    ctx.beginPath()
    ctx.arc(X+(i%24-11.5)*s,Y+(Math.floor(i/24)-15.5)*s,s*f*(.49+.24*span(t,.65,.72)),0,Math.PI*2)
    ctx.fill()
  }
  ctx.save()
  ctx.globalAlpha=span(t,.65,.72)
  ctx.drawImage(photos[12],X-12*s,Y-16*s,24*s,32*s)
  ctx.restore()
}

const space=new T.Scene(),camera=new T.PerspectiveCamera(2*Math.atan(Y/760)*180/Math.PI,W/H,1,5000)
camera.position.z=760
function plane(img){
  const map=new T.CanvasTexture(img)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  space.add(mesh)
  return mesh
}
const cards=photos.map(plane)
function position(mesh,x,y,z,w,h,ry=0,rx=0,rz=0){
  const k=1-z/760
  mesh.visible=true
  mesh.position.set((x-X)*k,(Y-y)*k,z)
  mesh.rotation.set(rx,ry,rz)
  mesh.scale.set(w*k,h*k,1)
}
function clear(){space.children.forEach(m=>m.visible=false)}
function composite(blur=0,opacity=1){
  renderer.render(space,camera)
  ctx.save()
  if(blur)ctx.filter=`blur(${blur}px)`
  ctx.globalAlpha=opacity
  ctx.drawImage(renderer.domElement,0,0,W,H)
  ctx.restore()
}
function gallery(t){
  clear()
  const spread=span(t,526,552),pull=span(t,559,583)
  const fan=out(t,509,524)
  const list=[12,0,1,18,2,19,3,4,20,5,21,22,6,23,16,7,24,25]
  const starts=[443,453,460,470,477,483,490,502,510,512,514,520,526,535,539,543,547,550]
  const turn=out(t,466,486)
  const startW=track(t,[[443,391],[445,335],[452,270],[459,287],[461,327],[470,260],[483,300],[490,285],[502,302],[514,262],[521,250],[528,243],[540,219],[550,224]])
  list.forEach((id,i)=>{
    if(t<starts[i])return
    const j=starts.filter(s=>t>=s).length-1-i
    const stackX=X-turn*Math.min(j,7)*13
    const stackY=Y+Math.min(j,6)*fan*52-92*fan*Math.sin(span(t,513,529)*Math.PI)
    const targetX=i<12?-460+i*20:-264+(i-12)*153
    const path=mix(stackX,targetX,spread)+Math.sin(spread*Math.PI)*Math.max(0,i-11)*61+127*Math.sin(spread*Math.PI)
    const x=mix(path,i<12?208+i*5:211+(i-12)*51,pull)
    const targetY=i<12?557-i*14:[280,361,294,330,261,405][i-12]
    const y=mix(stackY,targetY,spread)
    const width=mix(startW/(1+.073*j),i<12?172:234,spread)*(1-.63*pull)
    const rot=mix(turn*(.41+.05*j),.35*Math.sin(1.7*i),spread)
    position(cards[id],x,Y+(y-Y)*(1-.44*pull),-j*148,width,width*4/3,rot,.04*Math.sin(i)*turn,.022*Math.cos(i)*turn)
  })
  if(t>=553){
    const x=856-270*out(t,557,569),y=Y+8*(1-pull)
    const id=t<559?8:t<563?26:t<567?27:t<571?9:t<574?28:t<577?29:t<580?15:t<584?10:t<585?14:11
    const w=track(t,[[553,253],[562,260],[570,295],[584,276],[588,313],[598,300],[609,286]])
    position(cards[id],x,y,170,w,w*4/3,-.19+.2*pull,0,-.03+.03*pull)
    if(t<563){
      const a=out(t,552,555)*(1-span(t,558,563))
      ctx.save()
      ctx.globalAlpha=a
      text('gets',x,108+35*(1-a),54)
      text('better',x,556-35*(1-a),54)
      ctx.restore()
    }
  }
  if(t>584){
    const a=out(t,584,592)
    ctx.save()
    ctx.globalAlpha=a*(1-span(t,609,616))
    text('you',92-130*(1-a),Y,65)
    text('create',890+130*(1-a),Y,65)
    ctx.restore()
  }
  composite(18*span(t,609,620),1-span(t,611,623))
}
function endCard(){
  const el=surface(1302,987),p=el.getContext('2d')
  p.scale(3,3)
  p.fillStyle='white'
  p.fillRect(0,0,434,293)
  p.fillRect(0,302,434,27)
  p.drawImage(images.studio,0,130,2720,1059,0,0,434,169)
  p.font='450 11.25px Inter'
  p.letterSpacing='-.23px'
  const color=p.createLinearGradient(0,196,0,264)
  color.addColorStop(0,ink)
  color.addColorStop(1,'white')
  p.fillStyle=color
  ;['Hyper-realistic cinematic lifestyle photography of a young creative professional',
    'using macbook pro outside. The person is working calmly, looking natural and',
    'focused, with relaxed body language and an authentic candid expression.',
    'The scene feels like a premium tech campaign, elegant but not overly staged.',
    'The Macbook pro is visible in a natural way, shown mostly from the back,',
    'with golden sunlight streaming through the windows.'].forEach((s,i)=>p.fillText(s,13,199+13.5*i,408))
  p.font='480 12.4px Inter'
  p.fillStyle=ink
  p.fillText('Nano Banana Pro',12,320)
  p.fillText('16x9',204,320)
  p.fillText('2k',407,320)
  return el
}
const endImage=endCard(),endPlane=plane(endImage),hero=plane(images.studio)
endPlane.material.transparent=true
const corners=[
  [291,296,783,296,291,347,783,347],
  [333,296,783,296,333,347,783,347],
  [334,264,790,240,305,385,772,418],
  [332,245,795,205,285,409,765,458],
  [330,234,797,185,272,421,760,485],
  [329,227,799,173,266,430,758,503],
  [329,223,800,165,263,434,757,513],
  [328,218,801,158,259,440,756,523],
  [328,218,801,157,258,440,755,524],
  [328,214,802,157,261,434,759,512],
  [333,179,809,162,310,379,792,404],
  [334,167,812,163,327,358,808,359]
]
function photoFlip(f){
  const points=corners[f-703]
  const pos=hero.geometry.attributes.position
  const h1=points[5]-points[1],h2=points[7]-points[3]
  const map=hero.material.map
  map.repeat.y=Math.min(1,(h1+h2)/540)
  map.offset.y=(1-map.repeat.y)*.27
  for(let i=0;i<4;i++){
    const d=i%2?h1/h2:1
    pos.setXYZ(i,(points[i*2]-X)*d,(Y-points[i*2+1])*d,760*(1-d))
  }
  pos.needsUpdate=true
  hero.frustumCulled=false
  hero.visible=true
  composite()
  for(let i=0;i<8;i+=2)rect(points[i]-4,points[i+1]-4,8,8,ink)
}
function outro(f){
  const t=track(f,[[604,0],[626,.47],[633,.72],[640,.98],[650,1.12],[698,2.26],[703,2.38],[707,2.49],[715,2.91],[736,3.85]])
  const rise=span(t,0,.38)
  ctx.save()
  ctx.globalAlpha=rise
  ctx.drawImage(plate(2,t),0,0,W,H)
  ctx.restore()
  if(t<.47)return
  if(f<703){
    const line=t<.72?'The AI':t<.98?'The AI powered platform':t<1.12?'The AI powered platform for':'The AI powered platform for modern creatives'
    ctx.save()
    ctx.globalAlpha=out(t,.47,.65)*(1-span(t,2.26,2.38))
    const width=text(line,X,Y,34,'white','center',-.03,380)
    handles(width+45,54,9,Math.sin((t-.47)*13)*13*(1-span(t,.92,1.27)))
    ctx.restore()
  }
  if(f<703)return
  clear()
  if(f<715)return photoFlip(f)
  const x=X-19*span(t,2.98,3.85)
  const y=Y+20-9*span(t,2.98,3.85)
  position(endPlane,x,y,250,434,329)
  composite()
  const appear=out(t,2.82,3.34)
  ctx.save()
  ctx.globalAlpha=appear
  for(const d of [-1,1]){
    ctx.save()
    ctx.translate(x+d*(203+50*appear),y-d*(78+8*Math.sin(t*5)))
    ctx.scale(.42*appear+.01,.42*appear+.01)
    ctx.beginPath()
    ctx.arc(0,0,26,0,Math.PI*2)
    ctx.fillStyle=d<0?'#ffec4c':'#54a3fa'
    ctx.fill()
    if(d<0)badge(0,0,'#b78b21',1)
    else{
      ctx.strokeStyle='#1768be'
      ctx.lineWidth=2
      ctx.stroke(new Path2D('M-15 -11H4V11H-15ZM4 -4L15 -10V10L4 4'))
    }
    ctx.restore()
  }
  ctx.restore()
}
window.draw=f=>{
  rect(0,0,W,H,white)
  if(f<87)opening(f)
  if(f<159)intro(f)
  else if(f<250)office(f)
  else if(f<357)prompt(f)
  else if(f<419)build(f)
  else if(f<443)dots((f-418)*.03)
  else if(f<623)gallery(f)
  if(f>=604)outro(f)
}
window.frameReady=true
if(!location.search){
  const start=performance.now()
  const play=now=>{
    window.draw(Math.min(736,Math.floor((now-start)/40)))
    if(now-start<29480)requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
