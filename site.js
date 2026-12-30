'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
function icon(name) {
  return '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
}
function node(tag, className='', text='') {
  const element=document.createElement(tag);
  if(className) element.className=className;
  if(text) element.textContent=text;
  return element;
}
function wrap(n, max) {return ((n % max) + max) % max}
function plural(n, forms) {
  const d=n%10;
  return forms[n%100>=11 && n%100<=14 ? 2 : d===1?0:d>1&&d<5?1:2];
}

const photos = {
  1:'Чёрная полка с облицованным торцом',2:'Подвесная столешница с раковиной',
  3:'Встроенные полки над ванной',4:'Общий вид санузла в процессе ремонта',
  5:'Ванная с контрастной стеной под камень',6:'Облицовка угловой инсталляции',
  7:'Шеврон на коробе инсталляции',8:'Плитка под дерево в зоне душа',
  9:'Люк в рисунке плитки',10:'Ниша с полками у ванны',
  11:'Душевая с полукруглой перегородкой',12:'Чёрный керамогранит под мрамор'
};

const album = [
  {
    photo:3,title:'Полки над ванной',verb:'вырезал полки',
    note:'Каждую из пяти полок подгонял по месту. У стенок ниши оставил тонкий зазор под затирку.',
    focus:[468,620],position:.5,
    marks:`
      <path class="guide" d="M380 315l10 634M542 305l5 640"/>
      <path class="measure" d="M381 351l161-28M384 450l159-20M387 623l157-3M388 742l153 5M389 923l153 23"/>
      <path class="leader" d="M90 516 Q284 460 386 603 M362 596l24 7-4-24"/>
      <text x="64" y="481" transform="rotate(-5 64 481)">рез по месту</text>
      <path class="leader" d="M580 620q92-10 161 55"/>
      <circle cx="548" cy="620" r="13"/>
      <text x="615" y="735">тонкий шов</text>`
  },
  {
    photo:9,title:'Скрытый люк',verb:'спрятал люк',
    note:'На дверце две плитки. Шов между ними точно продолжает шов на стене.',
    focus:[434,461],position:.57,
    marks:`
      <path class="guide" d="M350 457l243 6q14 1 14 15l-19 441q-1 16-16 13l-223-52q-15-3-15-15l1-391q0-17 15-17Z"/>
      <path class="measure" d="M439 327l-17 632"/>
      <circle cx="435" cy="460" r="21"/><circle cx="425" cy="896" r="21"/>
      <path class="leader" d="M771 575Q689 636 458 606m19-15-19 15 18 17"/>
      <text x="544" y="551" transform="rotate(-4 544 551)">одна линия</text>`
  },
  {
    photo:6,title:'Угловой короб',verb:'собрал короб',
    note:'Треугольную деталь вырезал из одной плитки. Подогнал к обеим стенам и переднему краю короба.',
    focus:[516,656],position:.54,
    marks:`
      <path class="guide" d="M298 566v243 M722 566v243"/>
      <path class="measure face" d="M298 689l218-41 206 45Z"/>
      <path class="leader" d="M431 481q90 34 85 143m-14-21 14 21 15-20"/>
      <text x="218" y="452" transform="rotate(-4 218 452)">цельная плитка</text>
      <circle cx="298" cy="689" r="14"/><circle cx="722" cy="693" r="14"/>`
  },
  {
    photo:1,title:'Запил под 45°',verb:'вывел угол',
    note:'Обе кромки запилил под 45°. Так получился прямой угол без накладного профиля.',
    focus:[478,901],position:.77,
    marks:`
      <path class="measure" d="M58 794L477 903 661 577M477 903v157"/>
      <circle cx="477" cy="903" r="26"/>
      <path class="leader" d="M366 734Q342 850 451 885"/>
      <g class="bevel">
        <path class="face" d="M96 553h291l-51 51H96ZM393 559v187h-51V610Z"/>
        <path class="guide" d="M339 608l-62 62"/>
        <path class="measure" d="M299 553a88 88 0 0 0 26 62"/>
        <text x="115" y="525">45°</text>
        <path class="leader" d="M277 509q26 15 34 71"/>
      </g>`
  },
  {
    photo:12,title:'Швы в углу ванной',verb:'совместил швы',
    note:'Ещё до укладки разметил ряды на обеих стенах. В углу швы сошлись без ступеньки.',
    focus:[571,765],position:.57,
    marks:`
      <path class="guide" d="M580 379l-15 545"/>
      <path class="measure" d="M64 483L575 516 864 487 M62 817L570 764 855 835"/>
      <circle cx="575" cy="516" r="20"/><circle cx="570" cy="764" r="20"/>
      <path class="leader" d="M396 653q95 10 151 87m-23-8 23 8-2-24"/>
      <text x="120" y="630" transform="rotate(-4 120 630)">шов в шов</text>`
  }
];
const photoSrc=id=>'images/work-'+id+'.webp';
const viewer=$('#viewer'), photoGrid=$('#all-grid'), stage=$('.stage');
const thumbOrder=[3,5,4,9,10,8,7,6,11,1,2,12];
const buttonLabel=id=>photos[id];
const menu=$('#menu'),burger=$('#burger');
function toggleMenu(show) {
  menu.classList.toggle('open',show);
  burger.setAttribute('aria-expanded',String(show));
  burger.setAttribute('aria-label',show?'Закрыть меню':'Открыть меню');
}
burger.onclick=()=>toggleMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger')) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu(false);burger.focus()}});

