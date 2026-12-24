// The home page art. Rays of light cross a hidden surface, clear the fog around their paths and
// settle in its low points; the grid they uncover is what has been learned so far.
{
const $=s=>document.querySelector(s),cv=$('#art'),cx=cv.getContext('2d'),gv=$('#mesh'),stage=$('#stage'),root=document.documentElement;
const {sin,cos,exp,hypot,PI,min,max,abs,atan2,sqrt}=Math;
const G=(x,y,a,b,s)=>exp(-((x-a)**2+(y-b)**2)/s);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

// Surfaces: F(p)=0 is the true shape; base/truth map grid coordinates (u,v in 0..1) to 3D.
const BUMPS=10,SIZE=.2,GAP=.02,LEN=.3;
// Colour marks where a ray has just been; it cools to grey. Low ground keeps a tint of it.
// The two themes are opposites: the bronze glow is the exact negative of the night blue.
// Seconds for a ray's path to cool most of the way to grey.
const COOL=1.5;
const LOOK={light:{path:'#a5452a',glow:'#684f27',ray:'#000000'},dark:{path:'#97b0d8',glow:'#97b0d8',ray:'#ffffff'}},look=()=>LOOK[dark?'dark':'light'];
const TALL=1.25; // how much heights are stretched in the drawing; it never changes where rays go
// Every surface is a crater: ringed steps down to the global minimum, sharp peaks on the slopes
// and sharp troughs, each a local minimum. Peaks are [x, y, height], troughs [x, y, depth]. They
// sit on grid crossings so their tips stay crisp.
const SPIKES=[[0.53,-1.17,1],[-1.25,0.03,1.1],[-0.71,1.27,0.6],[1.47,-0.96,0.9],[-0.75,-0.9,1],[-1.55,1.01,0.9],[1.27,0.71,0.5],[0.62,-1.2,0.6],[-1.26,-0.89,0.9],[-2.0,-0.17,0.9],[0.97,-1.72,0.9],[-1.59,-1.16,0.8],[0.22,1.49,0.4],[1.98,-0.16,0.6],[-0.67,-1.86,0.8]];
const snap=a=>Math.round((a+3.2)/.04)*.04-3.2;
function crater({slope,ring,turn,troughs,tall=1,...look}){
 const c=cos(turn),d=sin(turn),all=SPIKES.map(([x,y,h])=>[x*c-y*d,x*d+y*c,h*tall]).filter(p=>troughs.every(q=>hypot(p[0]-q[0],p[1]-q[1])>.42)&&!(abs(atan2(p[0],-p[1]))<.6&&hypot(p[0],p[1])<1.8)); // none in front of the global minimum
 const n=()=>min(all.length,BUMPS*1.5),pits=()=>troughs.slice(0,max(1,Math.round(troughs.length*BUMPS/10)));
 // Steps come from bunching up the slope, never reversing it, so the rings themselves can't catch a ray.
 let near;const h=(x,y)=>{const q=sqrt(x*x+y*y+.004),w=q-.88*sin(2*PI*q/ring)*ring/(2*PI);let z=slope*w/(1+(w/2.6)**4)**.25;
  // Peaks and troughs, worked out once. Far-off ones add nothing.
  if(!near){near=[[0,0,.35],...pits()].map(([a,b,e])=>[snap(a),snap(b),-.65*e,.13,-.35*e]).concat(all.slice(0,Math.ceil(n())).map(([a,b,e],i)=>[snap(a),snap(b),e*min(1,n()-i),.1,0]))}
  for(let i=0;i<near.length;i++){const o=near[i],q=(x-o[0])*(x-o[0])+(y-o[1])*(y-o[1]);if(q>2)continue;z+=o[2]*exp(-sqrt(q+.0004)/o[3]);if(o[4])z+=o[4]*exp(-q/.1)}return z};
 return{...look,h,traps:()=>pits().map(q=>[snap(q[0]),snap(q[1])]),peaks:()=>all.slice(0,Math.ceil(n())).map(p=>[snap(p[0]),snap(p[1])]),wx:()=>0,wy:()=>0}}
const unit=(x,y,z)=>{const l=hypot(x,y,z)||1;return[x/l,y/l,z/l]};
// Both surfaces reach well past the area rays can visit, so their edges are never uncovered.
const SURF=[
 // Many deep troughs; a ray is caught in every round.
 crater({slope:.82,ring:.62,turn:1.9,pitch:.8,cam:6.5,often:true,troughs:[[1.15,-.1,1],[-.7,1,1.05],[-1.2,-.35,1],[.55,1.2,1.1],[-1.65,.75,1.3],[1.6,.85,1.3]]}),
 // Steeper all the way down.
 crater({slope:1.3,ring:.56,turn:-1.1,pitch:.96,cam:9,low:.09,tall:1.15,troughs:[[-1.1,.05,1.35],[1.05,.75,1.5],[-.1,1.45,1.6]]}),
 crater({slope:.82,ring:.56,turn:0,pitch:.78,troughs:[[1.13,-.08,.95],[-.6,1.15,1.1],[.75,1.25,1.2]]})].map(s=>({...s,g:[0,0,-1],
  truth(u,v){let x=6.4*u-3.2,y=6.4*v-3.2;x+=s.wx(y);y+=s.wy(x);return[x,y,s.h(x,y)]},
  F:p=>p[2]-s.h(p[0],p[1]),inside:p=>hypot(p[0],p[1])<2.45}));

const scale=()=>SIZE*max(wd/3.9,min(ht/2.7,wd/2.6));
// Starting points sit near the edge of what the screen shows.
const edge=f=>{const c=cos(f),q=sin(f),hx=min(1.8,wd/2/scale()*.93),k=min(hx/abs(c),(q>0?1.35:1)/max(1,SIZE)/abs(q));const a=-yaw();return[k*(c*cos(a)-q*sin(a)),k*(c*sin(a)+q*cos(a))]};

const E=1e-4,grad=(F,p)=>[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=E;b[i]-=E;return(F(a)-F(b))/(2*E)});
const slope=(F,p)=>{const [x,y,z]=p,e=2*E;return[(F([x+E,y,z])-F([x-E,y,z]))/e,(F([x,y+E,z])-F([x,y-E,z]))/e,1]}; // F is z minus height, so its z part is always 1
const land=(F,p)=>{for(let k=0;k<4;k++){const n=slope(F,p),m=n[0]**2+n[1]**2+n[2]**2,f=F(p)/m;p=[p[0]-n[0]*f,p[1]-n[1]*f,p[2]-n[2]*f]}return p};
const far=(p,q)=>hypot(p[0]-q[0],p[1]-q[1]); // along the ground
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// A ray keeps its heading along the surface, is pulled downhill, and loses energy near the minimum.
function* shoot(s,o,goal,traps){const near=p=>{let b=0;for(let i=1;i<traps.length;i++)if(dist(p,traps[i])<dist(p,traps[b]))b=i;return b};const dt=.016;let p=land(s.F,o),d=unit(rnd()-.5,rnd()-.5,rnd()-.5),n=unit(...grad(s.F,p));
 const k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];d=unit(d[0]-k*n[0],d[1]-k*n[1],d[2]-k*n[2]);
 if(d[0]*s.g[0]+d[1]*s.g[1]+d[2]*s.g[2]<-.12)return null;
 let v=d.map(a=>a*.45);const path=[p];
 for(let i=0;i<680;i++){if(i%60==59)yield;const e=dist(p,goal),l=dist(p,traps[near(p)]),c=.22+3*exp(-e*e/.06)+2.2*exp(-l*l/.03);
  const w=v.map((a,j)=>a+(1.15*s.g[j]-c*a)*dt),q=land(s.F,[p[0]+w[0]*dt,p[1]+w[1]*dt,p[2]+w[2]*dt]);
  v=[(q[0]-p[0])/dt,(q[1]-p[1])/dt,(q[2]-p[2])/dt];p=q;if(!s.inside(p))return null;
  if(i%2)path.push(p);if(dist(p,goal)<.1||far(p,traps[near(p)])<.1)break}
 const at=near(p),trap=traps[at],stuck=far(p,trap)<.1;// Once over a trough, the ray slides down its side to the tip.
 if(stuck){const m=Math.ceil(dist(p,trap)/.05);for(let i=1;i<m;i++){const x=p[0]+(trap[0]-p[0])*i/m,y=p[1]+(trap[1]-p[1])*i/m;path.push([x,y,s.h(x,y)])}}
 path.push(stuck?trap:goal);return{path,stuck,at,miss:stuck?0:dist(p,goal)}}
