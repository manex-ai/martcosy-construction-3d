'use strict';
const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
const icon=(name)=>'<svg class="ic" aria-hidden="true"><use href="icons.svg#'+name+'"/></svg>';
const header=$('header'),menu=$('.menu'),nav=$('nav'),sections=$$('main>section');
const isSmall=matchMedia('(max-width:940px)');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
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
async function changeMode(key){
  requested=key;
  const img=$('[data-image="'+key+'"]');
  closePin();
  if(!img.getAttribute('src'))img.src='assets/'+key+'.webp';
  try{await img.decode()}catch{if(!img.naturalWidth){$('#mode-name').textContent='Try again';return}}
  if(key!==requested)return;
  img.hidden=false;
  img.getBoundingClientRect();
  activeView=key;
  $('#mode-name').textContent=key[0].toUpperCase()+key.slice(1);
  modes.forEach(t=>t.setAttribute('aria-pressed',String(key===t.dataset.mode)));
  $$('.scene-img').forEach(i=>{i.classList.toggle('on',i===img);i.setAttribute('aria-hidden',String(i!==img))});
  pins.forEach((p,i)=>p.setAttribute('aria-label','Explore '+features[key][i][0].toLowerCase()));
}
modes.forEach(btn=>{
 btn.addEventListener('click',()=>changeMode(btn.dataset.mode));
 btn.addEventListener('pointerenter',()=>{let img=$('[data-image="'+btn.dataset.mode+'"]');if(!img.getAttribute('src'))img.src='assets/'+btn.dataset.mode+'.webp'});
});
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
$$('[data-quote]').forEach(b=>b.addEventListener('click',()=>{
 if(b.hasAttribute('data-index'))serviceSelect.value=services[+b.dataset.index][0];
 $('#draft').hidden=true;quote.showModal();
}));
let currentDraft='';
brief.addEventListener('input',()=>$('#draft').hidden=true);
brief.addEventListener('submit',e=>{
 e.preventDefault();
 const val=Object.fromEntries(new FormData(brief));
 const lines=['Hello Martcosy Construction,','', 'My name is '+val.fullName.trim()+'. I would like a quotation for the following project.','','Project type: '+val.service,'Location: '+val.location.trim()];
 if(val.details.trim())lines.push('Details: '+val.details.trim());
 lines.push('','Please let me know what else you need for a quote. Thank you.');
 currentDraft=lines.join('\n');
 $('#draft').hidden=false;
 if(e.submitter?.value==='email'){
   location.href='mailto:info@martcosyconstruction.co.zw?subject='+encodeURIComponent('Quote request • '+val.service)+'&body='+encodeURIComponent(currentDraft);
 }else{
   window.open('https://wa.me/263714077623?text='+encodeURIComponent(currentDraft),'_blank','noopener,noreferrer');
 }
});
async function copyTo(text,el){
 const old=el.textContent;
 let ok=false;
 try{await navigator.clipboard.writeText(text);ok=true}catch{
 const area=document.createElement('textarea');area.value=text;Object.assign(area.style,{position:'fixed',top:'0',left:'0',opacity:0});
 (quote.open?quote:document.body).append(area);area.select();try{ok=document.execCommand('copy')}catch{}area.remove();
 }
 el.textContent=ok?'Copied!':'Copy manually';
 if(!ok)window.prompt('Copy this text',text);
 setTimeout(()=>el.textContent=old,2200);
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
  const {start}=await import('./house.js');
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
function requestStage(n){
 $$('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===n)));
 model.dispatchEvent(new CustomEvent('stageview',{detail:n}));
 startViewer();
}
$$('[data-stage]').forEach(b=>b.addEventListener('click',()=>requestStage(Number(b.dataset.stage))));
$$('a[href="#model"]').forEach(a=>a.addEventListener('click',()=>requestStage({finished:2,structure:1,blueprint:3}[activeView])));