const print=$('#print'), picture=$('#detail-photo'), loupe=$('#loupe'), lens=$('.lens');
const markup=$('#markup'), drawing=$('#work-marks'), film=$('#film'), frame=$('#frame');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let page=0,centerX=.5,centerY=.5,dragID=null,atDetail=true;
function thumb(label,id,action){
  const button=node('button','thumb');
  button.type='button';button.setAttribute('aria-label',label);
  const img=node('img');img.src=photoSrc(id);img.alt='';img.draggable=false;
  button.append(img);button.onclick=action;return button;
}
const shortcuts=album.map((item,i)=>{
  const b=thumb('Показать работу «'+item.title+'»',item.photo,()=>setPage(i));
  $('#shortcuts').append(b);return b;
});
markup.onclick=()=>{
  const marked=markup.getAttribute('aria-pressed')!=='true';
  markup.setAttribute('aria-pressed',String(marked));
  markup.querySelector('span').textContent=marked?'Скрыть':'Разметка';
  markup.setAttribute('aria-label',marked?'Скрыть разметку':'Разметка');
  print.classList.toggle('marked',marked);
  loupe.hidden=marked;
  if(!marked) placeLoupe();
};
const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
// The SVG, magnifier and photograph share the same 960 × 1280 source coordinates.
function frameGeometry(){
  const width=print.clientWidth, height=print.clientHeight;
  const scale=Math.max(width/960,height/1280);
  return {width,height,scale,cropX:(960*scale-width)/2,cropY:(1280*scale-height)*album[page].position};
}
function syncFrame(){
  const {width,height,scale,cropX,cropY}=frameGeometry();
  if(!width || !height) return;
  drawing.setAttribute('viewBox',[cropX,cropY,width,height].map(v=>v/scale).join(' '));
  if(atDetail){
    const [u,v]=album[page].focus;
    centerX=(u*scale-cropX)/width;
    centerY=(v*scale-cropY)/height;
  }
  placeLoupe();
}
function placeLoupe() {
  const {width:boxW,height:boxH,scale,cropX,cropY}=frameGeometry();
  const radius=loupe.offsetWidth/2, z=boxW>510?1.95:2.2;
  if(!radius || !boxW) return;
  const x=clamp(centerX*boxW,radius+4,boxW-radius-5);
  const y=clamp(centerY*boxH,radius+4,boxH-radius-5);
  const fullW=scale*960,fullH=scale*1280;
  const imageX=clamp(centerX*boxW,0,boxW)+cropX, imageY=clamp(centerY*boxH,0,boxH)+cropY;
  lens.style.backgroundSize=fullW*z+'px '+fullH*z+'px';
  const d=lens.clientWidth;
  const backgroundX=clamp(d/2-imageX*z,d-fullW*z,0);
  const backgroundY=clamp(d/2-imageY*z,d-fullH*z,0);
  lens.style.backgroundPosition=backgroundX+'px '+backgroundY+'px';
  loupe.style.transform='translate3d('+(x-radius)+'px,'+(y-radius)+'px,0)';
}
function setPage(index) {
  page=wrap(index,album.length);
  const p=album[page];
  picture.style.objectPosition='50% '+(100*p.position)+'%';
  picture.src=photoSrc(p.photo);
  picture.alt=photos[p.photo];
  lens.style.backgroundImage='url("'+photoSrc(p.photo)+'")';
  print.dataset.index=page;
  drawing.innerHTML=p.marks;
  shortcuts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));
  atDetail=true;
  $('#detail-number').textContent=String(page+1).padStart(2,'0');
  $('#detail-title').textContent=p.title;
  $('#detail-caption').textContent=p.note;
  const word=$('#verb');
  word.textContent=p.verb;
  if (!reduceMotion.matches && word.animate) {
    for(const target of [word,$('.rewritten path'),$('#detail-caption'),picture]) {
      target.getAnimations().forEach(a=>a.cancel());
    }
    word.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
      {duration:430,easing:'cubic-bezier(.15,.55,.3,1)'});
    $('.rewritten path').animate([{strokeDashoffset:1},{strokeDashoffset:0}],
      {delay:265,duration:350,fill:'backwards',easing:'ease-out'});
    for(const el of [picture,$('#detail-caption')]) el.animate([{opacity:.5},{opacity:1}],{duration:270});
  }
  syncFrame();
}
function movePoint(x,y) {
  atDetail=false;
  centerX=clamp(x,0,1); centerY=clamp(y,0,1);
  print.classList.add('used');
  placeLoupe();
}
function locate(event) {
  const b=print.getBoundingClientRect();
  movePoint((event.clientX-b.left)/b.width,(event.clientY-b.top)/b.height);
}
print.addEventListener('pointerdown',e=>{
  if(loupe.hidden || e.target.closest('button') || !e.isPrimary || e.button!==0) return;
  // Leave native page scrolling available outside the lens on touch screens.
  if(e.pointerType!=='mouse' && !e.target.closest('.loupe'))return;
  dragID=e.pointerId;
  print.setPointerCapture(dragID);
  print.classList.add('moving');
  locate(e);
});
print.addEventListener('pointermove',e=>{if(e.pointerId===dragID)locate(e)});
function release() {dragID=null;print.classList.remove('moving')}
['lostpointercapture','pointerup','pointercancel'].forEach(type=>print.addEventListener(type,release));
swipe(print,d=>setPage(page+d),e=>{if(!loupe.hidden)locate(e)});
loupe.addEventListener('keydown',e=>{
  const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!offset)return;
  e.preventDefault();
  movePoint(centerX+offset[0]*.05,centerY+offset[1]*.05);
});
new ResizeObserver(syncFrame).observe(print);
$$('[data-slide]').forEach(b=>b.onclick=()=>setPage(page+Number(b.dataset.slide)));
$('.rewritten').onclick=()=>setPage(page+1);
setPage(0);
let current=0;
function showPhoto(position) {
  const previous=current;
  current=wrap(position,thumbOrder.length);
  const opening=stage.hidden||!viewer.open;
  viewer.classList.add('single-photo');
  const id=thumbOrder[current];
  stage.hidden=false;photoGrid.hidden=true;
  $('#show-grid').hidden=false;
  $('#viewer-title').textContent=photos[id];
  const img=$('#large-photo');
  img.src=photoSrc(id); img.alt=photos[id];
  $('#photo-count').textContent=(current+1)+' / '+thumbOrder.length;
  if(!viewer.open) viewer.showModal();
  viewer.scrollTop=0;
  const active=film.children[current];
  for(const item of film.children)item.setAttribute('aria-pressed',String(item===active));
  if(film.clientWidth){
    film.scrollTo({left:active.offsetLeft+(active.clientWidth-film.clientWidth)/2,behavior:reduceMotion.matches||opening?'instant':'smooth'});
  }
  if(opening)viewer.querySelector('.close').focus({preventScroll:true});
  if(previous!==current && !opening && !reduceMotion.matches && img.animate){
    const dir=wrap(current-previous,thumbOrder.length)<=thumbOrder.length/2?1:-1;
    img.getAnimations().forEach(a=>a.cancel());
    img.animate([{opacity:.55,transform:'translateX('+dir*6+'%)'},{opacity:1,transform:'none'}],{duration:225,easing:'ease-out'});
  }
}
function showGrid(){
  viewer.classList.remove('single-photo');
  stage.hidden=true;photoGrid.hidden=false;
  $('#show-grid').hidden=true;
  $('#viewer-title').textContent='Все фотографии';
  if(!viewer.open)viewer.showModal();
  viewer.scrollTop=0;
}
thumbOrder.forEach((id,position)=>{
  const button=node('button','grid-photo');
  const img=node('img');img.src=photoSrc(id);img.loading='lazy';img.alt=buttonLabel(id);
  button.append(img);
  button.onclick=()=>showPhoto(position);
  photoGrid.append(button);
  film.append(thumb('Фото '+(position+1)+'. '+photos[id],id,()=>showPhoto(position)));
});
function swipe(element, action, tap) {
  let origin;
  element.addEventListener('touchstart', event=>{
    origin=event.touches.length===1 && !event.target.closest('button,a,.loupe')?event.touches[0]:null;
  }, {passive:true});
  element.addEventListener('touchcancel',()=>{origin=null},{passive:true});
  element.addEventListener('touchend', event=>{
    if(!origin || event.touches.length) return;
    const end=event.changedTouches[0];
    const dx=end.clientX-origin.clientX,dy=end.clientY-origin.clientY;
    origin=null;
    if(Math.abs(dx)>Math.min(43,element.clientWidth*.1) && Math.abs(dx)>Math.abs(dy)*1.25) action(dx<0?1:-1);
    else if(Math.abs(dx)+Math.abs(dy)<9 && tap)tap(end);
  }, {passive:true});
}