const STEP=.05/2.75,FOG=.2; // ray speed, and how far fog clears around a path
function surface(s){const N=80;s={...s,nu:N,nv:N};const V=[],K=1,U=s.nu*K,W=s.nv*K;
 for(let j=0;j<=W;j++)for(let i=0;i<=U;i++)V.push({t:s.truth(i/U,j/W),g:1,past:0,R:[]});
 const o=snap(0),goal=[o,o,s.h(o,o)];
 const cells=[];for(let j=0;j<s.nv;j++)for(let i=0;i<s.nu;i++){const c=[],at=(a,b)=>(j*K+b)*(U+1)+i*K+a;
  for(let a=0;a<K;a++)c.push(at(a,0));for(let a=0;a<K;a++)c.push(at(K,a));for(let a=K;a>0;a--)c.push(at(a,K));for(let a=K;a>0;a--)c.push(at(0,a));
  cells.push({c,m:at(K>>1,K>>1),i:j*s.nu+i,x:i,y:j})}
 
 // The local minima are the tips of the troughs.
 const traps=s.traps().map(([x,y])=>[x,y,s.h(x,y)]);
 return{s,V,cells,goal,traps,fine:fineMesh(),caught:new Set,rays:[],end:0}}
// Chooses four rays for a round. Starting points shift every round, and each ray is the
// candidate that uncovers the most surface not yet seen. It runs in small steps between frames.
const TURN=[0,2,4,1,3];
// Whether a point on the surface is on screen, allowing for how far it has been turned.
const inView=(p,s)=>{if(SIZE<.6)return hypot(p[0],p[1])<2.15;const a=yaw(),x=p[0]*cos(a)-p[1]*sin(a),y=p[0]*sin(a)+p[1]*cos(a),z=max(1,SIZE);return abs(x)<min(2.15,wd/2/scale()/(s.k||1)*.93)&&y<1.35/z&&y>-1/z};
function* plan(sc,rd,tries=12){const m=sc.fine;if(!m.done){for(let j=0,n=0;j<=m.M;j++){for(let i=0;i<=m.M;i++)m.z[n++]=sc.s.h(i/m.M*6.4-3.2,j/m.M*6.4-3.2);if(j%4==0)yield}const W=m.M+1,e=6.4/m.M;for(let j=0,n=0;j<W;j++){for(let i=0;i<W;i++,n++){const a=i?1:0,b=i<m.M?1:0,c=j?W:0,d=j<m.M?W:0;m.g[n*2]=(m.z[n+b]-m.z[n-a])/((a+b)*e);m.g[n*2+1]=(m.z[n+d]-m.z[n-c])/((c+d)/W*e)}if(j%16==0)yield}m.done=true}
 const {s,V,cells,goal,traps}=sc,every=max(1,Math.round(cells.length/2600)),mid=cells.filter((c,i)=>i%every==0).map(c=>V[c.m]),seen=mid.map(q=>q.past>.5||q.R.some(x=>x[1]>.5)),rays=[];
 // Rays start in the fog where they can, spread apart from one another.
 const foggy=mid.filter(q=>max(q.past,...q.R.map(x=>x[1]))<.05&&inView(q.t,s)&&far(q.t,goal)>.5&&traps.every(a=>far(q.t,a)>.35)).map(q=>q.t);
 // On the funnel, up to two rays a round set off from the side of a peak that is still hidden.
 const tips=s.peaks?s.peaks().map(a=>foggy.filter(f=>far(f,a)<.17)).filter(a=>a.length):[];
 let caught=false;for(let k=0;k<4;k++){let best=null,held=null,found=0;
  for(let n=0;n<300&&found<min(tries,9)&&!(n>90&&(best||held));n++){const f=(k+TURN[rd]/5+(rnd()-.5)*(n>90?4:.35)+.12)*PI/2,[x,y]=edge(f),m=.74+.26*rnd();
   let o=[x*m,y*m,0];yield;if(foggy.length&&n<220){const from=k<2&&n<40&&tips.length?tips[Math.floor(rnd()*tips.length)]:foggy,f=from[Math.floor(rnd()*from.length)];if(rays.some(q=>far(q.path[0],f)<(n<70?.9:.4)))continue;o=[...f]}if(min(hypot(o[0]-goal[0],o[1]-goal[1]),...traps.map(a=>far(o,a)+.1))<.45)continue;
   const c=yield* shoot(s,o,goal,traps);if(!c||c.miss>.1||c.path.length<30)continue;found++;c.gain=0;const lim=FOG*.72;c.hit=[];
   for(let i=0;i<mid.length;i++){if(i%400==399)yield;if(!seen[i])for(let j=0;j<c.path.length;j+=6)if((mid[i].t[0]-c.path[j][0])**2+(mid[i].t[1]-c.path[j][1])**2<lim*lim){c.gain+=mid[i].g;c.hit.push(i);break}}
   if(c.stuck){if(!sc.caught.has(c.at))c.gain+=1e4;if(!held||c.gain>held.gain)held=c}else if(!best||c.gain>best.gain)best=c}
  // One ray gets stuck in every second round, or every round where dips are common, or whenever nothing else is possible.
  if(held&&(!best||((s.often||rd%2)&&!caught))){best=held;caught=true}
  if(!best)continue;for(const i of best.hit)seen[i]=true;yield;const path=best.path;best.cum=[0];for(let j=1;j<path.length;j++)best.cum.push(best.cum[j-1]+dist(path[j],path[j-1]));
  // Nearest cell for each point of the path, searched only around where it should be.
  const clamp=a=>max(0,min(s.nu-1,a));best.cell=path.map(p=>{const x=Math.floor((p[0]+3.2)/6.4*s.nu),y=Math.floor((p[1]+3.2)/6.4*s.nv);let b=0,d=9;
   for(let j=clamp(y-3);j<=clamp(y+3);j++)for(let i=clamp(x-3);i<=clamp(x+3);i++){const n=j*s.nu+i,e=dist(V[cells[n].m].t,p);if(e<d){d=e;b=n}}return b});yield;
  best.near=[];for(let i=0;i<V.length;i++){if(i%700==0)yield;let c=9;for(let j=0;j<path.length;j+=8)c=min(c,far(V[i].t,path[j]));if(c>.9)continue;
   let d=.41,at=-1;for(let j=0;j<path.length;j+=2){const e=far(V[i].t,path[j]);if(e<d){d=e;at=j}}if(at>=0)best.near.push([V[i],d,at])}
  // The same for the fine mesh: how close the ray comes to each point, and when.
  const D=new Float32Array(m.z.length).fill(9),At=new Uint16Array(m.z.length),g=6.4/m.M,R=Math.ceil(.41/g);for(let j=0;j<path.length;j+=2){if(j%16==0)yield;const [x,y]=path[j],a=Math.round((x+3.2)/g),b=Math.round((y+3.2)/g);
   for(let v=max(0,b-R);v<=min(m.M,b+R);v++)for(let u=max(0,a-R);u<=min(m.M,a+R);u++){const p=u*g-3.2-x,q=v*g-3.2-y,e=p*p+q*q,i=v*(m.M+1)+u;if(e<.168&&e<D[i]){D[i]=e;At[i]=j}}}
  best.fine={D,At};yield;
  rays.push(best)}
 return rays}
