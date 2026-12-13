import * as T from './node_modules/three/build/three.module.js'

const fragmentShader=`
uniform sampler2D plate,sky,palette;
uniform float time,zoom;
uniform int mode;
varying vec2 v;
vec3 thermal(float x){
  vec3 a=vec3(.65,.47,.97),b=vec3(.96,.54,.82),c=vec3(.96,.32,.12),d=vec3(1.,.97,.58);
  x=fract(x)*4.;
  if(x<1.)return mix(a,b,x);
  if(x<2.)return mix(b,c,x-1.);
  if(x<3.)return mix(c,d,x-2.);
  return mix(d,a,x-3.);
}
float rnd(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
void main(){
  vec2 p=v;
  float t=time;
  vec3 color;
  if(mode==0){
    float g=smoothstep(1.09,1.50,t);
    float offset=.26*g;
    float band=step(1.-offset,p.y)-step(offset,p.y)*.12;
    p.x-=band*g*.106;
    p.x-=.011*sin(t*4.+p.y*2.);
    p.y-=.007*sin(t*5.-1.);
    p=(p-.5)*.974+.5;
    vec3 im=texture2D(plate,p).rgb;
    vec3 base=texture2D(plate,vec2(.1,p.y)).rgb;
    float k=smoothstep(.018,.21,length(im-base));
    float h=smoothstep(.59,1.12,t);
    vec3 bottom=mix(vec3(.91,.75,.65),vec3(.94,.51,.43),smoothstep(1.,1.91,t));
    vec3 bg=mix(base,mix(bottom,vec3(.65,.53,.91),p.y),h);
    vec3 subject=texture2D(palette,vec2((t*4.75+.5)/10.,(.84-p.y)*.97+.1)).rgb;
    color=mix(bg,mix(im,subject,.88),k);
    float l=min(abs(abs(v.y-.5)-(.5-offset)),abs(abs(v.y-.5)-(.5-offset*.5)));
    color+=.25*g*(1.-smoothstep(.00025,.0016,l));
  }else if(mode==1){
    vec2 center=vec2(.5002,.4866);
    p=mix(vec2(.5),center,smoothstep(1.5,5.7,zoom))+(p-.5)/zoom;
    color=texture2D(plate,p).rgb;
    vec2 q=(p-center)/vec2(.1645,.1665)+.5;
    bool monitor=min(q.x,q.y)>=0.&&max(q.x,q.y)<=1.;
    float lum=dot(color,vec3(.28,.56,.16));
    if(monitor)color=texture2D(sky,q).rgb;
    float heat=lum*.77+p.x*.07+p.y*.21+.72*t-.02;
    vec3 hot=thermal(heat);
    float edge=.644+clamp((p.y-.63)*1.10,0.,.066);
    float glass=smoothstep(.124,.129,p.x)*(1.-smoothstep(edge-.001,edge+.002,p.x));
    glass*=smoothstep(.302,.405,p.y)*(1.-smoothstep(.796,.802,p.y))*smoothstep(.22,.58,lum);
    float heatPhase=mix(.48,1.0,smoothstep(.76,.91,t))+.74*(t-.91);
    hot=mix(hot,thermal(heatPhase+p.x*.06+(lum-.9)*.14),glass);
    float mask=mix(smoothstep(.69,.88,t),smoothstep(1.12,1.235,t),glass);
    float stone=(1.-smoothstep(.32,.39,p.y))*(1.-smoothstep(.11,.22,abs(p.x-.49)-p.y*.2));
    mask=mix(mask,smoothstep(.63,.72,t),stone*(1.-glass));
    if(monitor)mask=smoothstep(.78,.82,t);
    color=mix(hot,color,mask);
    float reveal=.09+.19*lum+.06*p.y-.06*abs(p.x-.5);
    color=mix(vec3(.91),color,smoothstep(reveal-.105,reveal+.035,t));
  }else{
    p.x+=.065*sin(3.*p.y+1.7*t)+.13*cos(1.46*t);
    p.y+=.06*sin(5.*p.x-1.8*t);
    color=texture2D(plate,1.-abs(mod(p,2.)-1.)).rgb;
    float x=.15+.13*cos(1.68*t);
    float amber=length((v-vec2(x,.02+.20*cos(1.37*t)))*vec2(1.32,1.04));
    color=mix(color,vec3(1.,.63,.14),.94*(1.-smoothstep(.16,.52,amber)));
    float pearl=length((v-vec2(.64,.22))*vec2(1.3,1.));
    color=mix(color,vec3(.93,.9,.89),.94*smoothstep(1.85,3.1,t)*(1.-smoothstep(.12,.52,pearl)));
    color=mix(vec3(.91),color,1.-smoothstep(.0,.47,v.y-2.45*t+.26));
  }
  gl_FragColor=vec4(color+(rnd(gl_FragCoord.xy+floor(time*30.))-.5)*.015,1.);
}`

export function plates(renderer,images,screen){
  const textures=[images.dawn,images.room,images.aura,screen].map(im=>{
    const tex=new T.Texture(im)
    tex.needsUpdate=true
    return tex
  })
  const stops=[
    ['cf62a5','e69a8f','f4ca96','ef8f9b','d47bd7','bf6ddb','d25695','e3ae97','eeb3a0','c876cf'],
    ['db7097','ffe39c','eba294','e481b1','c280ed','cb5bb6','e49592','f0b096','e981a7','ca80d8'],
    ['ffe2a4','eca2a0','cd7fbc','c487ee','cf69b9','e29aae','f1c098','e4859c','d185bf','c87ad4'],
    ['e5c1b9','e293a9','c97ec3','b689f3','cf6db5','e5a2b9','f2be9e','ee8c94','cd7fbc','be78dd']
  ]
  const bytes=stops.flat().flatMap(s=>[...s.match(/../g).map(v=>parseInt(v,16)),255])
  const palette=new T.DataTexture(new Uint8Array(bytes),10,4)
  palette.minFilter=palette.magFilter=T.LinearFilter
  palette.needsUpdate=true
  const uniforms={palette:{value:palette},plate:{value:null},sky:{value:textures[3]},mode:{value:0},time:{value:0},zoom:{value:1}}
  const scene=new T.Scene(),camera=new T.Camera()
  const material=new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`})
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  return (mode,t,z=1)=>{
    uniforms.plate.value=textures[mode]
    uniforms.mode.value=mode
    uniforms.time.value=t
    uniforms.zoom.value=z
    renderer.render(scene,camera)
    return renderer.domElement
  }
}
