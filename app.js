'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fold = s => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const agencies=['РИА Новости','РИА Недвижимость','ПРАЙМ','На самом деле','Sputnik'];
const agency='Россия сегодня';
const groups=[
 ['Бренды и редакции',['СберИндекс','ПОРА считать','Додо Пицца',agency,...agencies,'GoArctic','Ведомости']],
 ['Другие проекты',['Авторские проекты','Яндекс Лицей','The Pudding Cup','HackAging','Instagram*','TikTok']]
];
const formats=['Инфографика','Интерактивы','Исследования','Статьи','Видео','Печать'];
const single={'Интерактивы':'Интерактив','Исследования':'Исследование','Статьи':'Статья','Печать':'Журнал'};
const mats={'СберИндекс':'#161619','ПОРА считать':'#d7e5f4','На самом деле':'#d9e8d8','ПРАЙМ':'#dce4f1','РИА Новости':'#dfedeb','РИА Недвижимость':'#efe7d9','Sputnik':'#d9dfef','Яндекс Лицей':'#d0d5df','Авторские проекты':'#eedfe6','Instagram*':'#dcd8e9','TikTok':'#ebded5','The Pudding Cup':'#e6d9cd'};
const specials={sky:'#171d22',science:'#09090a',shift:'#dcccf4',magazine:'#f2d9e3',arctic:'#352d55',aurora:'#101b2c',postcard:'#26252c',coffee:'#c6d6c6',advent:'#0d3635',dodo:'#e3eafa','moscow-towers':'#dedcca',rassvet:'#262934'};
const catalogue=new Map(WORKS.map(a=>[a.id,a]));
for (const a of WORKS) a.terms=fold([a.title,a.brand,a.type,a.desc,agencies.includes(a.brand)?'МИА Россия сегодня':'',a.brand==='На самом деле'?'нсд':'',a.brand==='Sputnik'?'спутник':'',a.id==='shift'?'калькулятор':a.id==='dodo'?'dodo pizza':''].join(' '));
const params=new URLSearchParams(location.search);
const kinds={maps:'Карты',chart:'Статистические графики',diagram:'Схемы и иллюстрации',interactive:'Интерактивные истории',dashboard:'Дашборды',game:'Игры',video:'Видео',print:'Печатные издания',text:'Статьи',analysis:'Исследования'};
let kind=Object.hasOwn(kinds,params.get('viz'))?params.get('viz'):'',economy=params.get('theme')==='econ';
let brand=params.get('brand')||'',format=params.get('format')||'',query=(params.get('q')||'').slice(0,100),list=params.get('view')==='list';
if(fold(brand)==='нсд')brand='На самом деле';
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
  for(const [key,val] of Object.entries({brand,format,viz:kind,theme:economy?'econ':'',q:query,view:list?'list':'',limit:limit>12?limit:0,project}))if(val)u.searchParams.set(key,val);
  return u;
}
function goTop(){here.scrollIntoView({block:'start',behavior:'instant'})}
function label(a){return single[a.type]||a.type}
function views(n){
  return n>=10000?(n/1000).toLocaleString('ru-RU',{maximumFractionDigits:1})+' тыс.':String(n).replace(/(\d)(?=\d{3}$)/,'$1 ');
}
function metric(a){
  return '<span class="views" aria-label="'+views(a.views)+' просмотров">'+icon('play')+views(a.views)+'</span>';
}
function tile(a){
  const many=!a.views&&a.images.length>1&&a.ratio<.94;
  const cls=many?'sequence '+(a.id==='magazine'?'book':''):a.ratio>1.3&&a.ratio<1.88?'land':a.ratio>1.9?'':'poster';
  const visual=a.id==='arctic'?'<img src="arctic-map.svg" loading="lazy" decoding="async" alt="">':a.images.slice(0,many?2:1).map((src,i)=>'<img src="'+src+'.webp" loading="lazy" decoding="async" alt="">').join('');
  const meta=a.views?metric(a):'<i>·</i><span class="result-format">'+label(a)+'</span>';
  return '<a class="work" href="'+projectURL(a.id)+'" data-open="'+a.id+'"><div class="visual '+cls+'" style="--mat:'+(specials[a.id]||mats[a.brand]||'#e4e0e6')+'">'+visual+'</div><div class="eyebrow">'+esc(a.brand)+meta+'</div><h3>'+esc(a.title)+'</h3></a>';
}
function row(a){
  return '<a class="work row" href="'+projectURL(a.id)+'" data-open="'+a.id+'"><span>'+esc(a.brand)+'</span><h3>'+esc(a.title)+'</h3><span class="row-kind">'+(a.views?metric(a):label(a))+'</span>'+icon('arrow')+'</a>';
}
const kp=$('#display-kind'),econ=$('#econ');
kp.innerHTML=option('','Тип визуализации')+Object.entries(kinds).map(([v,n])=>option(v,n)).join('');
kp.onchange=()=>{kind=kp.value;limit=12;render();goTop()};
econ.onclick=()=>{economy=!economy;limit=12;render();goTop()};
function render(save=true){
  kp.value=kind;econ.setAttribute('aria-pressed',String(economy));
  filter.value=brand;formatPicker.value=format;
  for(const e of $$('.brand'))e.setAttribute('aria-pressed',String(brand===e.dataset.filter));
  const words=fold(query).split(' ');
  results=WORKS.filter(a=>includesBrand(a,brand)&&(!kind||a.tags.includes(kind))&&(!economy||a.tags.includes("econ"))&&(!format||a.type===format)&&words.every(q=>a.terms.includes(q)));
  const videoMode=kind==='video'||format==='Видео'||brand==='TikTok'||brand==='Instagram*';
  if(videoMode)results.sort((a,b)=>(b.views||0)-(a.views||0));
  const visible=results.slice(0,limit);
  const clips=visible.filter(a=>!list&&videoMode&&a.views);
  const tiles=visible.filter(a=>!list&&a.images.length&&!(videoMode&&a.views)), rows=visible.filter(a=>list||!a.images.length);
  $('#gallery').innerHTML=(clips.length?'<div class="tiles clips">'+clips.map(tile).join('')+'</div>':'')+(tiles.length?'<div class="tiles">'+tiles.map(tile).join('')+'</div>':'')+(rows.length?'<div class="rows">'+rows.map(row).join('')+'</div>':'');
  $('#count').textContent=results.length;
  $('#clear').hidden=!query;
  $('.scope').hidden=!(brand||format||query||kind||economy);
  $('#scope-name').textContent=[brand,format,kinds[kind],economy?'Экономика и бизнес':'',query?'Поиск':''].filter(Boolean).join(' / ');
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
for(const btn of $$('.reset'))btn.onclick=()=>{kind='';economy=false;query=search.value='';choose('','')};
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
  if(current.pages)$('#issue-page').value=String(page);
  const src=images[page]+'.webp';
  for(const img of [$('#image'),$('.enlarged img')]){
    img.src=src;img.alt=(current.id==='growing-up'&&page===1?'Съехать от мамы на первую зарплату':current.title)+(n>1?' · '+(page+1)+' из '+n:'')+(current.pages?' · '+current.pages[page]:'');
  }
  for(const p of $$('.pager')){p.hidden=n<2;p.querySelector('.pages').textContent=(page+1)+' / '+n}
  $('.enlarged').classList.remove('big');
  $('.enlarged').scrollTo(0,0);
  if(n>1){const next=new Image();next.src=images[(page+1)%n]+'.webp'}
}
const projectURL=id=>new URL(id==='coffee-lab'?'coffee/':'p-'+id+'.html',location.href).href;
function display(a){
  current=a;
  const i=sequence.indexOf(a);
  $('#case-index').textContent=(i+1)+' / '+sequence.length;
  $('#byline').textContent=a.brand+'  /  '+label(a);
  $('#detail-title').textContent=a.title;
  $('#view-total').hidden=!a.views;
  $('#view-total').textContent=a.views?views(a.views)+' просмотров на 28 декабря 2026 года':'';
  $('#issue').hidden=!a.pages;
  $('#issue-page').innerHTML=a.pages?a.pages.map((title,i)=>option(i,String(i+1).padStart(2,'0')+'  ·  '+title)).join(''):'';
  $('#description').textContent=a.desc.replace(/(\d)-(го|м|е|й)(?![а-я])/g,'$1‑$2').replace(/(^|\s)(в|во|к|с|от|по|у|из|на|и|о|за|а) /gi,'$1$2\u00a0');
  $('#sources').innerHTML=a.links.map(([text,url])=>a.pages
    ?'<a href="'+esc(url)+'" download="'+esc(url)+'">'+esc(text)+'<span>9,8 МБ '+icon('download')+'</span></a>'
    :'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(text)+icon('out')+'</a>').join('');
  const selection=['spief-locals','shift','sky','aurora','magazine','arctic'];
  if(a.id!=='coffee-lab')$('#sources').insertAdjacentHTML('beforeend','<a class="go-case" href="'+projectURL(a.id)+'">'+(a.pages?'Читать журнал и смотреть развороты':a.views?'Видео и источники':selection.includes(a.id)?'Как я работала над проектом':'Страница работы')+icon('arrow')+'</a>');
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
$('#issue-page').onchange=e=>image(Number(e.target.value));
document.addEventListener('keydown',e=>{
  if(!detail.open||e.target.tagName==='SELECT'||!['ArrowLeft','ArrowRight'].includes(e.key)||$('.enlarged').classList.contains('big')&&full.open)return;
  const step=e.key==='ArrowRight'?1:-1;
  if(current.images.length>1)image(page+step);
  else if(!full.open)change(step);
});
for(const area of [$('.art'),$('.enlarged')]){
  let start;
  area.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  area.addEventListener('touchend',e=>{
    if(!start||area.classList.contains('big')||!current||current.images.length<2)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>55&&Math.abs(dy)<35)image(page+(dx<0?1:-1));
  },{passive:true});
}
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
else if(!location.hash&&(brand||query||format||list||kind||economy))requestAnimationFrame(goTop);