// When each ray passes, and how it clears the fog.
function time(sc){let end=0;const {rays,V}=sc;for(const r of rays){r.t0=.3;r.t1=r.t0+r.path.length*STEP;end=max(end,r.t1)}
 for(const q of V)q.R=[];
 for(const r of rays)for(const [q,d,at] of r.near){const a=1-ease((d-FOG*.45)/(FOG*.55));if(a>0)q.R.push([r.t0+at*STEP,a])}
 const m=sc.fine;m.A.fill(0);m.T.fill(0);rays.forEach((r,k)=>{const {D,At}=r.fine;for(let i=0;i<D.length;i++){if(D[i]>1)continue;m.A[i*4+k]=1-ease((sqrt(D[i])-FOG*.45)/(FOG*.55));m.T[i*4+k]=r.t0+At[i]*STEP}});if(mesh)mesh.stale();
 sc.end=end;return sc}

let idx=0,round=0,base=0,next=null,sc=null,start=0,wd=0,ht=0,below=0,dark=root.dataset.mode=='dark';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ease(x){x=min(1,max(0,x));return x*x*(3-2*x)}

// Soft halo around a ray, from wide and faint to narrow and dark.
const GLOW=Array.from({length:14},(_,i)=>[27-i*1.7,.008+.034*(i/13)**1.6]);
function lit(r,t){const c=r.cum,L=c.length-1,n=(t-r.t0)/STEP;if(n<=0)return null;const i=min(L,Math.floor(n)),all=c[L];
 const h=n>=L?all+(n-L)*max(.03,(all-c[max(0,L-6)])/6):c[i]+(c[i+1]-c[i])*(n-i);return h-LEN>=all?null:[max(0,h-LEN),min(all,h),h-LEN]}
