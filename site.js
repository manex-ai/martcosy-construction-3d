'use strict';
const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
const icon=(name)=>'<svg class="ic" aria-hidden="true"><use href="icons.svg#'+name+'"/></svg>';
const header=$('header'),menu=$('.menu'),nav=$('nav'),sections=$$('main>section');
const isSmall=matchMedia('(max-width:940px)');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
// Leave an incoming fragment to the browser. Smooth scrolling is for in-page actions only.
document.addEventListener('click',e=>{
 if(e.target.closest('a[href^="#"]'))document.documentElement.classList.add('in-page');
},true);
function setMenu(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.addEventListener('click',()=>setMenu(!header.classList.contains('open')));
$('header').addEventListener('click',ev=>{if(ev.target.closest('a,[data-quote]')) setMenu(false)});
isSmall.addEventListener('change',()=>setMenu(false));
const navAnchors=$$('nav a');
let lastSection='';
function scrollState(){
  header.classList.toggle('solid',window.scrollY>22);
  const target=sections.filter(el=>el.getBoundingClientRect().top<=window.innerHeight*.32).pop();
  let id=target?.id;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-6) id='contact';
  if(id!==lastSection){
    navAnchors.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    lastSection=id;
  }
}
addEventListener('scroll',scrollState,{passive:true});
scrollState();