$('#all-photos').onclick=$('#show-grid').onclick=showGrid;
$('#see-photo').onclick=()=>showPhoto(thumbOrder.indexOf(album[page].photo));
$$('[data-photo]').forEach(b=>b.onclick=()=>showPhoto(current+Number(b.dataset.photo)));
let swiped=false;
frame.addEventListener('pointerdown',()=>{swiped=false});
swipe(frame,d=>{
  swiped=true;
  showPhoto(current+d);
});
frame.addEventListener('click',e=>{
  if(swiped){swiped=false;return}
  const box=frame.getBoundingClientRect();
  showPhoto(current+(e.clientX<box.left+box.width*.5?-1:1));
});
viewer.addEventListener('keydown',e=>{
  if(!stage.hidden && (e.key==='ArrowRight'||e.key==='ArrowLeft')) showPhoto(current+(e.key==='ArrowRight'?1:-1));
});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));

function renderReviews({items,rating,total,updated}) {
  const count=total+' '+plural(total,['отзыв','отзыва','отзывов']);
  $$('[data-rating]').forEach(n=>n.textContent=rating.toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1}));
  $$('[data-review-count]').forEach(n=>n.textContent=count);
  const date=new Date(updated+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric', month:'long',year:'numeric'});
  $('#review-date').textContent='Фрагменты отзывов с Авито. Рейтинг профиля на '+date;
  $('#quotes').replaceChildren();
  items.forEach(item=>{
    const figure=node('figure'), caption=node('figcaption');
    const info=node('div','quote-caption');
    info.append(node('strong','',item.name),node('span','',item.date));
    caption.append(info,node('p','service-label',item.service));
    figure.append(node('blockquote','','«'+item.text+'»'),caption);
    $('#quotes').append(figure);
  });
}
renderReviews(AVITO_REVIEWS);