// ---- The mesh, drawn on the graphics chip. About 100,000 cells, far too many for the 2D canvas.
const mesh=(()=>{const g=gv.getContext('webgl2',{antialias:true,premultipliedAlpha:true});if(!g)return null;
 const VS=`#version 300 es
 precision highp float;layout(location=0)in float z;layout(location=1)in float past;layout(location=2)in vec4 T;layout(location=3)in vec4 A;layout(location=4)in vec2 g;layout(location=5)in float heat;
 uniform int M;uniform float K,t,S,cam,tall;uniform vec2 yaw,pitch,o,wh;out vec2 q;out float w,hz,hot;out vec2 sl;
 void main(){vec2 c=vec2(gl_VertexID%(M+1),gl_VertexID/(M+1)),p=c/float(M)*6.4-3.2;q=c/K;
  vec4 a=A*smoothstep(0.,1.,(t-T)/.35);vec4 e=a*mix(vec4(1.),smoothstep(.35,1.,A),past)*exp(-max(t-T,0.)/1.5);hot=max(heat*exp(-t/1.5),max(max(e.x,e.y),max(e.z,e.w)));w=max(past,max(max(a.x,a.y),max(a.z,a.w)));
  float x=p.x*yaw.x-p.y*yaw.y,y=p.x*yaw.y+p.y*yaw.x,Z=z*tall,f=cam/(cam+y*pitch.x-Z*pitch.y);hz=z;sl=vec2(g.x*yaw.x-g.y*yaw.y,g.x*yaw.y+g.y*yaw.x)*tall;
  vec2 s=o+vec2(x,-(y*pitch.y+Z*pitch.x))*S*f;gl_Position=vec4(s.x/wh.x*2.-1.,1.-s.y/wh.y*2.,0.,1.);}`;
 // Each cell is slightly see-through, with a thin line along its edges.
 const FS=`#version 300 es
 precision highp float;in vec2 q,sl;in float w,hz,hot;uniform vec3 tint;uniform float gs,lw,la,night;uniform vec3 bg,ink,strong;out vec4 c;
 void main(){vec2 f=max(fwidth(q),1e-5),d=abs(fract(q+.5)-.5)/f;if(w<.004)discard;
  vec2 l=min(1.,lw)*clamp(max(lw,1.)*.5+.5-d,0.,1.);l=mix(l,min(vec2(1.),lw*f),smoothstep(.4,.9,f));
  // Light from one side. tone: 0 is left pale, 1 is darkest (or brightest, in dark mode).
  float lit=dot(normalize(vec3(-sl,1.)),vec3(-.66,.3,.69)),
   side=clamp((night>.5?.6+(lit-.69)*.95:.42+(.69-lit)*.75),0.,1.),tone=side;
  float a=(1.-(1.-l.x)*(1.-l.y))*la*(.32+.88*tone+night*.35*tone);vec3 li=mix(ink,strong,tone*mix(.55,.8,night)),fi=mix(bg,strong,tone*tone*mix(.42,.5,night));
  // Colour from the paths of rays and from depth.
  float am=max(clamp(hot*1.15,0.,1.),.95*(1.-smoothstep(-.15,1.05,hz)));vec3 deep=mix(tint,strong,.22*tone*(1.-night));
  li=mix(li,deep,am);fi=mix(fi,mix(bg,deep,.1+.42*tone),am);a=min(1.,a*(1.+.35*am));
  a=min(1.,a*w*gs);float b=mix(.45,.6,tone)*w*gs*(1.-a);c=vec4(li*a+fi*b,a+b);}`;
 let U,buf,shown;
 const init=()=>{const p=g.createProgram();for(const [k,src] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const s=g.createShader(k);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(s));g.attachShader(p,s)}
  g.linkProgram(p);g.useProgram(p);U=new Proxy({},{get:(o,k)=>o[k]??=g.getUniformLocation(p,k)});
  buf=[1,1,4,4,2,1].map((n,i)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,0,0);return b});
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);shown=null};init();
 gv.addEventListener('webglcontextlost',e=>e.preventDefault());gv.addEventListener('webglcontextrestored',()=>{orders.clear();init();if(sc&&still)draw(sc.end)});
 // Cells go from back to front, so nearer ones cover farther ones.
 // There are eight orders, one for each eighth of a turn. Each is built once and kept.
 const orders=new Map;let ofM=0;
 const build=(M,k)=>{const key=M+':'+k;if(orders.has(key))return orders.get(key);if(ofM!=M){for(const b of orders.values())g.deleteBuffer(b);orders.clear();ofM=M}
  const W=M+1,I=new Uint32Array(M*M*6),dx=k&2?-1:1,dy=k&1?-1:1,x0=dx<0?M-1:0,y0=dy<0?M-1:0,first=y0*W+x0,A=k&4?dx:dy*W,B=k&4?dy*W:dx;
  for(let a=0,n=0;a<M;a++)for(let b=0,v=first+a*A;b<M;b++,v+=B){I[n]=v;I[n+1]=v+1;I[n+2]=v+W;I[n+3]=v+1;I[n+4]=v+W+1;I[n+5]=v+W;n+=6}
  const b=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);orders.set(key,b);return b};
 const sort=(M,sy,cy)=>g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,build(M,(abs(sy)>abs(cy)?4:0)+(sy>0?2:0)+(cy>0?1:0)));
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 return{stale(){shown=null},ready(M){for(const k of [1,3,7,5,6,4,2,0])if(!orders.has(M+':'+k)){build(M,k);return false}return true},draw(sc,v){const m=sc.fine;if(shown!=m){[m.z,m.past,m.T,m.A,m.g,m.heat].forEach((d,i)=>{g.bindBuffer(g.ARRAY_BUFFER,buf[i]);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW)});shown=m}
  sort(m.M,v.sy,v.cy);const r=gv.width/wd;g.viewport(0,0,gv.width,gv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
  g.uniform1i(U.M,m.M);g.uniform1f(U.K,m.K);g.uniform1f(U.t,v.t);g.uniform1f(U.S,v.S);g.uniform1f(U.cam,v.cam);g.uniform2f(U.yaw,v.cy,v.sy);g.uniform2f(U.pitch,v.cp,v.sp);g.uniform2f(U.o,v.ox,v.oy);g.uniform2f(U.wh,wd,ht);
  g.uniform1f(U.gs,v.gs);g.uniform1f(U.tall,TALL);g.uniform3fv(U.tint,rgb(look().path));g.uniform1f(U.night,dark?1:0);g.uniform3fv(U.strong,dark?[.93,.93,.91]:[.1,.1,.11]);g.uniform1f(U.lw,v.lw*r);g.uniform1f(U.la,v.la);g.uniform3fv(U.bg,rgb(v.bg));g.uniform3fv(U.ink,rgb(v.ink));
  g.drawElements(g.TRIANGLES,m.M*m.M*6,g.UNSIGNED_INT,0)}}})();
