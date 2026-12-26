const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rnd=Math.random;
let paused=motion.matches;
function quiet(){document.documentElement.classList.toggle('paused',paused);$('#quiet').textContent=paused?'开启动效':'暂停动效';$('#quiet').setAttribute('aria-pressed',paused);if(paused)document.body.classList.remove('dark')}
quiet();$('#quiet').onclick=()=>{paused=!paused;quiet();shade()};
const jobs=[];
function loop(el,f,rate=30){
 const j={el,f,dt:1000/rate,t:0,on:false};jobs.push(j);
 new IntersectionObserver(([e])=>{j.on=e.isIntersecting;j.t=0}).observe(el)
}
function frame(t){for(const j of jobs)if(j.on&&(!j.t||t-j.t>=j.dt-.6)){j.f(t,Math.min(50,t-j.t||16));j.t=t}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
const views=[[0,70,'夜更けの東京'],[300,48,'早朝の東京'],[480,60,'麻布台からの東京タワー'],[930,'','六本木ヒルズと東京タワー'],[1080,67,'東京タワー、点灯。'],[1380,70,'夜更けの東京']];
let actual=true,lastView=-1,wet=0;
function timeNow(){
 const tok=new Date(Date.now()+32400000);
 return tok.getUTCHours()*60+tok.getUTCMinutes()
}
function timeView(){
 const bar=$('#hours'),m=actual?timeNow():+bar.value;
 bar.value=m;let [_,n,label]=views.filter(v=>v[0]<=m).pop();
 $('#clock').textContent=[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
 bar.setAttribute('aria-valuetext',$('#clock').textContent);$('#live').textContent=actual?'● 现在':'回到现在';
 $('#meteo').hidden=!actual;
 if(n!==lastView){
 lastView=n;let p=new Image(),a=$('#scene');p.onload=()=>{if(n!==lastView)return;a.src=p.src;a.alt=label;$('#caption').textContent=label;
 if(!paused)a.animate([{opacity:.45},{opacity:1}],{duration:550})};p.src=n?'tokyo'+n+'.jpg':'landtokyo.jpg'
 }
}
$('#hours').oninput=()=>{actual=false;timeView()};$('#live').onclick=()=>{actual=true;timeView()};timeView();setInterval(()=>actual&&timeView(),15000);
async function weather(){try{
 const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.66&longitude=139.73&current=temperature_2m,weather_code,precipitation',{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)});
 const {current:c}=await r.json();if(!c||!Number.isFinite(c.temperature_2m))throw Error();
 let code=c.weather_code;wet=c.precipitation>0||code>=51?([71,73,75,77,85,86].includes(code)?2:1):0;
 $('#meteo').textContent=Math.round(c.temperature_2m)+'°C · '+(wet===2?'雪':wet?'雨':code<=1?'晴':code<=3?'多云':'雾')+' ↗'
}catch{wet=0;$('#meteo').textContent=''}}
weather();setInterval(weather,900000);
let rc=$('#rain'),rain=rc.getContext('2d'),drops=Array.from({length:75},()=>[rnd()*600,rnd()*600,1+rnd()*3]);rc.width=rc.height=600;
loop(rc,()=>{rain.clearRect(0,0,600,600);if(!wet||!actual||paused)return;rain.strokeStyle='#ffffff8c';rain.fillStyle='#ffffffba';for(let a of drops){let [x,y,z]=a;a[1]=(y+z*(wet===1?3:.48))%600;rain.beginPath();if(wet===1){rain.moveTo(x,y);rain.lineTo(x-1,y+4*z);rain.stroke()}else{rain.arc(x,y,z/2,0,7);rain.fill()}}},22);
let pets=0,sleepTimer,eyes=[],dogs=[$('.cover .dog')];
for(let selector of ['.gunners','.kid figure']){
 const box=$(selector);box.classList.add('peek');let dog=dogs[0].cloneNode(true);box.append(dog);dogs.push(dog)
}
function wake(){for(const dog of dogs)dog.classList.remove('sleep');clearTimeout(sleepTimer);sleepTimer=setTimeout(()=>{if(!paused)for(const dog of dogs)dog.classList.add('sleep')},17000)}
dogs.forEach(d=>{
 d.onclick=()=>{wake();let bubble=d.querySelector('.speech');pets++;
 if(!paused)d.animate([{transform:'rotate(-14deg)'},{transform:'rotate(13deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'}],{duration:550});
 bubble.textContent=['你好。我是来福。','再摸一下，我告诉你个秘密。','他让我改了好几版，最后说我 AI 感太重。','二十问最后一题，是我赢的。','嘘，电影要开场了。','他唱《忠孝东路走九遍》，得降一个调。'][((pets-1)%6)];clearTimeout(d.timer);d.timer=setTimeout(()=>bubble.textContent='',4300)};
 eyes.push([d,[...d.querySelectorAll('ellipse')]])
});
wake();addEventListener('pointermove',e=>{if(paused)return;wake();for(let [d,parts] of eyes){const b=d.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)continue;let x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,k=6/Math.max(80,Math.hypot(x,y));for(let eye of parts)eye.setAttribute('transform','translate('+x*k+' '+y*k+')')}},{passive:true});
function shade(){const b=$('#cinema').getBoundingClientRect();document.body.classList.toggle('dark',!paused&&b.top<innerHeight*.52&&b.bottom>innerHeight*.48)}
addEventListener('scroll',shade,{passive:true});shade();
const reviews=[
 '逃出教室以后，海居然也有尽头。',
 '巴黎那么大，偏偏想跟这两个人再走一条街。',
 '我怀疑当年去看这部片子的人，没几个在认真关心她的考试。',
 '把门关上，音乐还是会进来。',
 '这三部里，最让我想跟人争论的一部。',
 '有的人住得那么近，非得绕这么远才碰上。',
 '散场以后，想在陌生的城里走一会儿。'
];
const grain=document.createElement('canvas');grain.id='grain';grain.width=190;grain.height=125;zoom.append(grain);
const gc=grain.getContext('2d'),noise=gc.createImageData(190,125);
loop(grain,()=>{if(paused||!zoom.classList.contains('projector'))return;let data=new Uint32Array(noise.data.buffer);for(let i=0;i<data.length;i++)data[i]=0xff000000+(rnd()*256|0)*65793;gc.putImageData(noise,0,0)},12);
function filmFrame(im,d){
 zoom.classList.toggle('projector',!origin);grain.hidden=!!origin||paused;$('.filmNav em').textContent=origin?'':reviews[position];
 if(!origin&&!paused&&d)photo.animate([{transform:'translateY(-7%)',opacity:.2},{transform:'translateY(1%)',opacity:1},{transform:'none'}],{duration:380})
}
$('#prevFilm').onclick=()=>render(-1);$('#nextFilm').onclick=()=>render(1);
$('#screen').onclick=()=>$('#cinema .still').click();
function flip(){let on=$('.sophie figure').classList.toggle('turned');$('#turn').textContent=on?'回到海报 ↶':'翻到背面 ↗';$('.sophie .still').inert=on}
$('#turn').onclick=flip;$('#stub').onclick=flip;
const svg=$('#tunnel'),trace=$('#traces'),velocity=$('#speed'),force=$('#force');
let lines=[],v=240;
for(let i=0;i<36;i++){
 let line=document.createElementNS(svg.namespaceURI,'path');
 line.setAttribute('fill','none');line.setAttribute('stroke',i<10?'#78badc':i%4?'#70def4':'#ffe19c');
 line.setAttribute('stroke-width',i%3?1.55:2.2);line.setAttribute('opacity',.48+rnd()*.48);line.setAttribute('stroke-dasharray',(19+rnd()*53)+' '+(14+rnd()*23));trace.append(line);lines.push(line)
}
function changeSpeed(){v=+velocity.value;$('#speedval').textContent=v+' km/h';force.textContent='下压力 × '+(v*v/10000).toFixed(2);$('#load').setAttribute('transform','translate(0 '+(1-v/350)*12+')');$('#load').style.opacity=.25+.75*v/350;
 all('#load path').forEach((p,i)=>p.setAttribute('transform','translate('+(i?706:160)+','+(i?131:237)+') scale(1,'+(.28+1.6*(v/350)**2)+')'));stream(0)}
function stream(t){
 const k=v/350;
 lines.forEach((p,i)=>{
 let frac=i/31,y=15+i*7.4,yr=143+frac*67;
 let path=i>31?'M0 '+y+' Q102 '+y+' 114 '+(287+i-32)+' L700 '+(286+i-32)+' Q830 '+(282+i-32)+' 1000 '+(242+(i-32)*11):
 'M0 '+y+' C120 '+y+' 144 '+(y-36*frac)+' 232 '+(y-76*frac)+' S327 '+(y-69*frac)+' 424 '+(y-92*frac)+' S560 '+(y-60*frac)+' 683 '+(y-114*frac)+' Q724 '+(y-122*frac)+' 750 '+(y-84*frac);
 if(i<=31)for(let x=760;x<=1010;x+=10){
 let a=(x-750)/260,swirl=Math.sin(a*11-t*.006+frac*5)*k*23*a+Math.sin(t*.004-a*16+i*.25)*a*9*k;
 path+='L'+x+' '+(y-84*frac+frac*a*52+swirl).toFixed(1)
 }
 p.setAttribute('d',path);p.style.strokeDashoffset=-t*(.09+k*.41)*(1+i/100)
 });
 all('#tunnel use').forEach(w=>w.setAttribute('transform','rotate('+-t*v*.002+')'))
}
velocity.oninput=changeSpeed;changeSpeed();let windTime=0;loop(svg,(_,dt)=>{if(!paused)stream(windTime+=dt)},25);
function welding(){
 const c=$('#heat'),g=c.getContext('2d'),w=300,h=innerWidth<850?180:114,l=w*h;
 c.width=w*3;c.height=h*3;g.scale(3,3);
 let a=new Float32Array(l),b=new Float32Array(l),melt=new Float32Array(l),base=new Float32Array(l);
 const raster=document.createElement('canvas');raster.width=w;raster.height=h;
 const p=raster.getContext('2d'),img=p.createImageData(w,h),pix=img.data;
 let active=false,demo=false,moved=false,px=0,py=0,life=0,sparks=[],time=0;
 for(let y=0;y<h;y++){let row=rnd()*7;for(let x=0;x<w;x++)base[y*w+x]=40+row+6*rnd()+11*Math.cos(x*.025+y*.013)-14*(Math.abs(y-h/2)<1)}
 function source(x,y,amp){
  for(let j=Math.max(2,y-9|0);j<Math.min(h-2,y+10);j++)for(let i=Math.max(2,x-9|0);i<Math.min(w-2,x+10);i++){
   let z=j*w+i;a[z]=Math.min(2.6,a[z]+amp*Math.exp(-((i-x)**2+(j-y)**2)/21))
  }
 }
 function point(x,y){
  x=clamp(x,6,w-6);y=clamp(y,6,h-6);
  let n=moved?Math.max(1,Math.ceil(Math.hypot(x-px,y-py)/2)):1;
  for(let i=1;i<=n;i++)source(px+(x-px)*i/n,py+(y-py)*i/n,1.32);
  px=x;py=y;moved=true;life=190
 }
 function step(){
  for(let j=w+1;j<l-w-1;j++){
   const u=a[j];b[j]=u*.985+.15*(a[j-1]+a[j+1]+a[j-w]+a[j+w]-4*u);
   if(u>.85)melt[j]=Math.max(melt[j],u);
  }let tmp=a;a=b;b=tmp
 }
 function draw(){
  for(let j=0;j<l;j++){
   let z=j*4,u=a[j],k=melt[j],f=base[j]+(k?26+k*18+(melt[j-1]-melt[j+1])*11+Math.sin(k*12)*7:0);
   pix[z]=f+Math.min(240,u*274)+Math.min(50,u*63);pix[z+1]=f+4+u*36+Math.max(0,u-.55)*122;pix[z+2]=f+9+Math.sin(Math.min(1,u*2)*3.14)*27+Math.max(0,u-1.06)*213;pix[z+3]=255
  }
  p.putImageData(img,0,0);g.drawImage(raster,0,0);
  if(active||demo){
   if(!paused){
    g.strokeStyle='#ce5922';g.lineWidth=.42;
    for(let n=0;n<8;n++){let angle=n*.785+time/145;g.beginPath();g.arc(px,py,3+n*.58,angle,angle+.8);g.stroke()}
    for(let i=0;i<3;i++)sparks.push([px,py,rnd()*6-3,-rnd()*3-.4,9+rnd()*15])
   }
   let light=g.createRadialGradient(px,py,0,px,py,20);light.addColorStop(0,'#fff');light.addColorStop(.18,'#ffe8b4bb');light.addColorStop(1,'#ff702000');g.fillStyle=light;g.fillRect(px-20,py-20,40,40)
  }
  if(!paused)for(let s of sparks){g.beginPath();g.moveTo(s[0],s[1]);s[0]+=s[2];s[1]+=s[3];s[3]+=.16;g.lineTo(s[0],s[1]);g.strokeStyle='rgba(255,202,119,'+s[4]/24+')';g.stroke();s[4]--}
  sparks=sparks.filter(s=>s[4]>0)
 }
 function clear(){moved=active=demo=false;sparks=[];a.fill(0);b.fill(0);melt.fill(0);life=0;draw();$('#tip').hidden=false}
 function aim(e){let rect=c.getBoundingClientRect();point((e.clientX-rect.left)*w/rect.width,(e.clientY-rect.top)*h/rect.height)}
 c.onpointerdown=e=>{if(!e.isPrimary)return;moved=demo=false;active=true;$('#tip').hidden=true;c.setPointerCapture(e.pointerId);aim(e)};
 c.onpointermove=e=>{if(active&&e.isPrimary)aim(e)};c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(e.isPrimary)active=moved=false};
 $('#wipe').onclick=clear;
 function write(t){let r=h*.32;if(t<1){let f=t*Math.PI*2;point(150+r*.86*Math.cos(f),h*.48+r*Math.sin(f))}else point(150+r*(.24+(t-1)*2.4),h*.48+r*(.44+(t-1)*2.45))}
 $('#demo').onclick=()=>{clear();$('#tip').hidden=true;if(paused){for(let i=0;i<137;i++)write(i/100);for(let i=0;i<140;i++)step();draw()}else{demo=true;time=0}};
 clear();
 loop(c,(_,dt)=>{if(!active&&!life&&!demo)return;time+=dt;if(demo){write(time/1950);if(time>=2650){demo=moved=false}}
 if(active||demo){source(px,py,.85);life=190}else life--;
 step();step();draw()},30)
}
welding();
const ending=$('#summit'),home=$('#home'),sky=$('#night'),ctx=sky.getContext('2d');
let stars=Array.from({length:560},()=>[rnd(),rnd()*.78,.18+rnd()*1.24,rnd()*7]),peak=new Image(),nightStart=0;
peak.src='land0.jpg';
function paintNight(t){
 let w=sky.width,h=sky.height,k=paused?1:clamp((t-nightStart)/4800),e=k*k*(3-2*k);
 let grad=ctx.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#020617');grad.addColorStop(.6,'#142444');grad.addColorStop(1,'#aa8274');
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 if(peak.naturalWidth){
 let scale=Math.max(w/peak.width,h*.64/peak.height),iw=peak.width*scale,ih=peak.height*scale,top=h-ih;
 ctx.globalAlpha=.98-e*.69;ctx.drawImage(peak,(w-iw)/2,top,iw,ih);ctx.globalAlpha=1;
 const fade=ctx.createLinearGradient(0,top,0,top+ih*.32);fade.addColorStop(0,'#071227');fade.addColorStop(1,'#07122700');
 ctx.fillStyle=fade;ctx.fillRect(0,0,w,Math.max(0,top+ih*.32));
 ctx.fillStyle='rgba(5,12,35,'+e*.32+')';ctx.fillRect(0,0,w,h);
 for(let [x,y,r,f] of stars){if(y*h>top+ih*.25+Math.abs(x-.52)*iw*.18)continue;
 ctx.globalAlpha=clamp((e-.15)*1.25)*(.67+.3*Math.sin((paused?0:t)/900+f));ctx.fillStyle='#fff7dc';ctx.beginPath();ctx.arc(x*w,y*h,r*Math.max(1,w/1200),0,7);ctx.fill()}
 ctx.globalAlpha=1
 }
 if(k>.84)home.classList.add('ready')
}
function fitSky(){sky.width=Math.min(1920,innerWidth*1.5);sky.height=Math.round(sky.width*innerHeight/innerWidth)}
$('#last').onclick=()=>{nightStart=performance.now();home.classList.remove('ready');fitSky();ending.showModal();paintNight(nightStart)};
addEventListener('resize',()=>{if(ending.open)fitSky()});
home.onclick=()=>{ending.close();window.scrollTo({top:0,behavior:'instant'})};
loop(sky,t=>{if(ending.open)paintNight(t)},22);
