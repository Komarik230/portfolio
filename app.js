'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fold = s => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const agencies=['РИА Новости','РИА Недвижимость','ПРАЙМ','НСД','Sputnik'];
const agency='Россия сегодня';
const groups=[
 ['Бренды и редакции',['СберИндекс','ПОРА считать','Додо Пицца',agency,...agencies,'GoArctic','Ведомости']],
 ['Другие проекты',['Авторские проекты','Яндекс Лицей','The Pudding Cup','HackAging','Instagram*','TikTok']]
];
const formats=['Инфографика','Интерактивы','Исследования','Статьи','Видео','Печать'];
const single={'Интерактивы':'Интерактив','Исследования':'Исследование','Статьи':'Статья','Печать':'Журнал'};
const mats={'СберИндекс':'#161619','ПОРА считать':'#d7e5f4','НСД':'#d9e8d8','ПРАЙМ':'#dce4f1','РИА Новости':'#dfedeb','РИА Недвижимость':'#efe7d9','Sputnik':'#d9dfef','Яндекс Лицей':'#d0d5df','Авторские проекты':'#eedfe6','Instagram*':'#dcd8e9','TikTok':'#ebded5','The Pudding Cup':'#e6d9cd'};
const specials={sky:'#171d22',science:'#09090a',shift:'#dcccf4',magazine:'#f2d9e3',arctic:'#352d55',aurora:'#101b2c',postcard:'#26252c',coffee:'#c6d6c6',advent:'#0d3635',dodo:'#e3eafa','moscow-towers':'#dedcca',rassvet:'#262934'};
const catalogue=new Map(WORKS.map(a=>[a.id,a]));
for (const a of WORKS) a.terms=fold([a.title,a.brand,a.type,a.desc,agencies.includes(a.brand)?'МИА Россия сегодня':'',a.brand==='НСД'?'На самом деле':'',a.brand==='Sputnik'?'спутник':'',a.id==='shift'?'калькулятор':a.id==='dodo'?'dodo pizza':''].join(' '));
const params=new URLSearchParams(location.search);
let brand=params.get('brand')||'',format=params.get('format')||'',query=(params.get('q')||'').slice(0,100),list=params.get('view')==='list';
if(!groups.some(([,g])=>g.includes(brand)))brand='';
if(!formats.includes(format))format='';
let limit=Math.max(12,Math.min(WORKS.length,Number(params.get('limit'))||12));
let results=[],current=null,page=0,sequence=[],returnFocus=null,toast;
const detail=$('#detail'), full=$('#full'), filter=$('#brand'), formatPicker=$('#format'), search=$('#query'), here=$('#works');
const includesBrand=(a,b)=>!b||(b===agency?agencies.includes(a.brand):a.brand===b);
const countOf=b=>WORKS.filter(a=>includesBrand(a,b)).length;
const option=(str,label)=>'<option value="'+esc(str)+'">'+esc(label||str)+'</option>';
const brandButton=b=>'<button class="brand '+(agencies.includes(b)?'child':'')+'" data-filter="'+esc(b)+'">'+esc(b||'Все работы')+'<b>'+countOf(b)+'</b></button>';
$('#brands').innerHTML=brandButton('')+groups.map(([name,arr])=>'<p class="group-label">'+name+'</p>'+arr.map(brandButton).join('')).join('');
filter.innerHTML=option('','Все бренды')+groups.map(([n,arr])=>'<optgroup label="'+n+'">'+arr.map(a=>option(a)).join('')+'</optgroup>').join('');
formatPicker.innerHTML=option('','Все форматы')+formats.map(a=>option(a)).join('');
search.value=query;
function address(project){
  const u=new URL(location.href);
  u.search='';u.hash='';
  for(const [key,val] of Object.entries({brand,format,q:query,view:list?'list':'',limit:limit>12?limit:0,project}))if(val)u.searchParams.set(key,val);
  return u;
}
function goTop(){here.scrollIntoView({block:'start',behavior:'instant'})}
function label(a){return single[a.type]||a.type}
function tile(a){
  const many=a.images.length>1&&a.ratio<.94;
  const cls=many?'sequence '+(a.id==='magazine'?'book':''):a.ratio>1.3&&a.ratio<1.88?'land':a.ratio>1.9?'':'poster';
  const visual=a.images.slice(0,many?2:1).map((src,i)=>'<img src="'+src+'.webp" loading="lazy" decoding="async" alt="">').join('');
  return '<a class="work" href="?project='+a.id+'" data-open="'+a.id+'"><div class="visual '+cls+'" style="--mat:'+(specials[a.id]||mats[a.brand]||'#e4e0e6')+'">'+visual+'</div><div class="eyebrow">'+esc(a.brand)+'<i>·</i><span class="result-format">'+label(a)+'</span></div><h3>'+esc(a.title)+'</h3></a>';
}
function row(a){
  return '<a class="work row" href="?project='+a.id+'" data-open="'+a.id+'"><span>'+esc(a.brand)+'</span><h3>'+esc(a.title)+'</h3><span class="row-kind">'+label(a)+'</span>'+icon('arrow')+'</a>';
}
function render(save=true){
  filter.value=brand;formatPicker.value=format;
  for(const e of $$('.brand'))e.setAttribute('aria-pressed',String(brand===e.dataset.filter));
  const words=fold(query).split(' ');
  results=WORKS.filter(a=>includesBrand(a,brand)&&(!format||a.type===format)&&words.every(q=>a.terms.includes(q)));
  const visible=results.slice(0,limit);
  const tiles=visible.filter(a=>!list&&a.images.length), rows=visible.filter(a=>list||!a.images.length);
  $('#gallery').innerHTML=(tiles.length?'<div class="tiles">'+tiles.map(tile).join('')+'</div>':'')+(rows.length?'<div class="rows">'+rows.map(row).join('')+'</div>':'');
  $('#count').textContent=results.length;
  $('#clear').hidden=!query;
  $('.scope').hidden=!(brand||format||query);
  $('#scope-name').textContent=[brand,format,query?'Поиск':''].filter(Boolean).join(' / ');
  $('#empty').hidden=results.length!==0;
  $('.more').hidden=visible.length>=results.length;
  $('#show-all').hidden=results.length-visible.length<=12;
  $('#more-items').textContent='Показать ещё '+Math.min(12,results.length-visible.length);
  $('#grid-btn').setAttribute('aria-pressed',String(!list));
  $('#list-btn').setAttribute('aria-pressed',String(list));
  if(save)history.replaceState(null,'',address());
}
function choose(b,f){
  brand=b;format=f;limit=12;render();goTop();
}
$('#brands').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.filter,format)};
filter.onchange=()=>choose(filter.value,format);
formatPicker.onchange=()=>choose(brand,formatPicker.value);
search.oninput=()=>{query=search.value;limit=12;render()};
$('#clear').onclick=()=>{query=search.value='';render();search.focus()};
for(const btn of $$('.reset'))btn.onclick=()=>{query=search.value='';choose('','')};
$('#grid-btn').onclick=()=>{list=false;render()};
$('#list-btn').onclick=()=>{list=true;render()};
function grow(n){
  const first=results[limit];
  limit=n;render();
  if(first)$('#gallery [data-open="'+first.id+'"]')?.focus({preventScroll:true});
}
$('#more-items').onclick=()=>grow(limit+12);
$('#show-all').onclick=()=>grow(results.length);
function image(i){
  const images=current.images,n=images.length;
  $('.art').hidden=n===0;
  detail.classList.toggle('no-image',!n);
  if(!n)return;
  page=(i+n)%n;
  const src=images[page]+'.webp';
  for(const img of [$('#image'),$('.enlarged img')]){
    img.src=src;img.alt=current.title+(n>1?' · '+(page+1)+' из '+n:'');
  }
  for(const p of $$('.pager')){p.hidden=n<2;p.querySelector('.pages').textContent=(page+1)+' / '+n}
  $('.enlarged').classList.remove('big');
  $('.enlarged').scrollTo(0,0);
  if(n>1){const next=new Image();next.src=images[(page+1)%n]+'.webp'}
}
const projectURL=id=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('project',id);return u.href};
function display(a){
  current=a;
  const i=sequence.indexOf(a);
  $('#case-index').textContent=(i+1)+' / '+sequence.length;
  $('#byline').textContent=a.brand+'  /  '+label(a);
  $('#detail-title').textContent=a.title;
  $('#description').textContent=a.desc.replace(/(\d)-(го|м|е|й)(?![а-я])/g,'$1‑$2').replace(/(^|\s)(в|во|к|с|от|по|у|из|на|и|о|за|а) /gi,'$1$2\u00a0');
  $('#sources').innerHTML=a.links.map(([text,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(text)+icon('out')+'</a>').join('');
  $('#footnote').hidden=a.brand!=='Instagram*';
  $('#footnote').textContent=$('footer small').textContent;
  $('#share span').textContent='Скопировать ссылку';
  $('.case-tail').hidden=sequence.length<2;
  image(0);
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
  document.title=a.title+' — Ульяна Авлеева';
}
function openProject(id,push){
  const a=catalogue.get(id);if(!a)return;
  sequence=results.includes(a)?results:WORKS;
  if(push){returnFocus=document.activeElement;history.pushState({fromPage:true},'',address(id))}
  display(a);
}
function change(n){
  const a=sequence[(sequence.indexOf(current)+n+sequence.length)%sequence.length];
  history.replaceState(history.state,'',address(a.id));
  display(a);
}
const originalTitle=document.title;
function finish(){
  if(full.open)full.close();
  if(detail.open)detail.close();
  document.title=originalTitle;
  current=null;
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  returnFocus=null;
}
function dismiss(){
  if(full.open){full.close();return}
  if(history.state?.fromPage)history.back();
  else{finish();history.replaceState(null,'',address());goTop()}
}
document.addEventListener('click',e=>{
  const anchor=e.target.closest('[data-open]');
  if(anchor&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
    e.preventDefault();openProject(anchor.dataset.open,true);
  }
});
window.addEventListener('popstate',()=>{
  const id=new URL(location.href).searchParams.get('project');
  if(catalogue.has(id))openProject(id,false);
  else if(detail.open)finish();
});
for(const d of [full,detail]){
  d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  d.querySelector('.close-case').onclick=dismiss;
  d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}};
}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
$('#expand').onclick=()=>{full.showModal();$('.enlarged').classList.remove('big');$('.enlarged').scrollTo(0,0)};
$('.enlarged').onclick=e=>{
  if(e.target.tagName!=='IMG'){dismiss();return}
  const el=e.currentTarget,box=e.target.getBoundingClientRect();
  const x=(e.clientX-box.x)/box.width,y=(e.clientY-box.y)/box.height;
  el.classList.toggle('big');
  el.scrollTo(e.target.clientWidth*x-e.clientX,e.target.clientHeight*y-e.clientY+32);
};
for(const b of $$('[data-step]'))b.onclick=()=>image(page+Number(b.dataset.step));
document.addEventListener('keydown',e=>{
  if(!detail.open||!['ArrowLeft','ArrowRight'].includes(e.key)||$('.enlarged').classList.contains('big')&&full.open)return;
  const step=e.key==='ArrowRight'?1:-1;
  if(current.images.length>1)image(page+step);
  else if(!full.open)change(step);
});
let x0,y0;
$('.art').addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
$('.art').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>55&&Math.abs(dy)<35&&current?.images.length>1)image(page+(dx<0?1:-1))},{passive:true});
$('#share').onclick=async()=>{
  const u=projectURL(current.id);
  try{
    await navigator.clipboard.writeText(u);
    $('#share span').textContent='Ссылка скопирована';
    clearTimeout(toast);toast=setTimeout(()=>$('#share span').textContent='Скопировать ссылку',1800);
  }catch{window.prompt('Ссылка на работу',u)}
};
render(false);
if(catalogue.has(params.get('project')))openProject(params.get('project'),false);
else if(!location.hash&&(brand||query||format||list))requestAnimationFrame(goTop);