// Heights on a fine mesh. A device that cannot keep up gets half as many lines each way.
let coarse=false;
function fineMesh(){const M=coarse?160:320,K=1,n=(M+1)**2;return{M,K,z:new Float32Array(n),g:new Float32Array(n*2),past:new Float32Array(n),heat:new Float32Array(n),T:new Float32Array(n*4),A:new Float32Array(n*4),done:false}}
const at2=(m,a,x,y)=>{const u=(x+3.2)/6.4*m.M,v=(y+3.2)/6.4*m.M,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=m.M||j>=m.M)return null;const p=u-i,q=v-j,k=j*(m.M+1)+i;return(a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+m.M+1]*(1-p)+a[k+m.M+2]*p)*q};
function draw(t){const {s,V,cells,rays,goal,end}=sc,cs=getComputedStyle(root),bg=cs.getPropertyValue('--bg').trim(),ink=dark?'#8d8c88':'#6d6c69',{glow:halo,ray:col}=look(),glowUp=2;
 const out=still?0:(round<ROUNDS-1?0:ease((t-end-1.5)/.9)),show=(1-out)*ease(t/.9),gs=(round<ROUNDS-1?1:1-out)*(round?1:ease(t/.9));
 const yw=yaw(t),cy=cos(yw),sy=sin(yw),cp=cos(s.pitch),sp=sin(s.pitch);
 const S=scale()*(s.k||1),cam=s.cam||5.5;let ox=wd/2,oy=max(ht*.54,below+S*3.9)+ht*(s.low||0)*.8; // clear of the name on short screens
 const tall=TALL,P=p=>{const x=p[0]*cy-p[1]*sy,y=p[0]*sy+p[1]*cy,z=p[2]*tall,d=y*cp-z*sp,f=cam/(cam+d);return[ox+x*S*f,oy-(y*sp+z*cp)*S*f,d]};
 const c0=P(goal),z=SIZE>1?1-1/SIZE:0,fine=min(1,.45+.55*SIZE),glow=min(1,.6+.4*SIZE);ox-=(c0[0]-ox)*z;oy-=(c0[1]-oy)*z;
 cx.clearRect(0,0,wd,ht);cx.lineJoin='round';cx.lineCap='round';
 if(mesh)mesh.draw(sc,{t,S,cam,ox,oy,cy,sy,cp,sp,gs,bg,ink,la:dark?.72:.9,lw:min(.8,.3+.09*GAP*S)*fine});
 // How much of a ray shows through the parts of the surface in front of it.
 const eye=[-cam*cp*sy,-cam*cp*cy,cam*sp],m=sc.fine,through=([X,Y,Z])=>{const p=[X,Y,Z*tall];const d=[eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]],l=hypot(...d);let o=1,was=null;
  for(let e=.06;e<3;e+=.03){const x=p[0]+d[0]/l*e,y=p[1]+d[1]/l*e,g=at2(m,m.z,x,y),h=g*tall;if(g==null)break;const up=p[2]+d[2]/l*e>h;
   if(was!=null&&up!=was){const i=Math.round((y+3.2)/6.4*m.M)*(m.M+1)+Math.round((x+3.2)/6.4*m.M);let w=m.past[i];for(let k=0;k<4;k++)w=max(w,m.A[i*4+k]*ease((t-m.T[i*4+k])/.35));o*=1-.6*w}was=up}return o};
 for(const r of rays){const span=lit(r,t);if(!span||t<=r.t0)continue;const [lo,hi,tail]=span,seg=[];
  for(let i=0;i<r.path.length-1;i++){const c0=r.cum[i],d=r.cum[i+1]-c0||1;if(r.cum[i+1]<lo||c0>hi)continue;
   const p=P(r.path[i]),q=P(r.path[i+1]),at=x=>{const k=min(1,max(0,(x-c0)/d));return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]};
   seg.push([at(lo),at(hi),.25+.75*ease((min(hi,c0+d)-tail)/(LEN*.45)),through(r.path[i])])}
  if(!seg.length)continue;
  // The glow is one soft stroke, fading toward the tail; the core on top is drawn piece by piece.
  const n=seg.length,a=seg[0][0],b=seg[n-1][1],see=seg.reduce((x,g)=>x+g[3],0)/n,line=hypot(a[0]-b[0],a[1]-b[1])<3,fade=c=>{if(line)return c;const g=cx.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,c+'30');g.addColorStop(.6,c+'ff');return g};
  cx.beginPath();cx.moveTo(a[0],a[1]);for(const q of seg)cx.lineTo(q[1][0],q[1][1]);
  cx.strokeStyle=fade(halo);for(const [w,o] of GLOW){cx.globalAlpha=min(1,o*glowUp)*see;cx.lineWidth=w*glow;cx.stroke()}
  cx.strokeStyle=col;for(const [p,q,body,v] of seg){cx.globalAlpha=v;cx.lineWidth=3.2*fine*body;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke()}}
 cx.globalAlpha=1}
