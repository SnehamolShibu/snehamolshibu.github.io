{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>/^https:\/\/\S+$/i.test(u||'');
const okPath=p=>/^((images|files)\/)?[\w.\-]+$/.test(p||'');
let S={title:'',intro:'',avatar:''},P=[],R=[],f='All',qv='';
const ytId=u=>{const m=String(u).match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:''};
function media(p){
 const a=(p.media||[]).map(m=>{
  if(m.type==='image'&&okPath(m.src))return'<img loading="lazy" alt="" src="'+esc(m.src)+'">';
  if(m.type==='video'&&okPath(m.src))return'<video src="'+esc(m.src)+'" controls playsinline muted preload="metadata"></video>';
  if(m.type==='youtube'&&/^[\w-]{6,}$/.test(m.src))return'<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+esc(m.src)+'" allow="encrypted-media; picture-in-picture" allowfullscreen title="Video"></iframe>';
  return''}).filter(Boolean);
 if(!a.length)return'';return'<div class="media">'+a.join('')+'</div>'+(a.length>1?'<div class="mcount">Swipe for all '+a.length+' →</div>':'')}
const star='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>';
const SPARKS=['s1','s2','s3','s4'].map(c=>'<span class="spark '+c+'" aria-hidden="true">'+star+'</span>').join('');
const rb=t=>'<span class="rb">'+[...t].map(c=>c===' '?' ':'<span>'+esc(c)+'</span>').join('')+'</span>';
function fancy(t){t=String(t||'').trim();const i=t.lastIndexOf(' ');return i<0?rb(t):rb(t.slice(0,i))+' <em>'+esc(t.slice(i+1))+'</em>'}
const isDrive=u=>/(drive|docs)\.google\.com/i.test(u||'');
function noteHtml(t){return esc(t).replace(/https:\/\/[^\s<]+/g,m=>'<a href="'+m+'" target="_blank" rel="noopener">'+m+'</a>').replace(/\n/g,'<br>')}
function resItem(r){
 let ic='📝',lab='',href='';
 if(r.type==='pdf'&&okPath(r.file)){ic='📄';lab='Open PDF';href=r.file}
 else if(r.type==='link'&&okUrl(r.url)){ic=isDrive(r.url)?'📁':'🔗';lab=isDrive(r.url)?'Open in Google Drive':'Open link';href=r.url}
 const body=r.type==='note'?'<div class="rnote" hidden>'+noteHtml(r.text)+'</div>':(r.text?'<p>'+noteHtml(r.text)+'</p>':'');
 return'<article class="res" data-s="'+esc((r.title+' '+(r.text||'')).toLowerCase())+'"><div class="rhead"><span class="ric" aria-hidden="true">'+ic+'</span><h3>'+esc(r.title)+'</h3></div>'+body+
 (href?'<a class="ropen" href="'+esc(href)+'" target="_blank" rel="noopener">'+lab+' ↗</a>':'')+(r.type==='note'?'<button type="button" class="ropen" data-note>Read note</button>':'')+'</article>'}
function resources(){if(!R.length)return'';return'<section class="wrap resw" id="resources"><h2 class="rtitle">Free resources &amp; notes</h2><div class="rgrid">'+R.map(resItem).join('')+'</div></section>'}
const stores=()=>['All',...new Set(P.map(p=>p.store))];
function render(){
 const list=P.filter(p=>f==='All'||p.store===f).sort((a,b)=>b.n-a.n);
 document.title=S.title||'My favourite finds';
 $('app').innerHTML=
 '<div class="disc">This page contains affiliate links. I may earn a small commission if you buy through them, at no extra cost to you.</div>'+
 '<header class="wrap">'+SPARKS+(okPath(S.avatar)?'<span class="avwrap"><img class="av" alt="" src="'+esc(S.avatar)+'?v='+Date.now()+'"><span class="hi">hi ♡</span></span>':'')+'<h1>'+fancy(S.title)+'</h1><p>'+esc(S.intro)+'</p>'+(okPath(S.guide)?'<a class="guide" href="'+esc(S.guide)+'" target="_blank" rel="noopener">📄 Free guide: Build your own shop page</a>':'')+
 (P.length?'<form class="find" id="find" role="search"><label for="num">Search products</label><div class="row"><input id="num" type="search" placeholder="Try: scarf, tea, #3" autocomplete="off" value="'+esc(qv)+'"><button class="btn">Search</button></div><small id="fm"></small></form>':'')+
 '</header>'+resources()+'<main class="wrap">'+(R.length&&P.length?'<h2 class="rtitle">My favourite products</h2>':'')+
 (stores().length>2?'<div class="bar">'+stores().map(s=>'<button class="chip" aria-pressed="'+(s===f)+'">'+esc(s)+'</button>').join('')+'</div>':'')+
 (P.length?'<div class="grid">'+list.map(p=>'<article class="card" id="p'+p.n+'" data-n="'+p.n+'" data-s="'+esc((p.name+' '+p.note+' '+p.store).toLowerCase())+'"><div class="top"><span class="n">#'+p.n+'</span><span class="tags"><span class="st '+esc(String(p.store).toLowerCase())+'">'+esc(p.store)+'</span><span class="st">Affiliate link</span></span></div>'+media(p)+'<h2>'+esc(p.name)+'</h2><p>'+esc(p.note)+'</p>'+(okUrl(p.url)?'<a class="buy" href="'+esc(p.url)+'" target="_blank" rel="noopener sponsored nofollow">Buy on '+esc(p.store)+'</a>':'')+'<button type="button" class="share" data-share="'+p.n+'">🔗 Share this product</button></article>').join('')+'</div>':'<div class="empty"><h2>Products coming soon ♡</h2></div>')+
 '</main><footer class="wrap"><h3>Disclosure</h3>'+
 '<p>As an Amazon Associate I earn from qualifying purchases.</p>'+
 '<p>Links on this page are affiliate links (Amazon, Meesho and other stores). If you buy through them, I may earn a commission. You pay the same price.</p>'+
 '<p>Prices, offers and stock are set by each store and can change at any time. Please check the details, seller and return policy on the store page before you buy. Orders, payments, delivery and returns are handled by the store, not by me.</p>'+
 '<p>These are my personal picks. Nothing here is medical, health or professional advice.</p></footer>';
 filt();
}
function filt(){const v=qv.trim().toLowerCase().replace(/^#/,'');let k=0;document.querySelectorAll('.card').forEach(c=>{const ok=!v||(/^\d+$/.test(v)?c.dataset.n===v:v.split(/\s+/).every(w=>c.dataset.s.includes(w)));c.hidden=!ok;if(ok)k++});const m=$('fm');if(m)m.innerHTML=!v?'':(k?(k+' product'+(k>1?'s':'')+' found'):'Nothing found. Try another word or number.')+' <button type="button" class="showall" id="all">Show all products</button>'}
function hit(n){const el=$('p'+n);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),2500)}
document.addEventListener('input',e=>{if(e.target.id==='num'){qv=e.target.value;filt()}});
const base=()=>location.href.split('#')[0].split('?')[0];
function copy(t,b){const done=()=>{const o=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=o,1800)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,()=>prompt('Copy this link:',t));else prompt('Copy this link:',t)}
document.addEventListener('click',e=>{const c=e.target.closest('.chip');if(c){f=c.textContent;render()}
 if(e.target.id==='all'){qv='';const i=$('num');if(i)i.value='';filt();history.replaceState(null,'',base());window.scrollTo({top:0,behavior:'smooth'})}
 const nb=e.target.closest('[data-note]');if(nb){const d=nb.parentNode.querySelector('.rnote');d.hidden=!d.hidden;nb.textContent=d.hidden?'Read note':'Hide note'}
 const sh=e.target.closest('[data-share]');if(sh){const u=base()+'#'+sh.dataset.share;if(navigator.share)navigator.share({url:u}).catch(()=>{});else copy(u,sh)}});
