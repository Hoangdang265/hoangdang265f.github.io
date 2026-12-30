/* Trang GitHub: mở khóa dữ liệu ngay trên máy, rồi chạy đúng app cũ với số liệu trong gói thay cho máy chủ.
   Mật khẩu không gửi đi đâu và không được lưu. "Nhớ trên thiết bị" chỉ lưu khóa đã đánh dấu không cho đọc ra. Danh mục nằm trong bộ nhớ trình duyệt này. */
(()=>{'use strict';
const $=s=>document.querySelector(s),ROUNDS=600000,msg=t=>{$('#lgm').textContent=t};let KEY=null,B=null,ETAG='';
/* ---------- Khóa ---------- */
const idb=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('fs-key',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('k',mode),q=f(t.objectStore('k'));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
const saved={get:()=>idb('readonly',s=>s.get('key')).catch(()=>null),set:v=>idb('readwrite',s=>s.put(v,'key')),del:()=>idb('readwrite',s=>s.delete('key')).catch(()=>{})};
async function derive(user,pass,salt){const raw=new TextEncoder().encode(user.normalize('NFC').trim().toLowerCase()+'\n'+pass.normalize('NFC')),k=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ROUNDS,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt'])}
async function grab(){const r=await fetch0('data.enc',{cache:'no-cache'});if(!r.ok)throw new Error('net');ETAG=r.headers.get('etag')||'';const b=new Uint8Array(await r.arrayBuffer());if(b.length<49||String.fromCharCode(...b.subarray(0,4))!=='FSK1')throw new Error('bad');return b}
async function unseal(b,key){const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(20,32)},key,b.subarray(32));return JSON.parse(await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
/* ---------- Thay máy chủ ---------- */
const fetch0=window.fetch.bind(window),J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const LATER='Bản trên điện thoại cập nhật theo lịch, chưa làm được việc này. Hãy dùng app trên máy tính.';
/* Mã Việt Nam lưu một chuỗi ngày dài, cắt theo khoảng được hỏi */
function chartOf(url){const u=new URL(url);if(u.hostname!=='dchart-api.vndirect.com.vn')return B.px[url]||null;if(!u.pathname.endsWith('/history'))return null;const q=u.searchParams,d=B.px[`vd:${q.get('symbol')}:${q.get('resolution')}`];if(!d)return null;
  const i=q.get('resolution')==='5'?0:d.t.findIndex(t=>t>=+q.get('from'));return i<0?null:{s:'ok',...Object.fromEntries(['t','o','h','l','c'].map(k=>[k,d[k].slice(i)]))}}
async function proxy(url){if(url.startsWith('https://data-api.binance.vision/'))try{const r=await fetch0(url,{signal:AbortSignal.timeout(6000)});if(r.ok)return r}catch{}
  if(B.text[url]!=null)return new Response(B.text[url]);const c=chartOf(url);return c?J(c):J({err:'Mã này chưa có trong gói dữ liệu'},404)}
let calc=null;
function fragility(j){calc||=window.FSCALC({'./store':{series:id=>B.hist['s:'+id]||[]},'./fetcher':{vnPrice:async s=>B.hist['vd:'+s]||[],yahoo:async s=>B.hist['yh:'+s]||[],vnd:async p=>{const v=B.vol[(p.match(/code:(\w+)/)||[])[1]];return v?[{nmVolume:v}]:[]},pool:async(l,n,f)=>{for(const x of l)await f(x)}}});return calc.analyze(j)}
const MARK='fs_marks',marks=()=>({read:[],done:{},plan:{},...ls(MARK,{})});
function gil(act,j){const m=marks(),g=B.gil;switch(act){
  case'notices':{const l=g.notices.list.map(n=>({...n,read:n.read||m.read.includes(n.key+n.level)?1:0,done:m.done[n.key]||n.done}));return{...g.notices,list:l,unread:l.filter(n=>!n.read&&n.status==='open').length}}
  case'notice-read':g.notices.list.forEach(n=>{if(j.key==='*'||n.key===j.key)m.read.push(n.key+n.level)});m.read=[...new Set(m.read)].slice(-80);put(MARK,m);return{ok:true};
  case'notice-done':{const o=(g.notices.list.find(n=>n.key===j.key)||{}).done||[],s=new Set(m.done[j.key]||o);j.on?s.add(j.id):s.delete(j.id);m.done[j.key]=[...s];put(MARK,m);return{ok:true}}
  case'plan':{const f=l=>l.map(x=>({...x,done:m.plan[x.id]!=null?!!m.plan[x.id]:x.done}));return{...g.plan,now:f(g.plan.now),prep:f(g.plan.prep)}}
  case'plan-done':m.plan[j.id]=j.on?1:0;m.plan=Object.fromEntries(Object.entries(m.plan).slice(-60));put(MARK,m);return{ok:true};
  case'plan-run':return{ok:false,msg:`Bản này tự viết lại theo lịch. Số liệu gom ${clock(B.at)}.`};
  case'chain':return B.chain[j.id+(+j.dir<0?-1:1)]||{ok:false,err:'Chưa có dữ liệu.'};
  case'detect':return B.det[String(j.symbol).toUpperCase()]||{ok:false,err:'Bản trên điện thoại chỉ có hồ sơ của các cổ phiếu trong danh sách theo dõi.'};
  case'backtest':case'advice':return j.run?{...g[act],ok:false,err:LATER}:g[act];
  case'snapshot':return g.snapshot;case'refresh':update();return{ok:true};case'fragility':return fragility(j);
  case'ai-gil':case'ai-detect':return{ok:false,err:'cloud'};default:return{ok:false,err:LATER}}}
function sync(j){const s=ls('fs_store',null);if(!j.data)return{ok:true,state:s};if(s&&s.at!==j.base)return{ok:false,conflict:true,state:s};const n={at:Date.now(),data:j.data};put('fs_store',n);return{ok:true,at:n.at}}
async function local(p,o){const j=o&&o.body?JSON.parse(o.body):{};if(p==='/health')return new Response('ok');if(p==='/api/agent')return J(B.agent);if(p.startsWith('/api/gil/'))return J(await gil(p.slice(9),j));if(p==='/api/sync')return J(sync(j));
  if(p==='/api/assist'||p==='/api/claude')return J({ok:false,err:'cloud'});if(p==='/api/agent/analyze')return J({ok:false,msg:LATER});return J({ok:p==='/api/profile',err:LATER})}
function install(){window.fetch=(u,o)=>{const s=typeof u==='string'?u:u.url;if(s.startsWith('/proxy?url='))return proxy(decodeURIComponent(s.slice(11)));if(s==='/health'||s.startsWith('/api/'))return local(s,o).catch(e=>J({ok:false,err:String(e.message||e)},500));return fetch0(u,o)}}
/* ---------- Chạy app ---------- */
const clock=t=>new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});
function stale(){const h=(Date.now()-B.at)/36e5,v=$('#view');let e=$('#lgold');if(h<9){if(e)e.remove();return}if(!v||!v.parentNode)return;if(!e){e=document.createElement('div');e.id='lgold';e.className='lgold';v.parentNode.insertBefore(e,v)}e.textContent=`Số liệu đã cũ ${h<48?Math.round(h)+' giờ':Math.round(h/24)+' ngày'} (gom lúc ${clock(B.at)}). Lịch cập nhật trên GitHub có thể đang dừng.`}
const tell=()=>{window.FSCLOUD={at:B.at,text:'Số liệu lúc '+clock(B.at),logout:async()=>{await saved.del();location.reload()}}};
/* Mã mới trong gói thì thêm vào danh sách trên máy này; mã người dùng đã bỏ thì không thêm lại */
function lists(){const have=ls('fs_custom',[]),wl=ls('fs_wl',null),seen=ls('fs_seen',[]);
  put('fs_wl',wl?[...wl,...B.wl.filter(x=>!wl.includes(x)&&!seen.includes(x))]:B.wl);put('fs_custom',[...have,...B.custom.filter(c=>!have.some(x=>x.id===c.id))]);put('fs_seen',[...new Set([...seen,...B.wl])])}
async function start(){tell();lists()
  install();const t=$('#app'),js=t.dataset.js.split(' ');document.body.className='';$('#lgw').replaceWith(t.content.cloneNode(true));
  for(const s of js)await new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(new Error(s));document.body.appendChild(e)});stale()}