const ROUNDS=5,rest=()=>round<ROUNDS-1?.35:2.4;
// The surface drifts slowly back and forth. A click spins it the way it is already turning;
// a drag turns it by hand and lets it coast. All of it is around the vertical axis.
let turned=0,spin=0,last=0,held=null;
function yaw(t=max(0,(performance.now()-start)/1000)){return .2*sin((base+t)*.16-.5)+turned}
const drift=()=>spin||cos((base+(performance.now()-start)/1000)*.16-.5);
const coast=now=>{const dt=min(.05,(now-last)/1000);last=now;if(!held){turned+=spin*dt;spin*=exp(-dt*1.1);if(abs(spin)<.01)spin=0}};
const nudge=a=>{if(still){turned+=a*.4;draw(sc.end)}else spin=max(-3,min(3,spin+a))};
cv.onpointerdown=e=>{if(e.button)return;held={x:e.clientX,at:e.timeStamp,moved:0,v:0};try{cv.setPointerCapture(e.pointerId)}catch{}cv.style.cursor='grabbing'};
cv.onpointermove=e=>{if(!held)return;const a=(e.clientX-held.x)/(scale()/SIZE*max(.6,SIZE)*1.5),dt=max(4,e.timeStamp-held.at)/1000;held.moved+=abs(e.clientX-held.x);held.x=e.clientX;held.at=e.timeStamp;
 if(held.moved>5){turned+=a;held.v=held.v*.6+a/dt*.4;if(still)draw(sc.end)}};
