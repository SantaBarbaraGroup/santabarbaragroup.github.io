// Moving between Home, Research and Team, which share one page, and the three views of the posts.
{
const body=document.body,team=document.querySelector('#people');
// The posts, newest first, written into the page by build.py.
const posts=JSON.parse(document.querySelector('#posts').textContent);
const pages={home:'',team:'Team',research:'Research'},$1=s=>document.querySelector(s);
const day=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
const keep=(k,ok)=>{try{const v=localStorage.getItem(k);if(ok.includes(v))return v}catch{}return ok[0]};
let view=keep('view',['cards','list','immersive']),sort=keep('sort',['date','tags']);
const item=p=>`<li><a class="p" href="${p.url}"><div class="pic">${p.pic}</div><div class="words"><h3>${p.title}</h3><p class="sum">${p.sum}</p><p class="meta date">${day(p.date)}</p><p class="meta">${p.tags.join(', ')}</p></div></a></li>`;
const ul=a=>`<ul class="posts">${a.map(item).join('')}</ul>`;
// Where each post stands on the map: near its first tag, pulled toward its others, and never too close to a neighbour.
const chart=by=>{const tags=[...new Set(by.map(p=>p.tags[0]))].sort(),both=(a,b)=>by.filter(p=>p.tags.includes(a)&&p.tags.includes(b)).length;
 const ring=[tags.shift()];while(tags.length){const l=ring[ring.length-1];tags.sort((a,b)=>both(b,l)-both(a,l)||a.localeCompare(b));ring.push(tags.shift())}
 const at={};ring.forEach((t,i)=>{const a=i/ring.length*2*Math.PI-.9;const d=ring.length>1?2.15:0;at[t]=[d*Math.cos(a),d*Math.sin(a)]});
 const q=by.map((p,i)=>{const o=p.tags.slice(1).filter(t=>at[t]),[x,y]=at[p.tags[0]],m=k=>o.length?o.reduce((s,t)=>s+at[t][k],0)/o.length:[x,y][k];return[x*.88+m(0)*.12+.2*Math.cos(i*2.4),y*.88+m(1)*.12+.2*Math.sin(i*2.4)]});
 for(let n=0;n<80;n++)for(let i=0;i<q.length;i++){for(let j=0;j<i;j++){const dx=q[i][0]-q[j][0],dy=q[i][1]-q[j][1],d=Math.hypot(dx,dy)||.01,e=(.54-d)/2;if(e>0){q[i][0]+=dx/d*e;q[i][1]+=dy/d*e;q[j][0]-=dx/d*e;q[j][1]-=dy/d*e}}const l=Math.hypot(...q[i]);if(l>2.45){q[i][0]*=2.45/l;q[i][1]*=2.45/l}}
 const snap=a=>Math.round((a+3.2)/.04)*.04-3.2;return{q:q.map(p=>p.map(snap)),tags:ring.map(t=>{let n=0,x=0,y=0;by.forEach((p,i)=>{const w=p.tags[0]==t?1:0;n+=w;x+=q[i][0]*w;y+=q[i][1]*w});x/=n;y/=n;return{t,x,y,r:.36+Math.max(...by.map((p,i)=>p.tags[0]==t?Math.hypot(q[i][0]-x,q[i][1]-y):0))}})}};
const drawMap=by=>{const c=chart(by),box=$1('#list');
 box.innerHTML='<div class="map">'+c.tags.map(g=>`<button class="tag">${g.t}</button>`).join('')+by.map(p=>`<a class="peak" href="${p.url}"><i></i><span>${p.title}</span></a>`).join('')+`<p id="peek"></p></div>`;
 const els=[...box.querySelectorAll('.peak')],tags=[...box.querySelectorAll('.tag')],peek=$1('#peek');
 const group=p=>c.tags.findIndex(g=>g.t==p.tags[0]);
 const pick=(i,lead=null)=>{const p=by[i];if(p)lead=group(p);if(artMap.pick===i&&artMap.lead===lead)return;artMap.pick=i;artMap.lead=lead;els.forEach((e,j)=>e.classList.toggle('on',j==i||i==null&&lead!=null&&group(by[j])==lead));tags.forEach((e,j)=>e.classList.toggle('on',j==lead));const n=lead==null?0:by.filter(q=>group(q)==lead).length;peek.innerHTML=!p&&n?`<b>${c.tags[lead].t}</b>${n} post${n>1?'s':''}`:p?`<b>${p.sum}</b>${day(p.date)}. ${p.tags.join(', ')}`:'';dispatchEvent(new Event('pickchange'))};
 // All the art is told: where the posts and tags stand, their elements, and what is pointed at. It measures the labels itself.
 window.artMap={pick:null,lead:null,peaks:by.map((p,i)=>({x:c.q[i][0],y:c.q[i][1],h:1-.5*i/Math.max(1,by.length-1),tag:group(p),el:els[i],title:els[i].lastElementChild})),tags:c.tags.map((g,i)=>({...g,el:tags[i]}))};
 tags.forEach((e,i)=>{e.onpointerenter=e.onfocus=e.onclick=()=>pick(null,i);e.onpointerleave=v=>{if(v.pointerType!='touch')pick(null)};e.onblur=()=>pick(null)});
 // With a finger, the first tap shows what a peak is and the second opens it.
 els.forEach((e,i)=>{let by='',was=null;e.onpointerdown=v=>{by=v.pointerType;was=artMap.pick};e.onpointerenter=v=>{if(v.pointerType!='touch')pick(i)};e.onpointerleave=v=>{if(v.pointerType!='touch')pick(null)};e.onfocus=()=>{if(by!='touch')pick(i)};e.onblur=()=>pick(null);e.onclick=v=>{if(by=='touch'&&was!==i){v.preventDefault();pick(i)}by=''}})};
// Fills in the posts for the chosen view and sorting. window.artMap is there only when that view is the map.
const list=()=>{const by=posts,tags=[...new Set(by.flatMap(p=>p.tags))].sort();
 $1('#list').dataset.view=view;
 if(view=='immersive'&&posts.length)drawMap(by);else{window.artMap=null;$1('#list').innerHTML=sort=='date'?ul(by):tags.map(t=>`<h2>${t}</h2>`+ul(by.filter(p=>p.tags.includes(t)))).join('')}
 for(const b of document.querySelectorAll('.tools button'))b.setAttribute('aria-pressed',b.dataset.v==view||b.dataset.v==sort)};
for(const b of document.querySelectorAll('.tools button'))b.onclick=()=>{const k=b.parentNode.id;k=='view'?view=b.dataset.v:sort=b.dataset.v;try{localStorage.setItem(k,b.dataset.v)}catch{}list();show();scrollTo(0,0)};
// What is showing is decided only here: the page, from the address, and whether the map is on. Changes of page and
// of view both end here. The art hears of it through showchange, and reads the away and immersed classes.
const show=()=>{const h=location.hash.slice(1),at=h in pages?h:'home',map=at=='research'&&!!window.artMap;
 for(const p in pages)body.classList.toggle('at-'+p,p==at);body.classList.toggle('away',at!='home');body.classList.toggle('immersed',map);
 team.inert=at!='team';$1('#art').tabIndex=at=='home'||map?0:-1;
 for(const a of document.querySelectorAll('nav a'))a.hash=='#'+at?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 document.title=(pages[at]?pages[at]+' · ':'')+'Santa Barbara Group';dispatchEvent(new Event('showchange'))};
// Not on the first load: there the browser puts back the place a visitor left, such as after reading a post.
addEventListener('hashchange',()=>{show();scrollTo(0,0)});
list();show();
}
