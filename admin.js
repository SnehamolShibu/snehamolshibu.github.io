{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>/^https:\/\/\S+$/i.test(u||'');
const ls={get:k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
function guessRepo(){const h=location.hostname,m=h.match(/^([\w-]+)\.github\.io$/i);if(!m)return{o:'',r:''};const seg=location.pathname.split('/').filter(Boolean)[0];return{o:m[1],r:seg&&!seg.endsWith('.html')?seg:m[1]+'.github.io'}}
let T=ls.get('shop_token'),O=ls.get('shop_owner')||guessRepo().o,R=ls.get('shop_repo')||guessRepo().r;
let S=null,P=[],RS=[],shaS='',shaP='',shaR='';
const ytId=u=>{const m=String(u).match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/);return m?m[1]:''};
// ---- GitHub API ----
async function gh(path,opt={}){
 const r=await fetch('https://api.github.com/repos/'+O+'/'+R+path,{...opt,headers:{'Authorization':'Bearer '+T,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.body?{'Content-Type':'application/json'}:{})}});
 if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}const er=new Error(m||('Error '+r.status));er.status=r.status;throw er}
 return r.status===204?null:r.json();
}
const b64ToText=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,'')),c=>c.charCodeAt(0)));
function bytesToB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
const textToB64=t=>bytesToB64(new TextEncoder().encode(t));
async function readJSON(p){const d=await gh('/contents/'+p+'?t='+Date.now());return{data:JSON.parse(b64ToText(d.content)),sha:d.sha}}
async function putFile(p,b64,msg,sha){const d=await gh('/contents/'+p,{method:'PUT',body:JSON.stringify({message:msg,content:b64,...(sha?{sha}:{})})});return d.content.sha}
async function saveProducts(next,msg){
 try{shaP=await putFile('products.json',textToB64(JSON.stringify(next,null,1)),msg,shaP)}
 catch(e){if(e.status===409||e.status===422){const f=await readJSON('products.json');shaP=f.sha;shaP=await putFile('products.json',textToB64(JSON.stringify(next,null,1)),msg,shaP)}else throw e}
 P=next;
}
async function saveSite(next){try{shaS=await putFile('site.json',textToB64(JSON.stringify(next,null,1)),'Update page details',shaS)}catch(e){if(e.status===409||e.status===422){shaS=(await readJSON('site.json')).sha;shaS=await putFile('site.json',textToB64(JSON.stringify(next,null,1)),'Update page details',shaS)}else throw e}S=next}
async function saveRes(next,msg){
 try{shaR=await putFile('resources.json',textToB64(JSON.stringify(next,null,1)),msg,shaR||undefined)}
 catch(e){if(e.status===409||e.status===422){try{shaR=(await readJSON('resources.json')).sha}catch(x){shaR=''}shaR=await putFile('resources.json',textToB64(JSON.stringify(next,null,1)),msg,shaR||undefined)}else throw e}
 RS=next;
}
// ---- files ----
function imgToB64(file,max){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85).split(',')[1])};img.onerror=()=>rej(new Error('Could not read '+file.name));img.src=URL.createObjectURL(file)})}
function fileToB64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(new Error('Could not read '+file.name));r.readAsDataURL(file)})}
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// ---- screens ----
function setup(msg){
 $('app').innerHTML='<header><h1>Shop admin</h1><p>Connect this page to your website once. After that you can add products from here.</p></header>'+
 '<form class="panel f" id="setup"><label>GitHub username<input id="so" required value="'+esc(O)+'"></label><label>Website repository name<input id="sr" required value="'+esc(R)+'"></label>'+
 '<label>Access key (GitHub token)<input id="st" required type="password" autocomplete="off" placeholder="github_pat_…"><span class="hint">Make one at github.com → Settings → Developer settings → Fine-grained tokens. Give it access to this repository only, with <b>Contents: Read and write</b>. It is saved only on this phone.</span></label>'+
 '<small class="msg '+(msg?'err':'')+'" id="sm">'+esc(msg||'')+'</small><div class="acts"><button class="btn">Connect</button></div></form>';
 $('setup').onsubmit=async e=>{e.preventDefault();O=$('so').value.trim();R=$('sr').value.trim();T=$('st').value.trim();$('sm').textContent='Checking…';
  try{const r=await gh('');if(!r.permissions||!r.permissions.push)throw new Error('This key cannot change the website. Give it "Contents: Read and write".');ls.set('shop_token',T);ls.set('shop_owner',O);ls.set('shop_repo',R);load()}
  catch(err){$('sm').className='msg err';$('sm').textContent=err.status===401?'That key is not valid. Please check it.':err.status===404?'Website not found. Check the username and repository name, and that the key has access to it.':err.message}};
}
async function load(){
 if(!T||!O||!R)return setup();
 $('app').innerHTML='<p class="loading">Loading your shop…</p>';
 try{const a=await readJSON('site.json'),b=await readJSON('products.json');S=a.data;shaS=a.sha;P=b.data;shaP=b.sha;try{const c=await readJSON('resources.json');RS=Array.isArray(c.data)?c.data:[];shaR=c.sha}catch(x){if(x.status!==404)throw x;RS=[];shaR=''}main()}
 catch(e){if(e.status===401||e.status===404){ls.del('shop_token');T='';setup('Please connect again: '+(e.status===401?'your key expired or was removed.':'website not found.'))}else $('app').innerHTML='<p class="loading err">Could not load: '+esc(e.message)+'</p>'}
}
const site=()=>location.href.replace(/admin\.html.*$/,'');
const thumb=p=>{const m=(p.media||[]).find(x=>x.type==='image');return m?'<img alt="" src="'+esc(m.src)+'">':'<img alt="">'};
function main(note){
 $('app').innerHTML='<header><img class="av" alt="" src="'+esc(S.avatar)+'?v='+Date.now()+'"><h1>Shop admin</h1><p><a href="'+esc(site())+'" target="_blank" rel="noopener">View my website ↗</a></p></header>'+
 '<p class="msg ok" id="note">'+esc(note||'')+'</p>'+
 '<div class="row" style="flex-wrap:wrap"><button class="btn" id="add">+ Add product</button><button class="btn" id="addr">+ Add link, PDF or note</button><button class="btn ghost" id="prof">Edit page &amp; DP</button></div>'+
 '<section class="panel list"><h2>Products ('+P.length+')</h2>'+(P.length?[...P].sort((a,b)=>b.n-a.n).map(p=>'<div class="item">'+thumb(p)+'<div><b>#'+p.n+' '+esc(p.name)+'</b><span class="small">'+esc(p.store)+' · '+(p.media||[]).length+' photos/videos</span></div><button class="btn ghost" data-edit="'+p.n+'">Edit</button><button class="btn ghost" data-del="'+p.n+'" aria-label="Delete">✕</button></div>').join(''):'<p class="small">No products yet.</p>')+'</section>'+
 '<section class="panel list"><h2>Resources &amp; notes ('+RS.length+')</h2>'+(RS.length?RS.map((r,i)=>'<div class="item"><span class="ric">'+({pdf:'📄',note:'📝'}[r.type]||'🔗')+'</span><div><b>'+esc(r.title)+'</b><span class="small">'+({pdf:'PDF',note:'Note',link:'Link'}[r.type]||'')+'</span></div>'+(i>0?'<button class="btn ghost" data-rup="'+i+'" aria-label="Move up">↑</button>':'')+'<button class="btn ghost" data-redit="'+i+'">Edit</button><button class="btn ghost" data-rdel="'+i+'" aria-label="Delete">✕</button></div>').join(''):'<p class="small">Nothing yet. Add Google Drive links, PDFs or notes, and they show at the top of your website.</p>')+'</section>'+
 '<p class="small">Changes go live on your website in about 1 minute. <button class="btn ghost" id="out" style="min-height:36px;margin-left:8px">Log out</button></p>';
}
document.addEventListener('click',e=>{
 const cp=e.target.closest('[data-copy]');if(cp){const t=cp.dataset.copy,o=cp.textContent,ok=()=>{cp.textContent='Copied ✓ Paste it in your video description';setTimeout(()=>cp.textContent=o,2500)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>prompt('Copy this link:',t));else prompt('Copy this link:',t);return}
 if(e.target.id==='add')openP();if(e.target.id==='addr')openR(-1);
 const re=e.target.closest('[data-redit]');if(re)openR(+re.dataset.redit);
 const rd=e.target.closest('[data-rdel]');if(rd)askDelR(+rd.dataset.rdel);
 const ru=e.target.closest('[data-rup]');if(ru){const i=+ru.dataset.rup,n=RS.slice();[n[i-1],n[i]]=[n[i],n[i-1]];saveRes(n,'Reorder resources').then(()=>main('Moved ✓')).catch(err=>main('Could not move: '+err.message))}if(e.target.id==='prof')openProf();
 if(e.target.id==='out'){ls.del('shop_token');T='';setup()}
 const ed=e.target.closest('[data-edit]');if(ed)openP(+ed.dataset.edit);
 const dl=e.target.closest('[data-del]');if(dl)askDel(+dl.dataset.del);
});
const dlg=()=>$('dlg');
function busy(on,t){$('sv')&&($('sv').disabled=on);if(t!=null)$('pm').textContent=t}
function storeOf(u){try{const h=new URL(u).hostname;if(/amazon\.|amzn\./.test(h))return'Amazon';if(/meesho|msho/.test(h))return'Meesho';if(/flipkart|fkrt/.test(h))return'Flipkart';if(/myntra/.test(h))return'Myntra'}catch(e){}return''}
function mThumb(m,i){const x=m.type==='image'?'<img alt="" src="'+esc(m.src)+'">':m.type==='video'?'<video src="'+esc(m.src)+'" muted></video>':'<img alt="" src="https://i.ytimg.com/vi/'+esc(m.src)+'/hqdefault.jpg">';return'<div>'+x+'<button type="button" data-rm="'+i+'" aria-label="Remove">×</button></div>'}
function openP(n){
 const p=P.find(x=>x.n===n)||{n:Math.max(0,...P.map(x=>x.n))+1,name:'',note:'',store:'Amazon',url:'',media:[]};
 let keep=(p.media||[]).slice();const list=['Amazon','Meesho','Flipkart','Myntra','Other'];
 dlg().innerHTML='<h2>'+(n?'Edit product':'Add product')+'</h2><form class="f" id="pf">'+
 '<label>Number shown in your video<input id="fn" type="number" min="1" required value="'+p.n+'"></label>'+
 '<label>Product name<input id="fa" required maxlength="80" value="'+esc(p.name)+'"></label>'+
 '<label>Affiliate link<input id="fu" required inputmode="url" value="'+esc(p.url)+'" placeholder="https://amzn.to/..."><span class="hint">Amazon: SiteStripe → Get Link. Meesho: copy from your affiliate app. Must start with https://</span></label>'+
 '<label>Store<select id="fs">'+list.map(s=>'<option'+((p.store===s||(!list.includes(p.store)&&s==='Other'))?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
 '<label>Short note (optional)<textarea id="fo" rows="2" maxlength="160">'+esc(p.note)+'</textarea></label>'+
 '<label>Photos or videos<input id="fmd" type="file" accept="image/*,video/*" multiple><span class="hint">Photos are resized automatically. Videos up to 25 MB each.</span></label>'+
 '<label>YouTube video or Short link (optional)<input id="fy" inputmode="url" placeholder="https://youtube.com/shorts/..."></label>'+
 '<div class="mlist" id="ml"></div>'+
 '<div class="tip">Don\'t write prices. Amazon only allows prices shown through its own tools, and prices change often.</div>'+
 '<small class="msg" id="pm"></small><div class="acts"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn" id="sv">Save</button></div></form>';
 dlg().showModal();
 const ml=()=>{$('ml').innerHTML=keep.map(mThumb).join('')};ml();
 $('ml').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){keep.splice(+b.dataset.rm,1);ml()}};
 $('fu').addEventListener('input',()=>{const s=storeOf($('fu').value.trim());if(s)$('fs').value=s});
 $('cx').onclick=()=>dlg().close();
 $('pf').onsubmit=async e=>{e.preventDefault();
  const q={n:parseInt($('fn').value,10),name:$('fa').value.trim(),store:$('fs').value,url:$('fu').value.trim(),note:$('fo').value.trim(),media:keep.slice()};
  if(!(q.n>0))return busy(false,'Enter a number like 1, 2, 3.');
  if(!okUrl(q.url))return busy(false,'The link must start with https://');
  if(P.some(x=>x.n===q.n&&x.n!==n))return busy(false,'#'+q.n+' is already used. Pick another number.');
  const yt=$('fy').value.trim();if(yt){const id=ytId(yt);if(!id)return busy(false,'That YouTube link doesn\'t look right.');q.media.push({type:'youtube',src:id})}
  busy(true,'');
  try{
   const files=[...$('fmd').files];
   for(let i=0;i<files.length;i++){const fl=files[i],vid=fl.type.startsWith('video/');busy(true,'Uploading '+(i+1)+' of '+files.length+'…');
    if(vid&&fl.size>25*1024*1024)throw new Error(fl.name+' is bigger than 25 MB');
    const ext=vid?((fl.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4'):'jpg';
    const path='images/p'+q.n+'-'+rid()+'.'+ext;
    await putFile(path,vid?await fileToB64(fl):await imgToB64(fl,1200),'Add media for #'+q.n);
    q.media.push({type:vid?'video':'image',src:path});
   }
   busy(true,'Saving…');
   await saveProducts(P.filter(x=>x.n!==n).concat([q]).sort((a,b)=>a.n-b.n),(n?'Update':'Add')+' product #'+q.n);
   dlg().close();main('Saved ✓ #'+q.n+' will show on your website in about 1 minute. Its direct link: '+site()+'#'+q.n);
  }catch(err){busy(false,'Could not save: '+err.message)}
 };
}
function askDel(n){const p=P.find(x=>x.n===n);if(!p)return;
 dlg().innerHTML='<h2>Delete #'+n+'?</h2><p>'+esc(p.name)+' will be removed from your website.</p><small class="msg" id="pm"></small><div class="acts"><button class="btn ghost" id="cx">Cancel</button><button class="btn red" id="sv">Delete</button></div>';
 dlg().showModal();$('cx').onclick=()=>dlg().close();
 $('sv').onclick=async()=>{busy(true,'Deleting…');try{await saveProducts(P.filter(x=>x.n!==n),'Delete product #'+n);dlg().close();main('Deleted #'+n+'.')}catch(err){busy(false,'Could not delete: '+err.message)}};
}
function openR(i){
 const r=RS[i]||{type:'link',title:'',text:'',url:'',file:''};
 dlg().innerHTML='<h2>'+(i>=0?'Edit':'Add')+' link, PDF or note</h2><form class="f" id="rf">'+
 '<label>What are you adding?<select id="rt"><option value="link">Google Drive or any link</option><option value="pdf">PDF file from my phone</option><option value="note">A note (text)</option></select></label>'+
 '<label>Title<input id="rn" required maxlength="80" value="'+esc(r.title)+'" placeholder="e.g. My editing presets"></label>'+
 '<label data-for="link">Link<input id="ru" inputmode="url" value="'+esc(r.url)+'" placeholder="https://drive.google.com/..."><span class="hint">In Google Drive: tap ⋮ → Share → General access → <b>Anyone with the link</b> → Copy link. Otherwise people can\'t open it.</span></label>'+
 '<label data-for="pdf">PDF file<input id="rp" type="file" accept="application/pdf,.pdf"><span class="hint">'+(r.file?'Leave empty to keep the current PDF. ':'')+'Up to 25 MB. Anyone can open it from your website.</span></label>'+
 '<label><span id="rtl">Short description (optional)</span><textarea id="rx" rows="3" maxlength="5000">'+esc(r.text)+'</textarea><span class="hint" data-for="note">Write your note here. Links starting with https:// become clickable.</span></label>'+
 '<small class="msg" id="pm"></small><div class="acts"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn" id="sv">Save</button></div></form>';
 dlg().showModal();$('rt').value=r.type;
 const sync=()=>{const t=$('rt').value;dlg().querySelectorAll('[data-for]').forEach(x=>x.hidden=x.dataset.for!==t);$('rtl').textContent=t==='note'?'Your note':'Short description (optional)';$('rx').rows=t==='note'?8:3};sync();$('rt').onchange=sync;
 $('cx').onclick=()=>dlg().close();
 $('rf').onsubmit=async e=>{e.preventDefault();
  const q={type:$('rt').value,title:$('rn').value.trim(),text:$('rx').value.trim()};
  if(q.type==='link'){q.url=$('ru').value.trim();if(!okUrl(q.url))return busy(false,'The link must start with https://')}
  if(q.type==='note'&&!q.text)return busy(false,'Write your note first.');
  busy(true,'');
  try{
   if(q.type==='pdf'){const fl=$('rp').files[0];
    if(fl){if(fl.size>25*1024*1024)throw new Error('That PDF is bigger than 25 MB');
     const nm=(fl.name.replace(/\.pdf$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'file')+'-'+rid()+'.pdf';
     busy(true,'Uploading PDF…');await putFile('files/'+nm,await fileToB64(fl),'Add PDF '+nm);q.file='files/'+nm}
    else if(r.type==='pdf'&&r.file)q.file=r.file;
    else return busy(false,'Choose a PDF file.')}
   busy(true,'Saving…');const n=RS.slice();if(i>=0)n[i]=q;else n.unshift(q);
   await saveRes(n,(i>=0?'Update':'Add')+' resource: '+q.title);dlg().close();main('Saved ✓ It will show on your website in about 1 minute.');
  }catch(err){busy(false,'Could not save: '+err.message)}};
}
function askDelR(i){const r=RS[i];if(!r)return;
 dlg().innerHTML='<h2>Delete this?</h2><p>'+esc(r.title)+' will be removed from your website.</p><small class="msg" id="pm"></small><div class="acts"><button class="btn ghost" id="cx">Cancel</button><button class="btn red" id="sv">Delete</button></div>';
 dlg().showModal();$('cx').onclick=()=>dlg().close();
 $('sv').onclick=async()=>{busy(true,'Deleting…');try{await saveRes(RS.filter((_,k)=>k!==i),'Delete resource: '+r.title);dlg().close();main('Deleted.')}catch(err){busy(false,'Could not delete: '+err.message)}};
}
function openProf(){
 dlg().innerHTML='<h2>Edit page &amp; DP</h2><form class="f" id="sf"><label>Page title<input id="sn" required maxlength="60" value="'+esc(S.title)+'"></label>'+
 '<label>Short intro<textarea id="sb" rows="3" maxlength="200">'+esc(S.intro)+'</textarea></label>'+
 '<label>Profile photo (DP)<input id="sp" type="file" accept="image/*"><span class="hint">Leave empty to keep your current photo. A square photo looks best.</span></label>'+
 '<small class="msg" id="pm"></small><div class="acts"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn" id="sv">Save</button></div></form>';
 dlg().showModal();$('cx').onclick=()=>dlg().close();
 $('sf').onsubmit=async e=>{e.preventDefault();busy(true,'Saving…');
  try{const next={...S,title:$('sn').value.trim(),intro:$('sb').value.trim()};const fl=$('sp').files[0];
   if(fl){busy(true,'Uploading photo…');const path='images/dp-'+rid()+'.jpg';await putFile(path,await squareB64(fl),'New profile photo');next.avatar=path}
   await saveSite(next);dlg().close();main('Saved ✓ Your page will update in about 1 minute.');
  }catch(err){busy(false,'Could not save: '+err.message)}};
}
function squareB64(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const s=500,c=document.createElement('canvas');c.width=c.height=s;const m=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,s,s);res(c.toDataURL('image/jpeg',.88).split(',')[1])};img.onerror=()=>rej(new Error('Could not read that photo'));img.src=URL.createObjectURL(file)})}
load();
}
