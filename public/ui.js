/* Lớp giao diện: biểu tượng, tìm nhanh (Ctrl K), khối Hôm nay, hiệu ứng, thanh dưới cho điện thoại */
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO=Object.fromEntries(Object.entries({
 home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',notice:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',map:'<rect x="3.5" y="3.5" width="10" height="7.5" rx="1.8"/><rect x="16.5" y="3.5" width="4" height="7.5" rx="1.6"/><rect x="3.5" y="14" width="5" height="6.5" rx="1.6"/><rect x="11.5" y="14" width="9" height="6.5" rx="1.8"/>',
 news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4"/>',macro:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.6 3 14.4 0 17M12 3.5c-3 2.6-3 14.4 0 17"/>',chain:'<circle cx="5" cy="12" r="2.3"/><circle cx="18.5" cy="5.5" r="2.3"/><circle cx="18.5" cy="18.5" r="2.3"/><path d="m7.2 10.9 9.1-4.3M7.2 13.1l9.1 4.3"/>',
 power:'<path d="M4 20h16M5.5 17V10M10 17V10M14 17V10M18.5 17V10M3.5 9 12 4l8.5 5z"/>',agent:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.5M9.3 13v1.2M14.7 13v1.2M2.8 12.5v3M21.2 12.5v3"/>',report:'<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8.5h5M9 16.5v-3M12.2 16.5v-5M15.5 16.5v-2"/>',
 det:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8.3 11.8l1.7-2 1.4 1.3 1.8-2.3"/>',frag:'<path d="M12 3.5 19.5 6v6c0 4.5-3.2 7.3-7.5 8.5C7.700 19.300 4.500 16.500 4.500 12V6z"/><path d="m12.500 7.500-2 4h3l-2 4"/>',swan:'<path d="M12 4 21 19.500H3z"/><path d="M12 10v4.200M12 16.900v.1"/>',
 port:'<path d="M12 3.500a8.500 8.500 0 1 0 8.500 8.500H12z"/><path d="M15.500 3.800a8.500 8.500 0 0 1 4.700 4.700h-4.700z"/>',zalo:'<path d="M4 5h16v11.500h-8.500L7 20.500v-4H4z"/><path d="M8.500 9.300h7M8.500 12.300h4.500"/>',
 find:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',phone:'<rect x="6.500" y="2.800" width="11" height="18.400" rx="2.800"/><path d="M10.500 18.300h3"/>',lib:'<path d="M4.500 7h15M4.500 12h15M4.500 17h15"/>',coinx:'<path d="m4 16 5-6 4 3.500L20 6"/><path d="M15.500 6H20v4.500"/>'}).map(([k,v])=>[k,svg(v)]));
/* Nền và công tắc hiệu ứng */
{const d=document.createElement('div');d.className='aur';d.innerHTML='<i></i><i></i><i></i>';document.body.prepend(d)}
const FX=()=>document.documentElement.dataset.fx!=='off'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
try{if(localStorage.fs_fx==='0')document.documentElement.dataset.fx='off'}catch{}
{const q=document.createElement('button');q.className='qs';q.id='qs';q.title='Tìm nhanh (Ctrl K)';q.innerHTML=ICO.find+'<span class="lb">Tìm nhanh</span><kbd>Ctrl K</kbd>';$('#nav').after(q);q.onclick=()=>openPal();}
function fxBtn(){const f=document.createElement('button');f.className='fxb';f.setAttribute('role','switch');f.innerHTML='Hiệu ứng chuyển động<i></i>';const s=()=>f.setAttribute('aria-checked',String(document.documentElement.dataset.fx!=='off'));s();
 f.onclick=()=>{const off=document.documentElement.dataset.fx!=='off';document.documentElement.dataset.fx=off?'off':'on';try{localStorage.fs_fx=off?'0':'1'}catch{}s()};return f}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const p=e.target.closest&&e.target.closest('.panel,.pn');if(!p)return;const r=p.getBoundingClientRect();p.style.setProperty('--mx',e.clientX-r.left+'px');p.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
/* Đổi mục: chạy hiệu ứng một lần, không chạy khi trang tự làm mới số liệu */
{const b=document.createElement('nav'),h=NAV.map(k=>{const t=TABS.find(x=>x[0]===k);return `<button data-t="${k}" class="t-${k}"><span class="ic">${ICO[k]}</span><span class="lb">${t[1]}</span></button>`}).join('');b.id='bnav';b.setAttribute('aria-label','Menu chính');b.innerHTML=h;$('#nav').innerHTML=h;document.body.appendChild(b);b.onclick=$('#nav').onclick=e=>{const x=e.target.closest('button');if(x)go(x.dataset.t)}}
$('#crumb').onclick=e=>{const x=e.target.closest('button');if(x)go(x.dataset.t)};
let enterT;function enter(){V.classList.remove('enter');void V.offsetWidth;V.classList.add('enter');clearTimeout(enterT);enterT=setTimeout(()=>V.classList.remove('enter'),900);markNav()}
function markNav(){document.querySelectorAll('#nav button,#bnav button').forEach(b=>{const on=b.dataset.t===navOf(tab);b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 const c=$('#crumb');c.hidden=NAV.includes(tab);if(!c.hidden)c.innerHTML=`<button data-t="home">‹ Về Hôm nay</button><button data-t="lib">Tra cứu</button><span>${TABS.find(t=>t[0]===tab)[1]}</span>`}
{const g0=go;go=t=>{const ch=t!==tab;if(ch)V.innerHTML='<div class="panel empty">Đang tải…</div>';g0(t);if(ch)enter()}}
/* Tìm nhanh */
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let pal,PI=[],PS=0;
function palItems(q){const f=fold(q.trim()),hit=(...x)=>x.some(s=>fold(s||'').includes(f)),o=[],add=(h,l)=>l.length&&o.push([h,l]);
  add('Màn hình',TABS.filter(t=>!(window.FSCLOUD&&t[0]==='zalo')&&(!f||hit(t[1],t[2],t[3]))).map(t=>({n:t[1],s:t[3],ic:ICO[t[0]],c:'t-'+t[0],go:()=>go(t[0])})));if(!f)return o;
  const as=A.filter(a=>hit(a.name,a.id)||terms(a).some(x=>fold(x).startsWith(f))).slice(0,7);add('Mã và giá',as.map(a=>({n:`${a.name} · ${a.id}`,s:SUM[a.id]&&SUM[a.id].ok?`${fmt(SUM[a.id].price,a)} ${pct(SUM[a.id].chg)}`:'',ic:ICO.coinx,c:'t-home',go:()=>openAsset(a.id)})));
  if(/^[a-z][a-z0-9]{2}$/i.test(q.trim())&&(!as.length||as.some(a=>a.g==='vn'&&a.id===q.trim().toUpperCase())))add('Doanh nghiệp',[{n:'Mổ xẻ báo cáo tài chính '+q.trim().toUpperCase(),s:'Stock Detective',ic:ICO.det,c:'t-det',go:()=>{DS=q.trim().toUpperCase();DR=null;go('det')}}]);
  add('Chỉ số vĩ mô',(GS&&GS.items||[]).filter(i=>hit(i.n,i.learn&&i.learn[0])).slice(0,6).map(i=>({n:i.n,s:i.value==null?'':nf(i.value*i.k)+' '+i.u,ic:ICO.macro,c:'t-macro',go:()=>gDetail(i.id)})));
  add('Sổ tay xử lý',(NTC&&NTC.book||[]).filter(b=>hit(b.n)).slice(0,6).map(b=>({n:b.n,s:'Việc nên làm',ic:ICO.notice,c:'t-notice',go:()=>{go('notice');const d=[...document.querySelectorAll('.nbk details')].find(x=>x.firstElementChild.textContent===b.n);if(d){d.open=true;d.scrollIntoView({block:'center'})}}})));
  return o}
function palDraw(){const g=palItems(pal.querySelector('input').value);PI=g.flatMap(x=>x[1]);PS=Math.min(PS,Math.max(0,PI.length-1));let i=0;
  pal.querySelector('.pls').innerHTML=PI.length?g.map(([h,l])=>`<h5>${h}</h5>`+l.map(x=>`<button class="pit ${x.c}" role="option" id="pi${i}" data-i="${i}" aria-selected="${i++===PS}" tabindex="-1"><span class="ic">${x.ic}</span><span>${esc(x.n)}</span><small>${esc(x.s||'').replace(/&lt;[^]*?&gt;/g,'')}</small></button>`).join('')).join(''):'<p class="mut" style="padding:14px">Không tìm thấy. Thử tên khác, ví dụ "vàng", "FPT", "tỷ giá".</p>';palSel(PS)}
function palSel(n){PS=n;pal.querySelectorAll('.pit').forEach((b,i)=>b.setAttribute('aria-selected',i===n));const e=pal.querySelector('#pi'+n);if(e)e.scrollIntoView({block:'nearest'});pal.querySelector('input').setAttribute('aria-activedescendant',e?'pi'+n:'')}
const palRun=i=>{const x=PI[i];pal.close();if(x)x.go()};
function openPal(){if(!pal){pal=document.createElement('dialog');pal.id='pal';pal.setAttribute('aria-label','Tìm nhanh');pal.innerHTML='<div class="pbox"><input type="text" role="combobox" aria-expanded="true" aria-controls="pls" autocomplete="off" placeholder="Tìm màn hình, mã, chỉ số, tình huống…"><div class="pls" id="pls" role="listbox"></div><div class="pft"><span><kbd>↑</kbd> <kbd>↓</kbd> chọn</span><span><kbd>Enter</kbd> mở</span><span><kbd>Esc</kbd> đóng</span></div></div>';document.body.appendChild(pal);
   pal.querySelector('input').oninput=()=>{PS=0;palDraw()};pal.onclick=e=>{const b=e.target.closest('.pit');if(b)palRun(+b.dataset.i);else if(!e.target.closest('.pbox'))pal.close()};
   pal.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(PI.length)palSel((PS+(e.key==='ArrowDown'?1:-1)+PI.length)%PI.length)}else if(e.key==='Enter'){e.preventDefault();palRun(PS)}}}
  if(pal.open)return;PS=0;pal.querySelector('input').value='';pal.showModal();palDraw();if(innerWidth>900)pal.querySelector('input').focus();else pal.querySelector('.pls').focus()}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal&&pal.open?pal.close():openPal()}});
let fitT;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>Object.values(MINI).forEach(m=>{try{m.ch.timeScale().fitContent()}catch{}}),150)});
