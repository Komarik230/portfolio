'use strict';
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
for(const form of all('.compute')){
 const run=()=>{
 const demand=Number(form.querySelector('input').value);
 const served=Math.min(30,Math.max(0,demand-12)),money=served*300-6000;
 form.querySelector('output').textContent=demand;
 form.querySelector('.sum').textContent=(money>0?'+':money<0?'−':'')+Math.abs(money).toLocaleString('ru-RU')+' ₽';
 form.querySelector('.math').textContent=served+' × 300 ₽ − 6 000 ₽';
 form.querySelector('.conclusion').textContent=money===0?'Смена окупилась':money>0?'Остаток после оплаты смены':'Смена не окупилась';
 };
 form.oninput=run;run();
}
for(const btn of all('[data-copy]'))btn.onclick=async()=>{
 const url=location.href.split('#')[0];
 try{await navigator.clipboard.writeText(url);btn.textContent='Ссылка скопирована';setTimeout(()=>btn.textContent='Скопировать ссылку',1800)}
 catch{window.prompt('Ссылка на страницу',url)}
};
if(one('#series')){
 const tabs=all('[data-topic]');
 const activate=key=>{
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.topic===key));
  for(const group of all('[data-group]'))group.hidden=group.dataset.group!==key;
 };
 for(const btn of tabs)btn.onclick=()=>activate(btn.dataset.topic);
 activate(tabs[0].dataset.topic);
}
if(document.body.dataset.cid){
 const work=WORKS.find(a=>a.id===document.body.dataset.cid);
 const popup=one('#reader'),reader=one('#read-image'),pagePicker=one('#jump'),photos=all('[data-pic]');
 const pages=work.pages?work.images:photos.map(x=>x.dataset.pic);
 let page=0;
 function set(n){
   page=(n+pages.length)%pages.length;
   const src=pages[page]+'.webp';
   const alt=work.pages?work.pages[page]:(photos[page]?.querySelector('img')?.alt||work.title);
   reader.src=src;reader.alt=alt;
   for(const node of all('.counter'))node.textContent=(page+1)+' / '+pages.length;
   if(pagePicker){
    pagePicker.value=page;
    const cover=one('#book-frame img');
    cover.src=src;cover.alt=alt;
    const next=new Image();next.src=pages[(page+1)%pages.length]+'.webp';
   }
   for(const e of all('.advance'))e.hidden=pages.length<2;
   reader.classList.remove('magnify');reader.parentElement.scrollTo(0,0);
 }
 function openPic(i){set(i);if(!popup.open)popup.showModal()}
 if(photos.length||pagePicker)set(0);
 if(pagePicker){pagePicker.onchange=()=>set(Number(pagePicker.value));one('#book-frame').onclick=()=>openPic(page)}
 photos.forEach((p,i)=>p.onclick=()=>openPic(i));
 for(const btn of all('[data-page]'))btn.onclick=()=>openPic(Number(btn.dataset.page));
 for(const btn of all('[data-skip]'))btn.onclick=()=>set(page+Number(btn.dataset.skip));
 one('#exit-reader').onclick=()=>popup.close();
 reader.onclick=e=>{
  const box=reader.getBoundingClientRect(),rx=(e.clientX-box.x)/box.width,ry=(e.clientY-box.y)/box.height;
  reader.classList.toggle('magnify');
  reader.parentElement.scrollTo(reader.clientWidth*rx-e.clientX,reader.clientHeight*ry-e.clientY);
 };
 popup.onclick=e=>{if(e.target===popup||e.target===reader.parentElement)popup.close()};
 document.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||reader.classList.contains('magnify')&&popup.open)return;
  if((popup.open||pagePicker)&&['ArrowRight','ArrowLeft'].includes(e.key))set(page+(e.key==='ArrowRight'?1:-1))
 });
 for(const el of all('#book-frame,#reader .pane')){
  let point;
  el.addEventListener('touchstart',e=>point=e.touches.length===1?e.touches[0]:null,{passive:true});
  el.addEventListener('touchend',e=>{
   if(!point||reader.classList.contains('magnify')&&popup.open)return;
   const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
   if(Math.abs(dx)>55&&Math.abs(dy)<40)set(page+(dx<0?1:-1));
   point=null;
  },{passive:true});
 }
 if(work.views)one('#watch').onclick=()=>{
   const mount=one('.mount'),u=new URL(work.links[0][1]),id=u.pathname.split('/').filter(Boolean).pop();
   const code=u.hostname==='www.tiktok.com'?'https://www.tiktok.com/player/v1/'+id+'?autoplay=1&rel=0':'https://www.instagram.com/reel/'+id+'/embed/';
   const frame=document.createElement('iframe');
   frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;
   frame.title=work.title;frame.src=code;mount.replaceChildren(frame);frame.focus();
 };
}