const drop=e=>{if(!held)return;const g=held;held=null;cv.style.cursor='';if(e.type=='pointercancel')return;
 if(g.moved<=5)nudge(drift()<0?-1.1:1.1);else if(!still)spin=e.timeStamp-g.at<80?max(-3,min(3,g.v)):0};
cv.onpointerup=cv.onpointercancel=drop;
cv.onkeydown=e=>{const a={ArrowLeft:-.7,ArrowRight:.7}[e.key];if(a){e.preventDefault();nudge(a)}};
// The next round is worked out while the current one plays.
function prepare(){const same=round<ROUNDS-1,i=same?idx:(idx+1)%SURF.length,to=same?sc:surface(SURF[i]),rd=same?round+1:0;next={to,i,rd,gen:plan(to,rd),rays:null}}
function work(ms){if(mesh&&!mesh.ready(sc.fine.M))return;const a=performance.now();while(!next.rays&&performance.now()-a<ms){const g=next.gen.next();if(g.done)next.rays=g.value}}
function finish(){while(!next.rays){const g=next.gen.next();if(g.done)next.rays=g.value}}
function advance(){finish();if(sc){base+=min((performance.now()-start)/1000,sc.end+rest());if(next.to===sc)for(const r of sc.rays)if(r.stuck)sc.caught.add(r.at);if(next.to===sc)for(const q of sc.V)q.past=max(q.past,...q.R.map(x=>x[1]));if(next.to===sc){const m=sc.fine;const D=min((performance.now()-start)/1000,sc.end+rest());for(let i=0;i<m.past.length;i++){let h=m.heat[i]*exp(-D/COOL);for(let k=0;k<4;k++){const a=m.A[i*4+k];if(a>0)h=max(h,a*(1-m.past[i]*(1-ease((a-.35)/.65)))*exp(-max(0,D-m.T[i*4+k])/COOL))}m.heat[i]=h;m.past[i]=max(m.past[i],m.A[i*4],m.A[i*4+1],m.A[i*4+2],m.A[i*4+3])}}}
 sc=next.to;idx=next.i;round=next.rd;sc.rays=next.rays;for(const r of sc.rays)r.n=0;time(sc);
 start=performance.now();prepare();if(still)draw(sc.end)}