let last=Date.now();
async function update(){last=Date.now();try{const r=await fetch0('data.enc',{method:'HEAD',cache:'no-cache'});if(ETAG&&r.headers.get('etag')===ETAG)return stale();B=await unseal(await grab(),KEY);tell();dispatchEvent(new Event('fs-data'))}catch(e){if(e.name==='OperationError'){await saved.del();location.reload()}}stale()}
setInterval(()=>{if(KEY&&B&&!document.hidden&&Date.now()-last>6e5)update()},60000);document.addEventListener('visibilitychange',()=>{if(KEY&&B&&!document.hidden&&Date.now()-last>12e4)update()});
$('#lgf').onsubmit=async e=>{e.preventDefault();const b=$('#lgo');b.disabled=true;msg('Đang mở khóa…');await new Promise(r=>setTimeout(r,30));
  try{const d=await grab(),k=await derive($('#lgu').value,$('#lgp').value,d.subarray(4,20));B=await unseal(d,k);KEY=k;$('#lgp').value='';if($('#lgr').checked)await saved.set(k).catch(()=>{});await start()}
  catch(x){KEY=B=null;msg(x.name==='OperationError'?'Sai tài khoản hoặc mật khẩu.':x.message==='net'||x instanceof TypeError?'Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.':'Không mở được trang. Hãy tải lại.');b.disabled=false}};
(async()=>{if(!window.crypto||!crypto.subtle||!window.DecompressionStream){msg('Trình duyệt này quá cũ hoặc trang không chạy qua HTTPS.');$('#lgo').disabled=true;return}
  const k=await saved.get();if(!k)return;msg('Đang mở…');$('#lgo').disabled=true;try{B=await unseal(await grab(),k);KEY=k;await start()}catch(e){B=null;$('#lgo').disabled=false;if(e.name==='OperationError'){await saved.del();msg('Mật khẩu đã đổi, hãy đăng nhập lại.')}else msg('Không tải được dữ liệu. Kiểm tra mạng rồi tải lại trang.')}})();
})();