const dock=$('.mobile-dock');
function updateDock() {
  const passedHero=$('.album-links').getBoundingClientRect().bottom<0;
  const belowCalc=$('#calc').getBoundingClientRect().bottom<96;
  const services=$('#services').getBoundingClientRect();
  const narrow=window.innerWidth<=760;
  const cost=$('#live-total');
  const toReceipt=narrow && $('#calc').getBoundingClientRect().top<innerHeight*.28 && $('#sum').getBoundingClientRect().bottom>innerHeight-12;
  const toServices=narrow && !$('#rates-link').hidden && services.top<innerHeight*.45 && services.bottom>110;
  const showCost=(toReceipt || toServices) && !$('#discuss').disabled;
  dock.hidden=!(passedHero && belowCalc && narrow && !showCost);
  cost.hidden=!showCost;
  cost.classList.toggle('up',toServices);
  const target=$('#total').getBoundingClientRect().height>innerHeight*.87?'#sum':'#total';
  if(cost.getAttribute('href')!==target) cost.setAttribute('href',target);
}
window.addEventListener('scroll',updateDock,{passive:true});
window.addEventListener('resize',updateDock);
const watchLayout=new ResizeObserver(updateDock);
for(const el of ['#calc-form','#service-list','#total'])watchLayout.observe($(el));
updateDock();