function begin(i){const to=surface(SURF[i]);next={to,i,rd:0,gen:plan(to,0,4),rays:null};advance();if(still)while(round<ROUNDS-1)advance()}
// If frames come slowly, first draw fewer pixels, then a coarser grid. A step that does not help is undone,
// since some devices hold every page to 30 frames a second to save power.
let level=0,times=[],before=0,done=false,prev=0;
function pace(now){const d=now-prev;prev=now;if(done||d>250)return;times.push(d);if(times.length<90)return;
 const m=times.sort((a,b)=>a-b)[45];times=[];
 if(before&&m>before*.85){level--;coarse=m>40;done=true;return size()}
 if(m<24){before=0;return}
 if(level==2){coarse=done=true;return}
 before=m;level++;size()}
function frame(now){if(!sc)return;pace(now);coast(now);const t=(now-start)/1000;if(t>sc.end+rest())advance();else{const a=performance.now();draw(max(0,t));work(max(1.5,4-(performance.now()-a)))}requestAnimationFrame(frame)}
function size(){const r=max(1,min(2,devicePixelRatio||1)*[1,.75,.5][level]);wd=stage.clientWidth;ht=stage.clientHeight;const name=$('h1');below=name.offsetTop+name.offsetHeight/2;cv.width=gv.width=wd*r;cv.height=gv.height=ht*r;cx.setTransform(r,0,0,r,0,0);if(sc&&(still||level))draw(still?sc.end:max(0,(performance.now()-start)/1000))}
$('#mode').onclick=()=>{dark=!dark;root.dataset.mode=dark?'dark':'light';try{localStorage.setItem('mode',root.dataset.mode)}catch{}if(still)draw(sc.end)};
seed=1+Date.now()%2147483000;
new ResizeObserver(size).observe(stage);size();begin(idx);
if(!still)requestAnimationFrame(frame);
}