// Keep each architectural detail anchored to its location in the current concept view.
const features={
  finished:[['Cantilevered roof','The roof projects past the glazing to shade the rooms and cover the balcony.'],['Natural stone','A full-height stone chimney breaks up the long concrete and timber facade.'],['Full-height glazing','Sliding glass panels open the living area onto the garden terrace.']],
  structure:[['Roof slab','The exposed roof edge shows how far the slab projects beyond the columns.'],['Concrete core','This vertical element runs through both floors. Stone cladding comes later.'],['Brick infill','The masonry divides interior spaces while the main concrete frame carries the floors.']],
  blueprint:[['Roof profile','The upper outline traces the overhang and its junction with the timber soffit.'],['Chimney detail','The masonry pattern shows where stone will wrap the chimney.'],['Window layout','Vertical lines mark the spacing of the glazing along the terrace.']]
};
const feature=$('#feature'),pins=$$('.pin'),modes=$$('.view'),home=$('#home');
let activeView='finished',requested='finished',openPin=null;
function closePin(){
  if(openPin)openPin.setAttribute('aria-expanded','false');
  openPin=null;feature.hidden=true;
}
pins.forEach((pin,k)=>pin.addEventListener('click',()=>{
  if(openPin===pin){closePin();return}
  closePin();openPin=pin;pin.setAttribute('aria-expanded','true');
  const [title,detail]=features[activeView][k];
  $('h3',feature).textContent=title;
  $('p',feature).textContent=detail;
  feature.hidden=false;
  const rect=pin.getBoundingClientRect(),root=home.getBoundingClientRect();
  const x=rect.left+rect.width/2-root.left;
  let y=rect.top-root.top+rect.height+14;
  if(y+feature.offsetHeight>root.height-60)y=rect.top-root.top-feature.offsetHeight-14;
  feature.style.left=Math.max(18,Math.min(root.width-feature.offsetWidth-18,x-feature.offsetWidth/2))+'px';
  feature.style.top=y+'px';
}));
$('.x',feature).addEventListener('click',()=>{openPin?.focus();closePin()});
addEventListener('resize',closePin);
document.addEventListener('click',e=>{
 if(!e.target.closest('.pin,#feature')) closePin();
 if(!header.contains(e.target)) setMenu(false);
});
// Each change reveals a new construction layer in the same camera framing.
const film=$('#film'),progress=$('#progress');
const sequence=['blueprint','structure','finished'];
let wipe=null,stepTimer=0,playing=false,elapsed=0,epoch=0,playback=0;
function loadView(key){
  const image=$('[data-image="'+key+'"]');
  if(!image.getAttribute('src'))image.src='assets/'+key+'.webp';
  return image;
}
function changeMode(key,instant=false){
  requested=key;
  closePin();
  const img=loadView(key);
  return img.decode().catch(()=>{}).then(()=>{
    if(key!==requested)return;
    if(!img.naturalWidth){$('#mode-name').textContent='Try again';return}
    if(wipe)wipe.finish();
    if(key===activeView&&!img.hidden)return;
    const before=$('.scene-img.on');
    const forward=sequence.indexOf(key)>sequence.indexOf(activeView);
    activeView=key;
    $('#mode-name').textContent=key[0].toUpperCase()+key.slice(1);
    modes.forEach(t=>t.setAttribute('aria-pressed',String(key===t.dataset.mode)));
    $$('.scene-img').forEach(i=>{i.classList.add('viewed');i.setAttribute('aria-hidden',String(i!==img))});
    pins.forEach((p,i)=>p.setAttribute('aria-label','Explore '+features[key][i][0].toLowerCase()));
    img.hidden=false;
    const complete=()=>{
      before?.classList.remove('on');
      img.classList.add('on');img.classList.remove('incoming');
      wipe=null;
    };
    if(motion.matches||instant||!img.animate){complete();return}
    img.classList.add('incoming');
    const transition=img.animate([
     {clipPath:forward?'inset(100% 0 0 0)':'inset(0 0 100% 0)'},
     {clipPath:'inset(0 0 0 0)'}
    ],{duration:playing?1510:740,easing:'cubic-bezier(.61,.01,.22,1)',fill:'forwards'});
    wipe={finish(){transition.onfinish=null;complete();transition.cancel()}};
    transition.onfinish=()=>{complete();transition.cancel()};
  });
}
function filmLabel(text,iconName){
  $('#film-label').textContent=text;film.setAttribute('aria-label',text);
  $('use',film).setAttribute('href','icons.svg?v=2#'+iconName);
}
function stopFilm(pause=false){
  playback++;cancelAnimationFrame(stepTimer);
  if(pause&&epoch)elapsed+=performance.now()-epoch;
  playing=false;epoch=0;
  home.classList.remove('playing');
  progress.hidden=!pause;
  if(!pause)elapsed=0;
  filmLabel(pause?'Resume build':'Watch the build','play');
}
async function playFilm(){
  if(playing){stopFilm(true);return}
  const token=++playback;
  playing=true;
  home.classList.add('playing');closePin();
  filmLabel('Pause build','pause');
  const imgs=sequence.map(loadView);
  await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
  if(playback!==token)return;
  if(imgs.some(i=>!i.naturalWidth)){stopFilm();filmLabel('Retry build','play');return}
  epoch=performance.now();progress.hidden=false;
  let last=-1;
  function frame(now){
    if(!playing||token!==playback)return;
    const t=elapsed+(now-epoch),step=t<2150?0:t<5270?1:2;
    if(step!==last){changeMode(sequence[step],step===0);last=step}
    progress.style.transform='scaleX('+Math.min(1,t/8480)+')';
    if(t>=8480){stopFilm();return}
    stepTimer=requestAnimationFrame(frame);
  }
  frame(epoch);
}
film.addEventListener('click',playFilm);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stopFilm(true)});
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&playing)stopFilm(true)}).observe(home);
modes.forEach(btn=>{
 btn.addEventListener('click',()=>{stopFilm();changeMode(btn.dataset.mode)});
 btn.addEventListener('pointerenter',()=>loadView(btn.dataset.mode));
});
let swipeOrigin=null;
$('#scene').addEventListener('touchstart',e=>{
 swipeOrigin=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null;
},{passive:true});
$('#scene').addEventListener('touchend',e=>{
 if(!swipeOrigin)return;
 const dx=e.changedTouches[0].clientX-swipeOrigin.clientX,dy=e.changedTouches[0].clientY-swipeOrigin.clientY;
 swipeOrigin=null;
 if(Math.abs(dx)>55&&Math.abs(dx)>1.6*Math.abs(dy)){
  stopFilm();changeMode(sequence[(sequence.indexOf(activeView)+3-Math.sign(dx))%3]);
 }
},{passive:true});
const services=[
 ['Residential construction','home','From a single-storey family home to a multi-storey residence, we take the build from the first site survey through brickwork, roofing and final finishes.','04','A modern home in Ruwa nearing completion'],
 ['Commercial buildings','office','We build offices and retail spaces, coordinating the structural work, glazing and fit-out with the way your business will use the space.','12','Martcosy team on a building site with a glass facade'],
 ['Industrial buildings','industry','We prepare sites and build industrial shells and warehouses. Tell us the floor area, access and storage needs when you request a quote.','03','Excavation and site clearance by a Martcosy crew'],
 ['Structural steel','steel','We deliver steel structures for open interiors, long spans and heavy loads. Share your drawings, spans and intended use for a project review.','11','Martcosy crew placing concrete over steel reinforcement'],
 ['Renovations & extensions','reno','We update existing homes and business premises, from changing layouts and finishes to adding new rooms. Photos of the existing building help us assess the scope.','08','Brickwork in progress on scaffolding'],
 ['Civil engineering','civil','We handle excavation, groundworks, foundations and concrete works, starting with the conditions and levels on your site.','10','Hilltop site with foundations and curved formwork']
];
const serviceList=$('#service-list'),serviceImg=$('#service-image'),quote=$('#quote'),brief=$('#brief'),serviceSelect=brief.elements.service;
let serviceIndex=0;
services.forEach(([name,ic,copy,id,alt],i)=>{
 const section=document.createElement('div');section.className='service';
 section.innerHTML='<button aria-expanded="'+(i===0)+'" aria-controls="service-'+i+'">'+icon(ic)+name+icon(i?'plus':'minus')+'</button><div class="service-detail" id="service-'+i+'" '+(i?'hidden':'')+'><p>'+copy+'</p><button data-quote data-index="'+i+'">Request a quote</button></div>';
 section.firstElementChild.addEventListener('click',()=>{
   const next=serviceIndex===i?-1:i;
   $$('.service',serviceList).forEach((el,j)=>{
    const b=el.firstElementChild;
    b.setAttribute('aria-expanded',String(next===j));
    b.lastElementChild.firstElementChild.setAttribute('href','icons.svg#'+(next===j?'minus':'plus'));
    el.lastElementChild.hidden=next!==j;
   });
   serviceIndex=next;
   if(next===i){serviceImg.src='assets/work-'+id+'.webp';serviceImg.alt=alt}
 });
 serviceList.append(section);serviceSelect.add(new Option(name,name));
});
serviceSelect.add(new Option('Other / advice needed','Other / advice needed'));
const projects=[
 ['04','Modern development','Ruwa',1,'A two-storey home with a pitched facade and glass balcony'],
 ['01','Facade installation','Commercial',2,'Martcosy crew inspecting vertical fins on a commercial building'],
 ['07','Curved structural build','Structural',3,'Circular formwork and reinforcement seen from above'],
 ['02','Private residence','Harare',1,'Curved balcony and unfinished masonry on a private residence'],
 ['03','Commercial block','CBD',2,'Ground team and excavator preparing a commercial site'],
 ['10','Hilltop development','Ruwa Hills',3,'Hilltop formwork for a curved development'],
 ['05','Luxury residence','Harare',1,'Double-height glazing and columns at a Harare home'],
 ['08','Boundary wall','Masonry',3,'Scaffolded boundary wall under construction'],
 ['06','Family home','Residential',1,'A single-storey family home nearing completion'],
 ['09','Foundation works','Groundworks',3,'Martcosy crew digging foundation trenches'],
 ['12','Commercial frontage','Commercial',2,'Glass frontage and building supervision'],
 ['13','Brickwork & formwork','Masonry',3,'Exposed brickwork and concrete formwork']
];
const gallery=$('.gallery'),filters=$$('.filter button'),more=$('#more'),lb=$('#lightbox'),lightImage=$('#light-image');
let selected=0,showAll=false,visibleProjects=projects,photoIndex=0;
function drawGallery(){
 visibleProjects=projects.filter(p=>!selected||p[3]===selected);
 gallery.replaceChildren();
 visibleProjects.slice(0,showAll?Infinity:6).forEach(([id,title,label,category,alt],i)=>{
   const b=document.createElement('button');
   b.className='work';
   b.innerHTML='<span class="photo"><img width="1200" height="900" loading="lazy" src="assets/work-'+id+'.webp" alt="'+alt+'">'+icon('expand')+'</span><span class="meta">'+label+'</span><strong>'+title+'</strong>';
   b.addEventListener('click',()=>{showPhoto(i);lb.showModal()});
   gallery.append(b);
 });
 more.hidden=visibleProjects.length<=6;
 more.innerHTML=icon(showAll?'minus':'plus')+(showAll?'Show fewer projects':'Show more projects');
}
filters.forEach((b,i)=>b.addEventListener('click',()=>{
 filters.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
 selected=i;showAll=false;drawGallery();
}));
more.addEventListener('click',()=>{showAll=!showAll;drawGallery();if(!showAll)$('#projects').scrollIntoView();else gallery.children[6].focus({preventScroll:true})});
drawGallery();
function showPhoto(i){
 photoIndex=(visibleProjects.length+i)%visibleProjects.length;
 const [id,name,location,category,alt]=visibleProjects[photoIndex];
 lightImage.src='assets/work-'+id+'.webp';lightImage.alt=alt;
 $('#light-category').textContent=location;$('#light-title').textContent=name;
}
$('#next').onclick=()=>showPhoto(photoIndex+1);$('#prev').onclick=()=>showPhoto(photoIndex-1);
let start=0;
lightImage.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true});
lightImage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)showPhoto(photoIndex-Math.sign(dx))},{passive:true});
$$('dialog').forEach(d=>{
 $('[data-dismiss]',d).addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
// References belong only to the current enquiry. Personal fields never enter a design link.
const attached=$('#attached'),review=$('#review'),draft=$('#draft');
let reference=null,currentDraft='';
function showReference(data){
 reference=data;
 attached.hidden=!data;
 $('#service-label').hidden=!!data?.plan;
 $('#house-fields').hidden=!data?.plan;
 $('#att-title').textContent=data?.title||'';
 $('#att-details').textContent=data?.text||'';
}
function editBrief(){
 $('#quote-title').innerHTML='Get a quote<span class="accent">.</span>';
 brief.hidden=false;review.hidden=true;quote.scrollTop=0;
}
function ask(index=null,ref=null){
 if(playing)stopFilm(true);
 closePin();
 serviceSelect.value=index===null?'':services[index][0];
 showReference(ref);
 editBrief();
 quote.showModal();quote.scrollTop=0;
}
$$('[data-quote]').forEach(b=>b.addEventListener('click',()=>{
 if(b.hasAttribute('data-index'))ask(Number(b.dataset.index));
 else if(lastSection==='model'&&(hasPlan||model.getBoundingClientRect().top<=header.offsetHeight+5))askPlan();
 else ask();
}));
$('#detail-quote').onclick=()=>{
 const [item,detail]=features[activeView][Number(openPin.dataset.feature)];
 ask(0,{title:'Design feature',text:item,lines:['I am interested in this feature: '+item+'.',detail]});
};
$('#similar').onclick=()=>{
 const [id,name,locationLabel,category]=visibleProjects[photoIndex];
 lb.close();
 const service=category===1?0:category===2?1:([7,10,9].includes(Number(id))?5:null);
 const caption=name+' · '+locationLabel;
 ask(service,{title:'Project reference',text:caption,lines:['I have a similar project in mind: '+caption+'.','Reference photo: '+new URL('assets/work-'+id+'.webp',location.href).href]});
};
$('#att-remove').onclick=()=>{showReference(null);serviceSelect.focus()};
$('#edit-brief').onclick=()=>{editBrief();brief.elements.fullName.focus({preventScroll:true})};
brief.addEventListener('submit',e=>{
 e.preventDefault();
 const val=Object.fromEntries(new FormData(brief));
 const lines=['Hello Martcosy Construction,','', 'My name is '+val.fullName.trim()+'. I would like a quote for the following project.','','Project type: '+val.service,'Location: '+val.location.trim()];
 if(reference){
  lines.push(...reference.lines);
  if(reference.plan){
   if(val.bedrooms)lines.push('Bedrooms: '+val.bedrooms);
   if(val.plans)lines.push('House plans: '+val.plans);
   lines.push('3D concept: '+reference.url);
  }
 }
 if(val.details.trim())lines.push('Details: '+val.details.trim());
 lines.push('','Please let me know what else you need for a quote. Thank you.');
 currentDraft=lines.join('\n');
 draft.textContent=currentDraft;
 $('#wa-send').href='https://wa.me/263714077623?text='+encodeURIComponent(currentDraft);
 $('#mail-send').href='mailto:info@martcosyconstruction.co.zw?subject='+encodeURIComponent('Quote request • '+val.service)+'&body='+encodeURIComponent(currentDraft);
 $('#quote-title').innerHTML='Your request<span class="accent">.</span>';
 brief.hidden=true;review.hidden=false;quote.scrollTop=0;draft.scrollTop=0;draft.focus({preventScroll:true});
});
async function copyTo(text,el){
 const old=el.dataset.copyLabel||el.textContent;
 el.dataset.copyLabel=old;clearTimeout(el.copyTimer);
 let ok=false;
 try{await navigator.clipboard.writeText(text);ok=true}catch{
 const area=document.createElement('textarea');area.value=text;Object.assign(area.style,{position:'fixed',top:'0',left:'0',opacity:0});
 (quote.open?quote:document.body).append(area);area.select();try{ok=document.execCommand('copy')}catch{}area.remove();
 }
 el.textContent=ok?'Copied!':'Copy manually';
 if(!ok)window.prompt('Copy this text',text);
 el.copyTimer=setTimeout(()=>el.textContent=old,2200);
}
$('#copy').onclick=()=>copyTo(location.origin+location.pathname,$('#copy span'));
$('#copy-brief').onclick=()=>copyTo(currentDraft,$('#copy-brief'));

// Load the interactive house only when the visitor approaches the model.
const model=$('#model'),exp=$('#expand');
let full=false;
function expand(yes){
 const before=model.getBoundingClientRect();
 if(yes){
  const space=document.createElement('div');space.id='placeholder';space.style.height=before.height+'px';model.before(space);
 }
 full=yes;model.classList.toggle('full',yes);document.body.classList.toggle('lock',yes);
 if(!yes)$('#placeholder')?.remove();
 exp.setAttribute('aria-pressed',String(yes));
 exp.innerHTML=icon(yes?'shrink':'expand');
 exp.title=yes?'Exit expanded view':'Expand model';exp.setAttribute('aria-label',exp.title);
 $$('header,main>section:not(#model),footer,.skip').forEach(el=>el.inert=yes);
 exp.focus({preventScroll:true});
 if(!yes)model.scrollIntoView({behavior:'instant',block:'center'});
}
exp.addEventListener('click',()=>expand(!full));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  closePin();if(header.classList.contains('open')){setMenu(false);menu.focus()}
  if(full)expand(false);
 }
 if(lb.open&&['ArrowRight','ArrowLeft'].includes(e.key))showPhoto(photoIndex+(e.key==='ArrowRight'?1:-1));
});
let ready=false;
async function startViewer(){
 if(ready)return;
 ready=true;
 try{
  const {start}=await import('./house.js?v=2');
  start();
 }catch(e){
  console.error(e);
  $('#model-loader').innerHTML='<button class="btn ghost">Retry 3D view</button>';
  $('#model-loader').style.pointerEvents='auto';
  $('#model-loader button').onclick=()=>location.reload();
 }
}
const mObserver=new IntersectionObserver(([e])=>{if(e.isIntersecting){startViewer();mObserver.disconnect()}},{rootMargin:'300px'});
mObserver.observe(model);
// The scope controls what is sent. Switching inspection views only changes the camera and layers.
const scope=$('#scope'),stageButtons=$$('[data-stage]');
const phase={home:2,base:0,shell:1,finish:2};
const configKeys=['floors','roof','finish'];
let stage=2,hasPlan=false;
const choice=key=>$('[data-'+key+'][aria-pressed=true]').dataset[key];
const summary=()=>{
 const floors=choice('floors')==='1'?'Single':'Double';
 const finish={sand:'sand tones',brick:'face brick',slate:'slate tones'}[choice('finish')];
 return floors+'-storey home, '+choice('roof')+' roof, '+finish;
};
function designURL(){
 const url=new URL(location.origin+location.pathname);
 url.searchParams.set('design',[...configKeys.map(choice),scope.value,stage].join('-'));
 url.hash='model';
 return url.href;
}
function askPlan(){
 const text=summary(),work=scope.selectedOptions[0].textContent;
 ask(0,{title:work,plan:true,text,url:designURL(),lines:['Work to quote: '+work,'Design preference: '+text+'.']});
}
$('#plan-quote').onclick=askPlan;
$('#share-plan').onclick=()=>copyTo(designURL(),$('#share-plan span'));
function caption(){
 const copy=[
  'The footings and ground beams show where the house meets the ground.',
  'The exposed frame shows how columns and beams support the '+choice('roof')+' roof.',
  'Concept · '+summary()+'.',
  choice('floors')==='1'?'The roof lifts away to reveal the rooms and ground slab.':'The roof, upper rooms and floor slab lift apart to reveal the frame.'
 ];
 $('#stage-text').textContent=copy[stage];
}
function requestStage(n){
 stage=n;
 stageButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===n)));
 caption();
 model.dispatchEvent(new CustomEvent('stageview',{detail:n}));
 startViewer();
}
function setChoice(key,value){
 const list=$$('[data-'+key+']');
 if(!list.some(b=>b.dataset[key]===value))return false;
 list.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
 return true;
}
for(const key of configKeys){
 for(const b of $$('[data-'+key+']')){
  b.addEventListener('click',()=>{
    hasPlan=true;
    const changed=choice(key)!==b.dataset[key];
    if(changed){
      setChoice(key,b.dataset[key]);
      model.dispatchEvent(new Event('redesign'));
    }
    if(stage<2)requestStage(2);
    else {caption();startViewer()}
  });
 }
}
scope.onchange=()=>{hasPlan=true;requestStage(phase[scope.value])};
stageButtons.forEach(b=>b.addEventListener('click',()=>requestStage(Number(b.dataset.stage))));
$$('a[href="#model"]').forEach(a=>a.addEventListener('click',()=>{
 if(playing)stopFilm(true);
 if(!hasPlan)requestStage({finished:2,structure:1,blueprint:3}[activeView]);
}));
const preset=new URL(location.href).searchParams.get('design');
if(preset&&/^[12]-(flat|pitched)-(sand|slate|brick)-(home|base|shell|finish)-[0-3]$/.test(preset)){
 const values=preset.split('-');
 configKeys.forEach((key,i)=>setChoice(key,values[i]));
 scope.value=values[3];hasPlan=true;requestStage(Number(values[4]));

}else caption();