function fromUrl(){const h=location.hash.match(/^#(\d+)$/),q=location.search.match(/[?&]p=(\d+)/),n=h?h[1]:q?q[1]:'';if(!n)return;if(f!=='All'){f='All';render()}qv=n;const i=$('num');if(i)i.value=n;filt();setTimeout(()=>hit(+n),150)}
window.addEventListener('hashchange',fromUrl);
document.addEventListener('submit',e=>{if(e.target.id!=='find')return;e.preventDefault();qv=$('num').value;const t=qv.trim().replace(/^#/,'');
 if(/^\d+$/.test(t)){if(f!=='All'){f='All';render()}filt();const p=P.find(x=>x.n===+t);if(p)hit(p.n);else $('fm').textContent='No product #'+t+' yet. Check the video again?';return}
 filt();const first=document.querySelector('.card:not([hidden])');if(first)first.scrollIntoView({behavior:'smooth',block:'start'});$('num').blur()});
(async()=>{
 try{const t='?t='+Date.now();const[a,b]=await Promise.all([fetch('site.json'+t).then(r=>r.json()),fetch('products.json'+t).then(r=>r.json())]);S=a;P=Array.isArray(b)?b:[];try{const c=await fetch('resources.json'+t);if(c.ok){const j=await c.json();R=Array.isArray(j)?j:[]}}catch(e){}}
 catch(e){$('app').innerHTML='<p class="loading">Could not load the shop. Please refresh.</p>';return}
 render();
 fromUrl();
})();
}
