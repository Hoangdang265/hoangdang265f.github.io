/* ============ Danh mục tài sản ============ */
const A = [
 // Coin (Binance)
 {id:'BTC',name:'Bitcoin',g:'coin',s:'bn',sym:'BTCUSDT',cur:'$'},{id:'ETH',name:'Ethereum',g:'coin',s:'bn',sym:'ETHUSDT',cur:'$'},
 {id:'BNB',name:'BNB',g:'coin',s:'bn',sym:'BNBUSDT',cur:'$'},{id:'SOL',name:'Solana',g:'coin',s:'bn',sym:'SOLUSDT',cur:'$'},
 {id:'XRP',name:'XRP',g:'coin',s:'bn',sym:'XRPUSDT',cur:'$'},
 // Mỹ
 {id:'SPX',name:'S&P 500',g:'us',s:'yh',sym:'^GSPC'},{id:'NDX',name:'Nasdaq Comp.',g:'us',s:'yh',sym:'^IXIC'},{id:'DJI',name:'Dow Jones',g:'us',s:'yh',sym:'^DJI'},
 {id:'VOO',name:'ETF VOO',g:'us',s:'yh',sym:'VOO',cur:'$'},{id:'AAPL',name:'Apple',g:'us',s:'yh',sym:'AAPL',cur:'$'},{id:'MSFT',name:'Microsoft',g:'us',s:'yh',sym:'MSFT',cur:'$'},{id:'NVDA',name:'Nvidia',g:'us',s:'yh',sym:'NVDA',cur:'$'},
 // Việt Nam
 {id:'VNI',name:'VN-Index',g:'vn',s:'vd',sym:'VNINDEX'},{id:'VCB',name:'Vietcombank',g:'vn',s:'vd',sym:'VCB',cur:'₫'},
 {id:'FPT',name:'FPT',g:'vn',s:'vd',sym:'FPT',cur:'₫'},{id:'VNM',name:'Vinamilk',g:'vn',s:'vd',sym:'VNM',cur:'₫'},{id:'HPG',name:'Hòa Phát',g:'vn',s:'vd',sym:'HPG',cur:'₫'},
 // Châu Á (phụ)
 {id:'KOSPI',name:'KOSPI (Hàn)',g:'asia',s:'yh',sym:'^KS11'},{id:'N225',name:'Nikkei 225 (Nhật)',g:'asia',s:'yh',sym:'^N225'},
 {id:'SEC',name:'Samsung',g:'asia',s:'yh',sym:'005930.KS',cur:'₩'},{id:'TYO',name:'Toyota',g:'asia',s:'yh',sym:'7203.T',cur:'¥'},
 // Ngoại tệ & hàng hóa
 {id:'USDVND',name:'USD/VND',g:'fx',s:'yh',sym:'USDVND=X',fx:1},{id:'EURUSD',name:'EUR/USD',g:'fx',s:'yh',sym:'EURUSD=X',fx:1},
 {id:'USDJPY',name:'USD/JPY',g:'fx',s:'yh',sym:'USDJPY=X',fx:1},{id:'DXY',name:'Chỉ số USD (DXY)',g:'fx',s:'yh',sym:'DX-Y.NYB',fx:1},
 {id:'GOLD',name:'Vàng (USD/oz)',g:'fx',s:'yh',sym:'GC=F',cur:'$'},
];
const GROUPS={custom:'Mã tự thêm',coin:'Tiền mã hóa',us:'Chứng khoán Mỹ',vn:'Chứng khoán Việt Nam',asia:'Hàn Quốc · Nhật Bản (phụ)',fx:'Ngoại tệ & Vàng'};
const NAV=['home','read','port','lib'],navOf=t=>NAV.includes(t)?t:'lib'; // menu chỉ có 4 mục, các màn còn lại mở từ Tra cứu
const TABS=[['home','Hôm nay','Chính','Mọi điều cần biết trong một trang'],['read','Đọc','Chính','Câu chuyện và bài học tài chính mỗi ngày'],['port','Danh mục','Chính','Nhập tài sản, lãi lỗ, xu hướng từng mã, hỏi Claude'],['lib','Tra cứu','Chính','Toàn bộ phần chi tiết'],['map','Bản đồ nhiệt','Thị trường','Mã nào đang tăng, giảm mạnh nhất?'],['report','Báo cáo thị trường','Thị trường','Xu hướng 5 năm của từng mã ra sao?'],['agent','AI Agent','Thị trường','Giá có thể dao động trong khoảng nào? App từng đúng bao nhiêu?'],['news','Tin tức','Thị trường','Tin nào liên quan tới mã tôi theo dõi?'],['macro','Trung tâm vĩ mô','Vì sao thị trường động','Lãi suất, tỷ giá, lạm phát đang ở mức nào?'],['chain','Hệ quả bậc 2 và 3','Vì sao thị trường động','Giá dầu, Fed, tỷ giá đổi thì kéo theo điều gì?'],['power','Động thái các thế lực','Vì sao thị trường động','Ngân hàng trung ương, quỹ lớn đang làm gì?'],['notice','Trung tâm thông báo','Rủi ro và doanh nghiệp','Có biến động lớn thì nên xử lý thế nào?'],['frag','Black Swan Monitor','Rủi ro và doanh nghiệp','Gặp cú sốc thì danh mục của tôi gãy ở đâu?'],['det','Stock Detective','Rủi ro và doanh nghiệp','Báo cáo tài chính của công ty có gì đáng ngờ?'],['swan','Thiên nga đen & Thao túng','Rủi ro và doanh nghiệp','Những vụ đổ vỡ, thao túng cũ dạy điều gì?'],['zalo','Thông báo Zalo','Cài đặt','Nhận cảnh báo qua Zalo']];
const RANGES={'1D':'1 ngày','1M':'1 tháng','1Y':'1 năm','5Y':'5 năm'};
const BN='https://data-api.binance.vision/api/v3/klines', YH='https://query1.finance.yahoo.com/v8/finance/chart/';

/* ============ Lớp dữ liệu ============ */
let hasProxy=false; const cache=new Map();
async function probe(){ if(!location.protocol.startsWith('http'))return; try{hasProxy=(await fetch('/health')).ok}catch{} }
async function raw(url,type='json'){
  const tries=[];
  if(hasProxy)tries.push('/proxy?url='+encodeURIComponent(url));
  else tries.push(url,'https://corsproxy.io/?url='+encodeURIComponent(url));
  let last;
  for(const t of tries){ try{const r=await fetch(t); if(r.ok) return type==='json'?await r.json():await r.text(); last=r.status}catch(e){last=e.message} }
  throw new Error('Không tải được: '+url+' ('+last+')');
}
async function cached(key,ttl,fn){const h=cache.get(key);if(h&&Date.now()-h.t<ttl)return h.v;const v=await fn();cache.set(key,{t:Date.now(),v});return v}
const CFG={ '1D':{bn:['5m',288],yh:['1d','5m']}, '1M':{bn:['1h',720],yh:['1mo','1d']}, '1Y':{bn:['1d',365],yh:['1y','1d']}, '5Y':{bn:['1w',260],yh:['5y','1wk']} };
async function candles(a,r){
  return cached(a.id+r,r==='1D'?15000:60000,async()=>{
    if(a.s==='bn'){const [iv,n]=CFG[r].bn;const d=await raw(`${BN}?symbol=${a.sym}&interval=${iv}&limit=${n}`);
      return d.map(k=>({time:Math.floor(k[0]/1000),open:+k[1],high:+k[2],low:+k[3],close:+k[4]}))}
    if(a.s==='vd'){const now=Math.floor(Date.now()/1000),days={'1D':4,'1M':35,'1Y':370,'5Y':1830}[r],res=r==='1D'?'5':'D',m=a.sym==='VNINDEX'?1:1000;
      const j=await raw(`https://dchart-api.vndirect.com.vn/dchart/history?symbol=${a.sym}&resolution=${res}&from=${now-days*86400}&to=${now}`);
      if(j.s!=='ok'||!j.t?.length)throw new Error('no data');let o=j.t.map((t,i)=>({time:t,open:j.o[i]*m,high:j.h[i]*m,low:j.l[i]*m,close:j.c[i]*m}));
      if(r==='1D'){const day=new Date(o[o.length-1].time*1000).toDateString();o=o.filter(x=>new Date(x.time*1000).toDateString()===day)}
      if(r==='5Y')o=weekly(o);return o}
    const [rg,iv]=CFG[r].yh;const d=await raw(`${YH}${encodeURIComponent(a.sym)}?range=${rg}&interval=${iv}`);
    const c=d.chart.result[0],q=c.indicators.quote[0],o=[];
    c.timestamp.forEach((t,i)=>{if(q.close[i]!=null)o.push({time:t,open:q.open[i]??q.close[i],high:q.high[i]??q.close[i],low:q.low[i]??q.close[i],close:q.close[i]})});
    return o;
  });
}
function weekly(c){const m=new Map();c.forEach(x=>{const d=new Date(x.time*1000),k=Math.floor((x.time/86400+3)/7);const w=m.get(k);if(!w)m.set(k,{...x});else{w.high=Math.max(w.high,x.high);w.low=Math.min(w.low,x.low);w.close=x.close}});return [...m.values()]}
function dedupe(c){const m=new Map();c.forEach(x=>m.set(x.time,x));return [...m.values()].sort((a,b)=>a.time-b.time)}
/* tóm tắt: giá & % thay đổi trong ngày (dùng nến ngày) */
const SUM={};
async function summary(a){
  try{const c=await candles(a,'1M'); const l=c[c.length-1],p=c[c.length-2]||l;
    SUM[a.id]={price:l.close,chg:l.close/p.close-1,spark:c.slice(-30).map(x=>x.close),ok:1}}
  catch(e){SUM[a.id]={ok:0,err:e.message}}
}
async function refreshAll(){
  setStatus('Đang cập nhật…');
  await Promise.all(A.map(summary));
  const f=A.filter(a=>!(SUM[a.id]||{}).ok).length;
  if(window.FSCLOUD)return setStatus(FSCLOUD.text+(f?` · ${f} mã lỗi`:''));
  setStatus('Cập nhật '+new Date().toLocaleTimeString('vi-VN')+(f?` · ${f} mã lỗi`:'')+(hasProxy?' · proxy cục bộ':' · truy cập trực tiếp'));
}

/* ============ Tiện ích hiển thị ============ */
const $=s=>document.querySelector(s);
function setStatus(t){$('#status').textContent=t}
function fmt(v,a){ if(v==null)return '–'; const d=v>=1000?(a?.cur==='₫'||a?.id==='USDVND'?0:2):v>=1?2:v>=0.01?4:6;
  return (a?.cur&&a.cur!=='₫'?a.cur:'')+v.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:v<1000?Math.min(d,2):0})+(a?.cur==='₫'?' ₫':'') }
const pct=v=>(v>=0?'▲ +':'▼ ')+(v*100).toFixed(2)+'%';
const cls=v=>v>=0?'up':'dn';
function spark(d,up){ if(!d||d.length<2)return ''; const w=180,h=34,mn=Math.min(...d),mx=Math.max(...d),r=mx-mn||1;
  const pts=d.map((v,i)=>`${(i/(d.length-1)*w).toFixed(1)},${(h-2-(v-mn)/r*(h-4)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none"><polyline fill="none" stroke="var(--${up?'up':'dn'})" stroke-width="1.6" points="${pts}"/></svg>`}
function card(a){const s=SUM[a.id]||{};
  if(!s.ok)return `<div class="card" data-id="${a.id}"><div class="n"><span>${a.name}</span><span>${a.id}</span></div><div class="p mut">–</div><div class="err">${s.err?'Chưa có dữ liệu':'Đang tải…'}</div></div>`;
  return `<div class="card" data-id="${a.id}"><div class="n"><span>${a.name}</span><span>${a.id}</span></div><div class="p">${fmt(s.price,a)}</div><div class="chg ${cls(s.chg)}">${pct(s.chg)}</div>${spark(s.spark,s.chg>=0)}</div>`}
function cards(list){return `<div class="grid cards">${list.map(card).join('')}</div>`}
const DISC=`<div class="disc"><b>Miễn trừ trách nhiệm:</b> Nội dung chỉ mang tính tham khảo, được tạo tự động từ dữ liệu công khai, không phải lời khuyên đầu tư. Dữ liệu có thể trễ hoặc sai lệch. Tài sản rủi ro cao (đặc biệt coin) có thể mất phần lớn giá trị; hãy chỉ đầu tư số tiền nhàn rỗi, đa dạng hóa và tự chịu trách nhiệm quyết định.</div>`;

/* ============ Biểu đồ ============ */
const SCREENS={}; // màn hình khai báo trong gil.js và detective.js
let chart,series,curAsset=null,curRange='1Y',curType='candle',timer;
async function drawChart(){
  const box=$('#chart'); if(!box)return; const a=curAsset;
  try{
    const c=dedupe(await candles(a,curRange));
    if(chart){chart.remove()} 
    chart=LightweightCharts.createChart(box,{autoSize:true,layout:{background:{color:'transparent'},textColor:'#b3bfda'},
      grid:{vertLines:{color:'#ffffff12'},horzLines:{color:'#ffffff12'}},rightPriceScale:{borderColor:'#ffffff24'},
      timeScale:{borderColor:'#ffffff24',timeVisible:curRange==='1D'||curRange==='1M'},crosshair:{mode:0}});
    if(curType==='candle'){series=chart.addCandlestickSeries({upColor:'#3ddc97',downColor:'#ff6b7d',borderVisible:false,wickUpColor:'#3ddc97',wickDownColor:'#ff6b7d'});series.setData(c)}
    else{const up=c[c.length-1].close>=c[0].close,col=up?'#3ddc97':'#ff6b7d';series=chart.addAreaSeries({lineColor:col,topColor:col+'55',bottomColor:col+'00',lineWidth:2});series.setData(c.map(x=>({time:x.time,value:x.close})))}
    chart.timeScale().fitContent();
    chart.subscribeCrosshairMove(p=>{const d=p.seriesData&&p.seriesData.get(series);const el=$('#legend');if(!el)return;
      if(!d){const l=c[c.length-1];el.textContent=`${a.name} · Đóng ${fmt(l.close,a)}`;return}
      el.textContent=d.open!=null?`M ${fmt(d.open,a)}  C ${fmt(d.high,a)}  T ${fmt(d.low,a)}  Đ ${fmt(d.close,a)}`:`${a.name} · ${fmt(d.value,a)}`});
    const l=c[c.length-1];$('#legend').textContent=`${a.name} · Đóng ${fmt(l.close,a)}`;
  }catch(e){box.innerHTML=`<div class="err" style="padding:20px">${e.message}<br>Gợi ý: chạy <code>node server.js</code> và mở http://localhost:8080 (nguồn dữ liệu có thể chặn trình duyệt truy cập trực tiếp).</div>`}
}
function chartPanel(list){
  if(!curAsset||!list.includes(curAsset))curAsset=list[0];
  return `<div class="panel"><div class="bar"><select id="asel">${list.map(a=>`<option value="${a.id}" ${a===curAsset?'selected':''}>${a.name} (${a.id})</option>`).join('')}</select>
  <div class="seg" id="rseg">${Object.entries(RANGES).map(([k,v])=>`<button data-r="${k}" class="${k===curRange?'on':''}">${v}</button>`).join('')}</div>
  <div class="seg" id="tseg"><button data-t="candle" class="${curType==='candle'?'on':''}">Nến</button><button data-t="area" class="${curType==='area'?'on':''}">Đường</button></div></div>
  <div id="legend"></div><div id="chart"></div></div>`}
function bindChart(list){
  $('#asel').onchange=e=>{curAsset=A.find(a=>a.id===e.target.value);drawChart()};
  $('#rseg').onclick=e=>{const r=e.target.dataset.r;if(!r)return;curRange=r;[...$('#rseg').children].forEach(b=>b.classList.toggle('on',b.dataset.r===r));drawChart()};
  $('#tseg').onclick=e=>{const t=e.target.dataset.t;if(!t)return;curType=t;[...$('#tseg').children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));drawChart()};
  drawChart();
}
function bindCards(){document.querySelectorAll('.card').forEach(c=>c.onclick=()=>{curAsset=A.find(a=>a.id===c.dataset.id);go('home')})}

/* ============ Phân tích dài hạn ============ */
const AN={};
async function runAnalysis(){
  await Promise.all(A.map(async a=>{try{const w=dedupe(await candles(a,'5Y'));AN[a.id]=analyze(a,w)}catch{AN[a.id]=null}}))}

/* ============ Tên công ty, thói quen, bộ lọc tin ============ */
const ALIAS={VNM:['vinamilk'],HPG:['hòa phát','hoa phat'],VIC:['vingroup'],VHM:['vinhomes'],VRE:['vincom retail'],VCB:['vietcombank'],BID:['bidv'],CTG:['vietinbank'],TCB:['techcombank'],MBB:['mb bank','mbbank','quân đội'],VPB:['vpbank'],ACB:['á châu'],STB:['sacombank'],FPT:['fpt'],MWG:['thế giới di động','mwg'],MSN:['masan'],GAS:['pv gas'],SSI:['ssi'],VND:['vndirect'],HDB:['hdbank'],SHB:['shb'],POW:['pv power'],PLX:['petrolimex'],SAB:['sabeco'],GVR:['cao su việt nam'],VJC:['vietjet'],HVN:['vietnam airlines'],NVL:['novaland'],DXG:['đất xanh'],KDH:['khang điền'],PDR:['phát đạt'],VCI:['vietcap'],HCM:['hsc'],PNJ:['pnj'],DGC:['đức giang'],BCM:['becamex'],TPB:['tpbank'],SSB:['seabank'],LPB:['lpbank','lienvietpostbank'],EIB:['eximbank'],VIB:['vib'],MSB:['msb'],PVD:['pv drilling'],PVS:['pv technical'],DPM:['đạm phú mỹ'],DCM:['đạm cà mau'],NLG:['nam long'],KBC:['kinh bắc'],IDC:['idico'],GEX:['gelex'],VGC:['viglacera'],CII:['cii'],HAG:['hoàng anh gia lai'],BSR:['lọc hóa dầu bình sơn'],OIL:['pv oil'],ACV:['acv'],VEA:['vea'],FRT:['fpt retail'],DGW:['digiworld'],REE:['ree'],GMD:['gemadept'],HAH:['hải an'],VTP:['viettel post']};
const KEYS={SPX:['s&p 500','s&p'],NDX:['nasdaq'],DJI:['dow jones'],VNI:['vn-index','vnindex','vn index'],BTC:['bitcoin'],ETH:['ethereum'],BNB:['binance'],SOL:['solana'],XRP:['xrp','ripple'],USDVND:['tỷ giá','usd/vnd','đô la mỹ'],EURUSD:['eur/usd','euro'],USDJPY:['yên','yen'],DXY:['dollar index','chỉ số usd'],GOLD:['vàng','gold'],N225:['nikkei'],KOSPI:['kospi'],NVDA:['nvidia'],AAPL:['apple'],MSFT:['microsoft'],SEC:['samsung'],TYO:['toyota']};
let HABIT={};try{HABIT=JSON.parse(localStorage.fs_habit||'{}')}catch{}
function bump(id,w=1){if(!id)return;HABIT[id]=(HABIT[id]||0)+w;try{localStorage.fs_habit=JSON.stringify(HABIT)}catch{}}
function terms(a){const t=[...(ALIAS[a.id]||[]),...(KEYS[a.id]||[])];const nm=a.name.toLowerCase().replace(/\(.*?\)/g,'').trim();if(nm.length>3&&nm!==a.id.toLowerCase())t.push(nm);return t}
function profile(){const m=new Map();A.forEach(a=>{const w=(WL.includes(a.id)?3:0)+Math.min(3,Math.log2(1+(HABIT[a.id]||0)));if(w>0)m.set(a.id,{a,w})});return [...m.values()]}
const HIGH=/\b(fed|federal reserve|fomc|powell|cpi|ppi|opec|tariffs?|sanctions?|recession|default|crisis|imf|world bank)\b|lãi suất|lạm phát|thuế quan|suy thoái|khủng hoảng|vỡ nợ|ngân hàng nhà nước|nhnn|nâng hạng|chiến sự|xung đột|bầu cử|rate (cut|hike)|etf bitcoin|bitcoin etf|giảm tốc|bán tháo|cú sốc|chính phủ.*(nghị quyết|nghị định)|vn-?index.*(giảm|tăng).*(điểm)|trần|sàn/i;
const MID=/\b(gdp|jobs|payrolls|earnings|yield|bond|oil|gold|dollar|nvidia|ai)\b|tỷ giá|trái phiếu|bất động sản|giá dầu|giá vàng|lợi nhuận|cổ tức|phát hành|khối ngoại|margin|tăng vốn/i;
const NOISE=/quảng cáo|khuyến mãi|xổ số|bóng đá|showbiz|sao việt|giá heo|thời tiết|du lịch|ẩm thực|nhà đẹp|xe máy|tuyển sinh|horoscope|celebrity|sport|football|royal|recipe|travel|fashion|bán xe|ô tô giá|rao vặt|tử vi|hoa hậu/i;
function rankNews(){
  const prof=profile(),seen=new Set(),out=[];
  NEWS.forEach(n=>{if(!n.t)return;const key=n.t.toLowerCase().replace(/[^a-z0-9à-ỹ ]/g,'').slice(0,50);if(seen.has(key))return;seen.add(key);
    const tl=n.t.toLowerCase();let interest=0,syms=[];
    prof.forEach(({a,w})=>{let hit=false;
      if(a.id.length>=3&&new RegExp('(^|[^A-Za-z0-9])'+a.id.replace(/[^A-Za-z0-9]/g,'')+'([^A-Za-z0-9]|$)').test(n.t)&&a.id===a.id.toUpperCase())hit=true;
      else if(terms(a).some(x=>tl.includes(x)))hit=true;
      if(hit){interest+=w;syms.push(a.id)}});
    const hi=HIGH.test(n.t),mid=MID.test(n.t),noise=NOISE.test(n.t);
    const impact=hi?5:mid?2:0;let score=interest*2+impact-(noise?8:0)+(n.cat==='world'?0:0);
    const fresh=Math.max(0,1-(Date.now()-n.d)/(86400000*2));score+=fresh;
    const show=!noise&&(syms.length>0||hi||mid||/stocks|shares|wall street|markets?\b|economy|banks?\b|chứng khoán|thị trường|cổ phiếu|ngân hàng|doanh nghiệp|vn-index/i.test(n.t));
    out.push({...n,score,show,syms,reason:syms.length?'Liên quan: '+syms.slice(0,3).join(', '):hi?'Tác động lớn':''})});
  return out.sort((a,b)=>b.score-a.score)}
/* ============ Tin tức ============ */
const FEEDS=[['VnExpress – Kinh doanh','vn','https://vnexpress.net/rss/kinh-doanh.rss'],['CafeF – Chứng khoán','vn','https://cafef.vn/thi-truong-chung-khoan.rss'],
 ['BBC – Business','world','https://feeds.bbci.co.uk/news/business/rss.xml'],['CNBC – Markets','world','https://www.cnbc.com/id/10000664/device/rss/rss.html'],
 ['CoinDesk','coin','https://www.coindesk.com/arc/outboundfeeds/rss/']];
let NEWS=[];
const plain=h=>{const t=(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();return t.length>150?t.slice(0,150).replace(/\s\S*$/,'')+'…':t};
async function loadNews(){
  const out=[];
  await Promise.all(FEEDS.map(async([src,cat,url])=>{
    try{
      let items;
      try{const x=await raw(url,'text');const d=new DOMParser().parseFromString(x,'text/xml');
        items=[...d.querySelectorAll('item')].slice(0,12).map(i=>({t:i.querySelector('title')?.textContent,l:i.querySelector('link')?.textContent,d:new Date(i.querySelector('pubDate')?.textContent||0),s:plain(i.querySelector('description')?.textContent)}))}
      catch(e){if(hasProxy)throw e;const j=await (await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(url))).json();
        items=j.items.slice(0,12).map(i=>({t:i.title,l:i.link,d:new Date(i.pubDate.replace(' ','T')+'Z'),s:plain(i.description)}))}
      items.forEach(i=>out.push({...i,src,cat}));
    }catch{}}));
  NEWS=out.sort((a,b)=>b.d-a.d);
}
const ago=d=>{const m=Math.round((Date.now()-d)/60000);return isNaN(m)?'':m<60?m+' phút trước':m<1440?Math.round(m/60)+' giờ trước':Math.round(m/1440)+' ngày trước'};
function newsList(filter,n=40,showAll=false){const r=rankNews().filter(x=>!filter||x.cat===filter);
  const vis=showAll?r:r.filter(x=>x.show).slice(0,Math.min(n,14)),hid=r.length-r.filter(x=>x.show).length;
  const row=x=>{const l=lesFor(x.t+' '+(x.s||''));return `<div class="nw"><a href="${safeUrl(x.l)}" target="_blank" rel="noopener" data-syms="${x.syms.join(',')}">${esc(x.t||'')}${x.s?`<span class="nws">${esc(x.s)}</span>`:''}<small>${x.reason?`<span class="rs">${x.reason}</span> · `:''}${x.src} · ${ago(x.d)}</small></a>${l?`<button class="nlk" data-rd="${l.id}">Đọc thêm: ${esc(l.t)}</button>`:''}</div>`};
  if(!r.length)return '<div class="mut">Chưa tải được tin (cần chạy qua start.bat hoặc có kết nối mạng).</div>';
  return `<div class="news">${vis.map(row).join('')||'<div class="mut">Chưa có tin nào đủ quan trọng hoặc liên quan đến mã bạn theo dõi.</div>'}</div>${showAll?'':`<div class="mut" style="font-size:12px;margin-top:8px">Đã ẩn ${hid} tin ít liên quan (Agent vẫn đọc ngầm để phân tích).</div>`}`}

/* ============ Fear & Greed ============ */
let FNG=null;async function loadFng(){try{const j=await raw('https://api.alternative.me/fng/?limit=1');FNG=j.data[0]}catch{}}
const fngVi=c=>({'Extreme Fear':'Cực kỳ sợ hãi','Fear':'Sợ hãi','Neutral':'Trung lập','Greed':'Tham lam','Extreme Greed':'Cực kỳ tham lam'}[c]||c);

/* ============ Các màn hình ============ */
const V=$('#view');let tab='home';
function go(t){closeModal();$('#gm').hidden=true;tab=t;location.hash=t;render()}
async function render(){
  if(chart&&$('#modal').hidden&&$('#gm').hidden){chart.remove();chart=null}destroyHome();
  document.body.dataset.tab=tab;document.querySelector('main').classList.toggle('wide',tab==='port');window.scrollTo(0,0);
  if(tab==='home'){ V.innerHTML=homeHTML(); bindHome();
  }else if(['coin','us','vn','asia','fx'].includes(tab)){
    const list=A.filter(a=>a.g===tab);
    V.innerHTML=`<h2>${GROUPS[tab]}</h2>${cards(list)}<h2>Biểu đồ</h2>${chartPanel(list)}
    ${tab==='coin'?`<h2>Tâm lý thị trường coin</h2><div class="panel"><div class="fg ${FNG&&FNG.value>55?'up':FNG&&FNG.value<45?'dn':''}">${FNG?FNG.value+' · '+fngVi(FNG.value_classification):'–'}</div><div class="mut">Chỉ số Fear &amp; Greed. Thang 0 (sợ hãi) đến 100 (tham lam). Chỉ mô tả tâm lý hiện tại, không báo trước giá.</div></div>`:''}
    ${tab==='fx'?'<div class="disc">USD/VND tăng nghĩa là VND mất giá so với USD. Tỷ giá Yahoo là tỷ giá liên ngân hàng tham khảo, khác tỷ giá ngân hàng niêm yết.</div>':''}
    <h2>Tin liên quan</h2><div class="panel">${newsList(tab==='coin'?'coin':tab==='vn'?'vn':'world',10)}</div>${DISC}`;
    bindCards();bindChart(list);
  }else if(tab==='port'){renderPort()
  }else if(tab==='swan'){swanRender()
  }else if(tab==='power'){powerRender()
  }else if(tab==='zalo'){zaloRender()
  }else if(tab==='map'){V.innerHTML=mapHTML();$('#hm').onclick=e=>{const t=e.target.closest('.tile');if(t)openAsset(t.dataset.id)}
  }else if(SCREENS[tab]){SCREENS[tab]()
  }else if(tab==='agent'){const op=[...V.querySelectorAll('details')].map(d=>d.open&&d.querySelector('summary').textContent);V.innerHTML=agentPage();V.querySelectorAll('details').forEach(d=>{if(op.includes(d.querySelector('summary').textContent))d.open=true});if(!BT)loadBack()
  }else if(tab==='news'){
    V.innerHTML=`<div class="bar"><div class="seg" id="nf"><button data-f="" class="on">Tất cả</button><button data-f="vn">Việt Nam</button><button data-f="world">Thế giới</button><button data-f="coin">Coin</button></div><label class="mut" style="font-size:13px"><input type="checkbox" id="nall" style="min-width:0"> Hiện cả tin đã lọc</label></div><div class="panel" id="nl">${newsList('')}</div>`;
    let nfv='';const nrender=()=>{$('#nl').innerHTML=newsList(nfv,60,$('#nall').checked)};
    $('#nf').onclick=e=>{if(e.target.dataset.f===undefined)return;nfv=e.target.dataset.f;[...$('#nf').children].forEach(b=>b.classList.toggle('on',b===e.target));nrender()};$('#nall').onchange=nrender;
  }else if(tab==='report'){
    V.innerHTML='<div class="panel mut">Đang phân tích dữ liệu 5 năm…</div>';await runAnalysis();if(tab!=='report')return;V.innerHTML=reportHTML();
    document.querySelectorAll('tr.click').forEach(r=>r.onclick=()=>openAsset(r.dataset.id));
  }
}
function reportHTML(){
  const ok=A.filter(a=>SUM[a.id]?.ok),by=[...ok].sort((a,b)=>SUM[b.id].chg-SUM[a.id].chg),top=by.slice(0,3),bot=by.slice(-3).reverse();
  const s=id=>SUM[id]?.ok?SUM[id]:null,line=(id,l)=>s(id)?`${l} ${fmt(s(id).price,A.find(a=>a.id===id))} (${pct(s(id).chg)})`:null;
  const hl=[line('SPX','S&P 500'),line('VNI','VN-Index'),line('BTC','Bitcoin'),line('USDVND','USD/VND'),line('GOLD','Vàng')].filter(Boolean).join(' · ');
  const an=A.map(a=>AN[a.id]).filter(Boolean);
  const eqs=an.filter(x=>!x.a.fx),nm=l=>l.slice(0,6).map(x=>x.a.name).join(', ')+(l.length>6?` và ${l.length-6} mã khác`:''),hot=eqs.filter(x=>x.tag.startsWith('Tăng nóng')),deep=eqs.filter(x=>x.tag.includes('giảm sâu')),wild=[...eqs].sort((a,b)=>b.vol-a.vol).slice(0,3);
  const row=x=>`<tr class="click" data-id="${x.a.id}"><td>${x.a.name}</td><td>${fmt(x.last,x.a)}</td><td class="${x.r1>=0?'up':'dn'}">${x.r1==null?'–':(x.r1*100).toFixed(0)+'%'}</td><td class="${x.r3>=0?'up':'dn'}">${x.r3==null?'–':(x.r3*100).toFixed(0)+'%'}</td><td class="dn">${(x.dd*100).toFixed(0)}%</td><td>${(x.vol*100).toFixed(0)}%</td><td>${x.R.toFixed(0)}</td><td><span class="tag ${x.k}">${x.tag}</span></td></tr>`;
  const list=g=>an.filter(x=>x.a.g===g).map(row).join('');
  return `<div class="grid two"><div class="panel report"><h2 style="margin-top:0">Báo cáo thị trường hôm nay</h2>
   <p><b>Tóm tắt:</b> ${hl||'Chưa có dữ liệu.'}</p>
   ${top.length?`<p><b>Mạnh nhất phiên:</b> ${top.map(a=>`${a.name} ${pct(SUM[a.id].chg)}`).join(', ')}.<br><b>Yếu nhất:</b> ${bot.map(a=>`${a.name} ${pct(SUM[a.id].chg)}`).join(', ')}.</p>`:''}
   ${FNG?`<p><b>Tâm lý coin:</b> ${FNG.value}/100 (${fngVi(FNG.value_classification)}).</p>`:''}
   ${eqs.length?`<h2>Xu hướng và rủi ro</h2><ul>
    <li><b>${eqs.filter(x=>x.trend).length} trên ${eqs.length}</b> tài sản có giá trên trung bình 40 tuần.</li>
    ${hot.length?`<li><b>Tăng nóng, xa trung bình:</b> ${nm(hot)}.</li>`:''}
    ${deep.length?`<li><b>Xu hướng yếu, đã giảm sâu:</b> ${nm(deep)}.</li>`:''}
    <li><b>Biến động lớn nhất:</b> ${wild.map(x=>`${x.a.name} (${(x.vol*100).toFixed(0)}%/năm)`).join(', ')}.</li></ul>`:''}</div>
   <div class="panel"><h2 style="margin-top:0">Tin nổi bật</h2>${newsList(null,8)}</div></div>
   <h2>Bảng phân tích dài hạn (dữ liệu tuần, 5 năm)</h2>
   ${['us','vn','asia','coin','fx'].map(g=>`<div class="panel tbl" style="margin-bottom:12px"><b>${GROUPS[g]}</b><table><tr><th>Tài sản</th><th>Giá</th><th>1 năm</th><th>3 năm</th><th>Cách đỉnh 5Y</th><th>Biến động/năm</th><th>RSI tuần</th><th>Trạng thái</th></tr>${list(g)||'<tr><td colspan="8" class="mut">Chưa có dữ liệu</td></tr>'}</table></div>`).join('')}
   <div class="panel"><b>Cách đọc trạng thái:</b> xu hướng là giá so với trung bình 40 tuần. "Xa đỉnh" là thấp hơn đỉnh 5 năm từ 15%. "Tăng nóng" là RSI tuần từ 72 hoặc giá cao hơn trung bình trên 35%. "Giảm sâu" là thấp hơn đỉnh từ 35% và RSI dưới 40. Trạng thái mô tả hiện tại, không cho biết giá sắp tới.</div>${DISC}`;
}

/* ============ Màn hình chính: lưới biểu đồ tự chọn ============ */
let WL=['VNI','SPX','BTC','USDVND','GOLD','ETH'],MINI={},AG=null;
try{const w=JSON.parse(localStorage.fs_wl||'null');if(Array.isArray(w))WL=w;(JSON.parse(localStorage.fs_custom||'[]')).forEach(c=>{if(!A.some(a=>a.id===c.id))A.push(c)})}catch{}
function syncProfile(){fetch('/api/profile',{method:'POST',headers:{'x-fs':'1'},body:JSON.stringify({symbols:WL.map(id=>{const a=A.find(x=>x.id===id);return a?a.id+' ('+a.name+')':id}),vn:[...new Set([...WL,...PORT.map(p=>p.id)])].filter(id=>{const a=A.find(x=>x.id===id);return a&&a.g==='vn'&&a.id!=='VNI'})})}).catch(()=>{})}
function saveWL(){try{localStorage.fs_wl=JSON.stringify(WL);localStorage.fs_custom=JSON.stringify(A.filter(a=>a.custom))}catch{}markDirty()}
function headHTML(){const a=curAsset,s=SUM[a.id]||{};return `<div class="head"><div class="nm">${a.name}<small>${a.id} · ${GROUPS[a.g]}</small></div>${s.ok?`<div class="big">${fmt(s.price,a)}</div><div class="chg ${cls(s.chg)}" style="font-size:16px">${pct(s.chg)}</div>`:'<div class="mut">Đang tải…</div>'}<button id="mclose" class="x" title="Đóng (Esc)">✕</button></div>`}
function pnHead(id){const a=A.find(x=>x.id===id),s=SUM[id]||{};return `<div class="pt" data-open="1">${a.name}<small>${a.id}</small></div><div class="pp">${s.ok?`<b>${fmt(s.price,a)}</b> <span class="chg ${cls(s.chg)}">${pct(s.chg)}</span>`:'<span class="mut">…</span>'}</div><button class="rm" data-rm="1" title="Bỏ khỏi danh mục">✕</button>`}
function destroyHome(){Object.values(MINI).forEach(m=>{try{m.ch.remove()}catch{}});MINI={}}
function openAsset(id){curAsset=A.find(a=>a.id===id);bump(id);$('#modal').hidden=false;$('#head').innerHTML=headHTML();$('#mclose').onclick=closeModal;drawChart();updateVerdict()}
function closeModal(){const m=$('#modal');if(m)m.hidden=true;if(chart){chart.remove();chart=null}}
const pickAsset=openAsset;
async function drawMini(id){
  const a=A.find(x=>x.id===id),el=document.querySelector(`.pn[data-id="${id}"]`);if(!a||!el)return;const box=el.querySelector('.pc');
  try{const c=dedupe(await candles(a,curRange));if(!c.length)throw new Error('Không có dữ liệu');let m=MINI[id];
    if(!m){box.innerHTML='';const ch=LightweightCharts.createChart(box,{autoSize:true,layout:{background:{color:'transparent'},textColor:'#b3bfda',fontSize:11},grid:{vertLines:{visible:false},horzLines:{color:'#ffffff12'}},
      rightPriceScale:{borderVisible:false,scaleMargins:{top:.1,bottom:.05}},timeScale:{borderVisible:false},handleScroll:false,handleScale:false,crosshair:{mode:0}});
      m=MINI[id]={ch,se:ch.addAreaSeries({lineWidth:2,priceLineVisible:true}),range:null}}
    const up=c[c.length-1].close>=c[0].close,col=up?'#3ddc97':'#ff6b7d';
    m.se.applyOptions({lineColor:col,topColor:col+'40',bottomColor:col+'00'});m.ch.applyOptions({timeScale:{timeVisible:curRange==='1D'||curRange==='1M'}});
    m.se.setData(c.map(x=>({time:x.time,value:x.close})));if(m.range!==curRange){m.ch.timeScale().fitContent();m.range=curRange}
  }catch(e){box.innerHTML=`<div class="err" style="padding:16px">Không tải được dữ liệu ${a.id}. Kiểm tra kết nối hoặc mã.</div>`;delete MINI[id]}
  const h=el.querySelector('.pnh');if(h)h.innerHTML=pnHead(id);
}
const GORD=['vn','us','coin','fx','asia','custom'];
const GLAB={vn:'Chứng khoán Việt Nam',us:'Chứng khoán Mỹ',coin:'Tiền mã hóa',fx:'Ngoại tệ & Vàng',asia:'Hàn Quốc · Nhật Bản',custom:'Mã khác'};
const SECTORS={'Ngân hàng':'VCB BID CTG TCB MBB VPB ACB STB HDB SHB TPB SSB LPB EIB VIB MSB OCB','Bất động sản':'VIC VHM VRE NVL DXG KDH PDR NLG KBC IDC BCM DIG CEO','Chứng khoán':'SSI VND VCI HCM FTS BSI MBS SHS','Thép, hóa chất & vật liệu':'HPG HSG NKG VGC MSR DGC DPM DCM GVR','Dầu khí & năng lượng':'GAS PLX PVD PVS POW BSR OIL REE','Tiêu dùng & bán lẻ':'VNM MSN SAB MWG PNJ FRT DGW','Công nghệ':'FPT CMG','Vận tải & hàng không':'VJC HVN GMD HAH ACV VTP','Chỉ số':'VNI'};
const SECOF={};Object.entries(SECTORS).forEach(([s,l])=>l.split(' ').forEach(c=>SECOF[c]=s));
const secOf=a=>a.g==='vn'?(SECOF[a.id]||'Khác'):'';
const grpOf=a=>GORD.includes(a.g)?a.g:'custom';
/* Nhóm của khung Thị trường tôi theo dõi: chỉ số chung tách khỏi cổ phiếu, vàng tách khỏi tỷ giá */
const MKG={idx:'Chỉ số chung',vn:'Cổ phiếu Việt Nam',us:'Cổ phiếu, quỹ Mỹ',asia:'Cổ phiếu Hàn, Nhật',coin:'Tiền mã hóa',gold:'Vàng, hàng hóa',fx:'Tỷ giá',custom:'Mã khác'};
const mkGrp=a=>/^(VNI|SPX|NDX|DJI|KOSPI|N225)$/.test(a.id)||/^\^/.test(a.sym||'')?'idx':/=F$/.test(a.sym||'')?'gold':grpOf(a);
const mkGroups=ids=>{const l=ids.map(id=>A.find(a=>a.id===id)).filter(Boolean);return Object.keys(MKG).map(k=>[k,l.filter(a=>mkGrp(a)===k)]).filter(x=>x[1].length).map(([k,x])=>[k,k==='vn'?[...new Set(x.map(secOf))].flatMap(s=>x.filter(a=>secOf(a)===s)):x])};
const PN={};
async function syncHome(){
  const g=$('#pgrid');if(!g)return;
  const ids=WL.filter(id=>A.some(a=>a.id===id));
  Object.keys(PN).forEach(id=>{if(!ids.includes(id)){const m=MINI[id];if(m)try{m.ch.remove()}catch{}delete MINI[id];delete PN[id]}});
  ids.forEach(id=>{if(PN[id]&&document.contains(PN[id]))return;const a=A.find(x=>x.id===id);const el=document.createElement('div');el.className='pn';el.dataset.id=id;el.dataset.g=a.g||'custom';
    el.innerHTML=`<div class="pnh">${pnHead(id)}</div><div class="pc"><div class="mut" style="padding:16px">Đang tải…</div></div>`;PN[id]=el;delete MINI[id]});
  const secs=[];
  mkGroups(ids).forEach(([gk,list])=>{const sec=document.createElement('section');sec.className='pg';sec.dataset.g=gk;
    sec.innerHTML=`<div class="pgh"><i></i>${MKG[gk]}<small>${list.length} mã</small></div><div class="pg2"></div>`;const box=sec.querySelector('.pg2');
    let last=null;list.forEach(a=>{const s=secOf(a);if(gk==='vn'&&s!==last){const d=document.createElement('div');d.className='sech';d.textContent=s;box.appendChild(d);last=s}
      const el=PN[a.id];el.classList.toggle('wide',a.id==='VNI');box.appendChild(el)});secs.push(sec)});
  if(!secs.length){g.innerHTML='<div class="panel mut">Danh mục trống. Hãy thêm mã ở ô phía trên.</div>';return}
  g.replaceChildren(...secs);
  await Promise.all(ids.map(drawMini));
}
function addMsg(t,bad){const m=$('#addmsg');if(m){m.textContent=t;m.style.color=bad?'var(--warn)':''}}
async function resolveSymbol(raw,meta,quiet,kind){
  let q=(raw||'').trim();if(!q)return;let up=q.toUpperCase();
  if(meta&&meta.vn){up=meta.vn;if(!A.some(x=>x.id===up))A.push({id:up,name:meta.label||up,g:'vn',custom:1,s:'vd',sym:up,cur:'₫'})}
  else{const al=Object.entries(ALIAS).find(([c,n])=>n.some(x=>x===q.toLowerCase()));if(al&&!A.some(x=>x.id.toUpperCase()===up)){up=al[0]}}
  let a=A.find(x=>x.id.toUpperCase()===up||x.sym.toUpperCase()===up||x.name.toLowerCase()===q.toLowerCase());
  if(!a){addMsg('Đang tìm '+up+'…');const cands=[];
    if(kind==='coin'){const base=up.replace(/USDT$/,'');up=base;cands.push({s:'bn',sym:base+'USDT',cur:'$',g:'coin'})}
    else if(kind==='us')cands.push({s:'yh',sym:up,cur:'$',g:'us'});
    else if(kind==='vn'){cands.push({s:'vd',sym:up,cur:'₫',g:'vn'});if(/^[A-Z0-9]{3}$/.test(up))cands.push({s:'yh',sym:up+'.VN',cur:'₫',g:'vn'})}
    else if(/^[A-Z0-9]{2,10}USDT$/.test(up))cands.push({s:'bn',sym:up,cur:'$'});
    else{if(/^[A-Z0-9]{3,10}$/.test(up))cands.push({s:'vd',sym:up,cur:'₫',g:'vn'});if(/^[A-Z]{2,6}$/.test(up))cands.push({s:'bn',sym:up+'USDT',cur:'$'});cands.push({s:'yh',sym:up,cur:'$'});
      if(/^[A-Z0-9]{3}$/.test(up))cands.push({s:'yh',sym:up+'.VN',cur:'₫'});}
    for(const c of cands){const t={id:up,name:up,g:'custom',custom:1,...c};try{const cs=await candles(t,'1M');if(cs.length>2){a=t;break}}catch{}}
    if(!a){if(!quiet)addMsg('Không tìm thấy mã “'+up+'”. Thử mã khác (vd FPT, AAPL, DOGE).',1);return null}
    A.push(a)}
  return a}
async function addSymbol(raw,meta){
  const a=await resolveSymbol(raw,meta);if(!a)return;
  if(WL.includes(a.id)){addMsg(a.name+' đã có trong danh mục.',1);return}
  WL.push(a.id);bump(a.id,3);saveWL();syncProfile();await summary(a);addMsg('Đã thêm '+a.name);$('#addin').value='';drawMarket()
}
let SUGS=[];
async function showSug(){const box=$('#sug'),inp=$('#addin');if(!box||!inp)return;const q=inp.value.trim();if(!q){box.hidden=true;return}
  const uq=q.toUpperCase(),lq=q.toLowerCase(),items=[],seen=new Set();const push=x=>{if(!seen.has(x.id)){seen.add(x.id);items.push(x)}};
  A.filter(a=>a.id.toUpperCase().includes(uq)||a.name.toLowerCase().includes(lq)).slice(0,6).forEach(a=>push({id:a.id,label:a.name,tag:GROUPS[a.g]||''}));
  Object.entries(ALIAS).filter(([c,n])=>n.some(x=>x.includes(lq))).slice(0,4).forEach(([c,n])=>push({id:c,vn:c,label:n[0],tag:'VN'}));
  const draw=()=>{SUGS=items;box.innerHTML=items.map((x,i)=>`<div data-i="${i}"><span><b>${x.id}</b> <small>${esc(x.label)}</small></span><small>${esc(x.tag||'')}</small></div>`).join('')||'<div><small>Không có gợi ý. Nhấn Enter để thử tìm mã này.</small></div>';box.hidden=false};draw();
  try{const r=await raw(`https://dchart-api.vndirect.com.vn/dchart/search?limit=10&query=${encodeURIComponent(uq)}&type=&exchange=`);if(inp.value.trim()!==q)return;
    r.filter(x=>/CỔ PHIẾU|QUỸ|CHỨNG CHỈ/.test(x.type)).forEach(x=>push({id:x.symbol,vn:x.symbol,label:x.description,tag:x.exchange}));draw()}catch{}
}
const GC={coin:'#e76624',vn:'#d28e05',us:'#338ced',asia:'#9887ef',fx:'#00a888',custom:'#94A3B8'};
function tile(a){const s=SUM[a.id]||{};if(!s.ok)return `<div class="tile" data-id="${a.id}"><div class="tn">${a.name}</div><div class="mut">–</div></div>`;
  const k=Math.min(Math.abs(s.chg)/0.04,1),bg=s.chg>=0?`rgba(24,150,98,${(.18+.62*k).toFixed(2)})`:`rgba(206,46,72,${(.18+.62*k).toFixed(2)})`;
  return `<div class="tile" data-id="${a.id}" style="background:${bg}"><div class="tn">${a.name}<small>${a.id}</small></div><div class="tp">${fmt(s.price,a)}</div><div class="tc">${pct(s.chg)}</div><div class="ts">${spark(s.spark,s.chg>=0)}</div></div>`}
function mapHTML(){return `<div class="pghead"><h1>Bản đồ nhiệt thị trường</h1><p>Màu càng đậm, biến động trong ngày càng mạnh (xanh tăng, đỏ giảm). Bấm vào ô để mở biểu đồ.</p></div><div id="hm">`+['coin','vn','us','fx','asia'].map(g=>{const l=A.filter(a=>a.g===g),ok=l.filter(a=>SUM[a.id]?.ok),avg=ok.length?ok.reduce((x,a)=>x+SUM[a.id].chg,0)/ok.length:null;
  return `<section class="panel sec" style="--gc:${GC[g]}"><div class="sh"><span><i class="gd"></i>${GROUPS[g]}</span>${avg==null?'':`<span class="chg ${cls(avg)}">Trung bình ${pct(avg)}</span>`}</div><div class="tiles">${l.map(tile).join('')}</div></section>`}).join('')+`</div>`}
/* ============ AI Agent ============ */
async function loadAgent(){try{const r=await fetch('/api/agent');if(!r.ok)throw 0;AG=await r.json()}catch{AG=null}}
const tmin=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
const SEV=['','dot-l','dot-m','dot-h'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-fn]');if(b)({askClaude,loadBack:()=>loadBack(true),loadAdv:()=>loadAdv(true)})[b.dataset.fn]()});
const LLMMSG={cloud:'Bản trên điện thoại không gọi Claude trực tiếp. Muốn hỏi thêm, hãy dùng ứng dụng Claude hoặc mở app trên máy tính.',pending:'Agent sẽ gọi Claude lần đầu ngay sau khi thu thập xong dữ liệu.',running:'Claude đang phân tích…',missing:'Chưa tìm thấy Claude Code trên máy. Hãy cài Claude Code (https://claude.com/download) và đăng nhập tài khoản Claude một lần, Agent sẽ tự dùng gói của bạn. Trong lúc chờ, Agent dùng phân tích định lượng bên dưới.',not_signed_in:'Claude Code chưa đăng nhập. Mở Claude Code một lần và đăng nhập tài khoản Claude của bạn.',billing:'Claude đang từ chối gói đăng ký của tài khoản này, thường vì có khoản thanh toán quá hạn. Mở https://claude.ai/settings/billing để thanh toán hoặc gia hạn, rồi thử lại sau vài phút.',credit:'Tài khoản Claude đang đăng nhập báo hết credit. Đăng nhập lại không sửa được; hãy kiểm tra gói của bạn trên claude.ai.',limit:'Gói Claude đang hết lượt tạm thời. Agent sẽ tự thử lại sau vài giờ.',timeout:'Claude phản hồi quá lâu, sẽ thử lại sau.',cli:'Chưa gọi được Claude, sẽ thử lại sau.'};
async function askClaude(){const b=$('#askc');if(b)b.disabled=true;try{const r=await (await fetch('/api/agent/analyze',{method:'POST',headers:{'x-fs':'1'}})).json();const m=$('#askm');if(m)m.textContent=r.msg}catch{}await loadAgent();if(tab==='agent')render()}
function llmBox(){const ok=AG.llm&&AG.llmAt;
  return `<h2>Phân tích sâu từ Claude</h2><div class="mut" style="font-size:12px;margin-bottom:6px">Dùng gói Claude của bạn qua Claude Code trên máy này. Tự chạy tối đa mỗi giờ một lần để tiết kiệm lượt dùng. <button class="cbtn" id="askc" data-fn="askClaude" ${AG.llmStatus==='running'?'disabled':''}>Phân tích ngay</button> <span id="askm"></span></div>
  ${ok?`<div class="mut" style="font-size:12px">Cập nhật ${tmin(AG.llmAt)}</div><div style="white-space:pre-wrap">${AG.llm.replace(/</g,'&lt;')}</div>`:''}
  ${AG.llmStatus!=='ok'?`<div class="err" style="margin-top:6px">${LLMMSG[AG.llmStatus]||''}</div>`:''}`}
const VERD={wait:['na','Chưa đủ để kết luận'],ok:['low','Khoảng giá chuẩn'],narrow:['high','Quá hẹp'],wide:['mid','Quá rộng'],unsure:['info','Lệch, chưa chắc']},SRCN={rule:'Quy tắc',claude:'Claude'};
const gp=v=>v>=1000?nf(v,0):nf(v,v>=10?2:4),rgHead='<th class="num">Trong khoảng</th><th class="num">Rơi dưới</th><th class="num">Vượt trên</th><th class="num">Độ rộng thường gặp</th>',
 rgCells=r=>`<td class="num"><b>${p0(r.cover)}</b></td><td class="num">${p0(r.below)}</td><td class="num">${p0(r.above)}</td><td class="num">${r.width==null?'–':'±'+p0(r.width/2,1)}</td>`;
function scoreHTML(s){if(!s||!s.table.length)return '';const done=s.table.some(r=>r.n);
  return `<h2>Điểm khoảng giá</h2><div class="panel"><p style="margin-top:0">${done?'Khoảng giá đến hạn được chấm bằng giá đóng cửa thật.':`Đã bắt đầu ghi. Khoảng giá đầu tiên đến hạn ngày ${dvn(s.table.map(r=>r.next).filter(Boolean).sort()[0])}, điểm sẽ hiện sau phiên kế tiếp.`} Mỗi phiên ghi một lần cho từng mã và kỳ hạn, không sửa về sau. Bắt đầu từ ${dvn(s.since)}.</p>
  <div class="tbl"><table class="tw btw"><tr><th>Nguồn, kỳ hạn</th><th class="num">Đã chấm</th><th class="num">Đang chờ</th>${rgHead}<th>Kết luận</th></tr>${s.table.map(r=>`<tr><td>${SRCN[r.src]}, ${r.h}</td><td class="num">${r.n}</td><td class="num">${r.open}</td>${rgCells(r)}<td>${badge(...VERD[r.verdict])}<div class="mut" style="font-size:12px">${Math.min(r.windows,s.need)}/${s.need} đợt độc lập</div></td></tr>`).join('')}</table></div>
  <p class="mut" style="font-size:12.5px;margin:8px 0 0">Khoảng giá chuẩn phải chứa khoảng 68% kết quả, lệch tối đa 5 điểm. Dự báo gần nhau chồng lên cùng một giai đoạn, nên app chỉ kết luận khi đủ ${s.need} đợt không chồng lấn.${s.void?` ${s.void} dự báo bị bỏ vì không có giá để chấm.`:''}</p>
  ${s.recent.length?`<details class="more"><summary>Xem các dự báo vừa chấm</summary><div class="tbl"><table class="tw btw"><tr><th>Tài sản</th><th>Nguồn, kỳ hạn</th><th>Từ, đến</th><th class="num">Giá lúc đoán</th><th class="num">Khoảng giá</th><th class="num">Giá đến hạn</th><th>Kết quả</th></tr>${s.recent.map(r=>`<tr><td>${esc(r.n)}</td><td>${SRCN[r.src]}, ${r.h}</td><td>${dvn(r.from)}<br>${dvn(r.to)}</td><td class="num">${gp(r.base)}</td><td class="num">${gp(r.lo)} – ${gp(r.hi)}</td><td class="num">${gp(r.out)}</td><td>${r.pos?badge('mid',r.pos>0?'Vượt trên':'Rơi dưới'):badge('low','Trong khoảng')}</td></tr>`).join('')}</table></div></details>`:''}</div>`}
/* Chấm thử quá khứ: luôn nằm khung riêng, không trộn với điểm thật */
let BT=null,BTRUN=false;
async function loadBack(run){if(BTRUN)return;BTRUN=!!run;if(run&&$('#btx'))$('#btx').innerHTML=backHTML();const r=await gil('backtest',{run:!!run});BTRUN=false;if(r.ok||!BT)BT=r;if(!r.ok)BT={...BT,err:r.err};if($('#btx'))$('#btx').innerHTML=backHTML()}
function backHTML(){const t=BT&&BT.table,btn=`<button class="cbtn" data-fn="loadBack" ${BTRUN?'disabled':''}>${BTRUN?'Đang chạy…':t?'Chạy lại':'Chạy chấm thử'}</button>`,er=BT&&BT.err?`<p class="err">${esc(BT.err)}</p>`:'';
  if(!t)return `<h2>Chấm thử trên quá khứ</h2><div class="panel"><p style="margin-top:0">Tính lại khoảng giá cho từng ngày trong khoảng 10 năm qua, mỗi ngày chỉ được thấy giá đến ngày đó. Kết quả không tính vào điểm thật.</p>${btn}${er}</div>`;
  const ok=t.filter(r=>r.verdict==='ok'),off=BT.assets.filter(r=>r.verdict==='wide'||r.verdict==='narrow'),hd=x=>`<tr><th>${x}</th>${rgHead}<th>Kết luận</th></tr>`,row=(r,h)=>`<tr><td>${h}</td>${rgCells(r)}<td>${badge(...VERD[r.verdict])}</td></tr>`;
  return `<h2>Chấm thử trên quá khứ</h2><div class="panel"><p style="margin-top:0"><b>${ok.length===t.length?'Khoảng giá đạt chuẩn ở mọi kỳ hạn khi gộp các mã.':ok.length?`Khoảng giá đạt chuẩn ở kỳ ${ok.map(r=>r.h).join(', ')}, chưa đạt ở các kỳ còn lại.`:'Khoảng giá chưa đạt chuẩn ở kỳ hạn nào.'}</b> ${off.length?`Riêng từng mã, cần đọc cẩn thận: ${off.map(r=>`${esc(r.name)} ${r.h} (${VERD[r.verdict][1].toLowerCase()}, ${p0(r.cover)})`).join('; ')}.`:'Không mã nào lệch rõ.'}</p>
  <div class="tbl"><table class="tw btw">${hd('Kỳ hạn')}${t.map(r=>row(r,`${r.h}<br><span class="mut">${r.windows} đợt độc lập</span>`)).join('')}</table></div>
  <p class="mut" style="font-size:12.5px;margin:8px 0">Mục tiêu là khoảng 68%. ${nf(BT.total,0)} dự báo, ${dvn(BT.from)} đến ${dvn(BT.to)}. Chạy ngày ${new Date(BT.at).toLocaleDateString('vi-VN')}.</p>
  ${BT.stale?'<p class="err">Cách tính đã đổi từ lần chạy này. Hãy chạy lại.</p>':''}${BT.miss.length?`<p class="err">Thiếu dữ liệu: ${esc(BT.miss.join('; '))}</p>`:''}${er}${btn}
  <details class="more"><summary>Xem từng mã</summary><div class="tbl"><table class="tw btw">${hd('Tài sản, kỳ hạn')}${BT.assets.map(r=>row(r,`${esc(r.name)}<br><span class="mut">${r.h}, từ ${r.from.slice(0,4)}</span>`)).join('')}</table></div></details>
  <details class="more"><summary>Giới hạn của phép thử</summary><p style="font-size:13.5px">Dùng giá đóng cửa, còn Agent thật có thể tính giữa phiên. Khoảng giá dựa trên biến động 60 ngày gần nhất, nên thường quá hẹp ngay khi khủng hoảng bắt đầu. Khoảng 32% số lần giá sẽ ra ngoài khoảng, và có thể ra rất xa.</p></details></div>`}
function agentPage(){
  if(!AG)return '<div class="panel mut">Không kết nối được AI Agent. Hãy mở app bằng <b>start.bat</b> (máy chủ cục bộ) để bật Agent.</div>';
  if(!AG.updated)return `<div class="panel mut">Agent đang khởi động và thu thập dữ liệu (${AG.status})…</div>`;
  const f=v=>v>=1000?v.toLocaleString('en-US',{maximumFractionDigits:0}):v>=10?v.toFixed(2):v.toFixed(4);
  return `<div class="grid two"><div class="panel report"><div class="ph">AI Agent · cập nhật ${tmin(AG.updated)} · tự làm mới mỗi 3 phút · ${AG.mode==='claude'?'có phân tích của Claude':'phân tích định lượng'}</div>
   <div class="rg ${AG.regime.tone}" style="font-size:16px">${AG.regime.label}</div>
   ${AG.narrative.map(p=>`<p>${p}</p>`).join('')}
   ${llmBox()}</div>
   <div class="panel"><div class="ph">Tín hiệu & thay đổi mới</div>${AG.alerts.map(a=>`<div class="al"><i class="${SEV[a.sev]}"></i><span>${a.t}</span></div>`).join('')||'<div class="mut">Không có tín hiệu đáng chú ý.</div>'}
   <div class="ph" style="margin-top:14px">Nhật ký thay đổi</div><div style="max-height:260px;overflow-y:auto">${AG.log.map(l=>`<div class="al"><i class="${SEV[l.sev]}"></i><span><span class="mut">${tmin(l.at)}</span> ${l.t0}</span></div>`).join('')||'<div class="mut">Chưa có.</div>'}</div></div></div>
  <h2>Khoảng giá có thể xảy ra</h2><div class="panel tbl"><table><tr><th>Tài sản</th><th>Giá</th>${['1 tuần','1 tháng','3 tháng'].map(h=>`<th>${h}</th>`).join('')}</tr>
   ${AG.forecasts.map(x=>`<tr><td>${x.n}</td><td>${f(x.last)}</td>${x.rows.map(r=>`<td>${f(r.lo)} – ${f(r.hi)}</td>`).join('')}</tr>`).join('')}</table>
   <div class="mut" style="font-size:12px;margin-top:8px">Khoảng này chứa giá thật khoảng 68% số lần, tính từ biến động 60 ngày gần nhất. App không đoán giá sẽ tăng hay giảm: khi chấm thử trên giá từ 2017 đến 2026, phần đoán hướng không hơn tung đồng xu nên đã bỏ.</div></div>
  ${scoreHTML(AG.scores)}
  <div id="btx">${backHTML()}</div>
  <h2>Chủ đề tin tức đang chi phối (${AG.newsCount} tin${AG.tone?`, giọng điệu ${AG.tone.label}`:''})</h2>
  <div class="grid cards" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${AG.themes.map(t=>`<div class="panel"><b>${t.name}</b> <span class="mut">· ${t.n} tin</span>${t.ex.map(e=>`<div class="mut" style="font-size:12px;margin-top:4px">${e.replace(/</g,'&lt;')}</div>`).join('')}</div>`).join('')||'<div class="panel mut">Chưa tải được tin tức.</div>'}</div>${DISC}`}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.addEventListener('click',e=>{const s=$('#sug');if(s&&!e.target.closest('.sugw'))s.hidden=true});
async function updateVerdict(){
  const el=$('#verdict');if(!el||!curAsset)return;const a=curAsset;el.innerHTML='<div class="mut">Đang phân tích dài hạn…</div>';
  if(AN[a.id]===undefined){try{AN[a.id]=analyze(a,dedupe(await candles(a,'5Y')))}catch{AN[a.id]=null}}
  if(curAsset!==a||!$('#verdict'))return;const x=AN[a.id];
  if(!x){el.innerHTML='<div class="mut">Chưa đủ dữ liệu để phân tích dài hạn.</div>';return}
  const p=v=>v==null?'–':(v*100).toFixed(0)+'%';
  el.innerHTML=`<div class="ph">Xu hướng và rủi ro · ${a.name}</div><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="tag ${x.k}" style="font-size:14px;padding:4px 14px">${x.tag}</span><span class="mut" style="font-size:12px">Quy tắc cơ học trên dữ liệu tuần 5 năm</span></div>
  <div class="mets"><div><small>1 năm</small><b class="${x.r1>=0?'up':'dn'}">${p(x.r1)}</b></div><div><small>3 năm</small><b class="${x.r3>=0?'up':'dn'}">${p(x.r3)}</b></div><div><small>Cách đỉnh 5Y</small><b class="dn">${p(x.dd)}</b></div><div><small>Biến động/năm</small><b>${p(x.vol)}</b></div><div><small>RSI tuần</small><b>${x.R.toFixed(0)}</b></div></div>
  <ul class="why">${x.why.map(w=>`<li>${w}</li>`).join('')}</ul><div class="mut" style="font-size:11px;margin-top:8px">Chỉ mang tính tham khảo, không phải lời khuyên đầu tư.</div>`}
document.addEventListener('click',e=>{const a=e.target.closest('.news a');if(a&&a.dataset.syms)a.dataset.syms.split(',').filter(Boolean).forEach(id=>bump(id,2))});
/* ============ Danh mục của tôi & Rủi ro & Chat ============ */
let PORT=[],CHAT=[],PORTRES=null,CONSENT=true;
try{PORT=JSON.parse(localStorage.fs_port||'[]');CHAT=JSON.parse(localStorage.fs_chat||'[]');CONSENT=localStorage.fs_consent!=='0'}catch{}
const savePort=()=>{try{localStorage.fs_port=JSON.stringify(PORT)}catch{}markDirty()};
const saveChat=()=>{try{localStorage.fs_chat=JSON.stringify(CHAT.slice(-30))}catch{}};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const safeUrl=u=>/^https?:\/\//i.test(u||'')?esc(u):'#';
const money=(v,cur)=>cur==='₫'?Math.round(v).toLocaleString('en-US')+' ₫':'$'+v.toLocaleString('en-US',{maximumFractionDigits:v>=100?0:2});
const vnd=v=>Math.round(v).toLocaleString('en-US')+' ₫';
function fxRate(){return SUM.USDVND?.ok?SUM.USDVND.price:26000}
async function ensureAN(a){if(AN[a.id]===undefined){try{AN[a.id]=analyze(a,dedupe(await candles(a,'5Y')))}catch{AN[a.id]=null}}return AN[a.id]}
const PK=[['vn','Cổ phiếu Việt Nam'],['us','Cổ phiếu Mỹ'],['coin','Tiền mã hóa'],['other','Khác']];
const kindOf=a=>a.g==='coin'?'coin':a.g==='vn'?'vn':a.g==='us'?'us':'other';
async function calcPortfolio(){
  const rate=fxRate(),rows=[];
  for(const e of PORT){const a=A.find(x=>x.id===e.id);if(!a)continue;let price=SUM[a.id]?.ok?SUM[a.id].price:null;
    if(price==null){await summary(a);price=SUM[a.id]?.ok?SUM[a.id].price:null}
    const f=a.cur==='₫'?1:rate,qty=e.qty||0,c0=e.cost||0,val=price==null?0:price*qty*f,cost=c0*qty*f;
    rows.push({a,e,price,val,cost,pl:price!=null&&c0>0?price/c0-1:null,f,hold:qty>0,known:qty>0&&c0>0})}
  const tot=rows.reduce((s,r)=>s+r.val,0),known=rows.filter(r=>r.known),kVal=known.reduce((s,r)=>s+r.val,0),kCost=known.reduce((s,r)=>s+r.cost,0);
  await Promise.all(rows.map(r=>ensureAN(r.a)));
  rows.forEach(r=>{r.w=tot?r.val/tot:0;r.an=AN[r.a.id];r.v=verdict(r,r.an,r.w)});
  const grp={};rows.filter(r=>r.hold).forEach(r=>{const g=r.a.g==='coin'?'Tiền mã hóa':r.a.g==='vn'?'Cổ phiếu Việt Nam':r.a.g==='us'?'Cổ phiếu Mỹ':'Khác';grp[g]=(grp[g]||0)+r.w});
  const wvol=rows.reduce((s,r)=>s+(r.an?r.an.vol*r.w:0),0),maxw=Math.max(0,...rows.map(r=>r.w));
  return{rows,tot,kVal,kCost,grp,wvol,maxw,rate,nHold:rows.filter(r=>r.hold).length,nWatch:rows.filter(r=>!r.hold).length,nUnknown:rows.filter(r=>r.hold&&!r.known).length}
}
function portInsights(P){const o=[],c=P.grp['Tiền mã hóa']||0;
  if(!P.nHold){o.push('Bạn chưa nhập số lượng nào, các mã dưới đây đang ở chế độ theo dõi. Hãy bấm ✎ để nhập số lượng và giá mua khi bạn đã nắm giữ.');return o}
  if(P.maxw>MAXW){const r=P.rows.find(x=>x.w===P.maxw);o.push(`Tập trung cao: ${r.a.name} chiếm ${(P.maxw*100).toFixed(0)}% danh mục (app cảnh báo từ 35%). Nếu riêng mã này giảm một nửa, cả danh mục giảm khoảng ${(P.maxw*50).toFixed(0)}%.`)}
  if(c>0.2)o.push(`Tiền mã hóa chiếm ${(c*100).toFixed(0)}% danh mục (app cảnh báo từ 20%): đây thường là nhóm biến động mạnh nhất.`);
  if(P.nHold<5)o.push('Danh mục ít mã nắm giữ (dưới 5): một mã xấu sẽ ảnh hưởng mạnh đến cả danh mục.');
  if(P.wvol>0.45)o.push(`Biến động bình quân gia quyền khoảng ${(P.wvol*100).toFixed(0)}%/năm: cao, các nhịp giảm 30–50% từng xảy ra ở mức biến động này.`);
  const us=P.grp['Cổ phiếu Mỹ']||0;if(us>0.3)o.push('Tỷ trọng tài sản USD lớn: lợi nhuận chịu ảnh hưởng của tỷ giá USD/VND.');
  if(P.nUnknown)o.push(`${P.nUnknown} vị thế chưa có giá mua nên chưa tính vào lãi/lỗ tổng.`);
  if(!o.length)o.push('Cấu trúc danh mục tương đối cân đối theo các tiêu chí cơ bản (tập trung, tiền mã hóa, số lượng mã).');
  return o}
function portPayload(P){return{fxUSDVND:P.rate,totalValueVND:Math.round(P.tot),plPctOfKnownPositions:P.kCost?+((P.kVal/P.kCost-1)*100).toFixed(1):null,allocation:Object.fromEntries(Object.entries(P.grp).map(([k,v])=>[k,+(v*100).toFixed(1)+'%'])),weightedVolPct:+(P.wvol*100).toFixed(0),
  holdings:P.rows.map(r=>({symbol:r.a.id,name:r.a.name,status:r.hold?'nắm giữ':'chỉ theo dõi (chưa nhập số lượng)',qty:r.e.qty||0,buyPrice:r.e.cost||null,price:r.price,plPct:r.pl==null?null:+(r.pl*100).toFixed(1),weightPct:+(r.w*100).toFixed(1),
    ret1yPct:r.an&&r.an.r1!=null?+(r.an.r1*100).toFixed(0):null,ret3yPct:r.an&&r.an.r3!=null?+(r.an.r3*100).toFixed(0):null,offHigh5yPct:r.an?+(r.an.dd*100).toFixed(0):null,volPct:r.an?+(r.an.vol*100).toFixed(0):null,rsiWeekly:r.an?Math.round(r.an.R):null,trendUp:r.an?r.an.trend:null,trangThaiGia:r.v.tag,canhBaoTapTrung:r.v.risk}))}}
async function claudeCall(body){
  try{const r=await fetch('/api/claude',{method:'POST',headers:{'x-fs':'1'},body:JSON.stringify(body)});const j=await r.json();
    if(j.ok)return{text:j.text};return{err:LLMMSG[j.err]||j.detail||'Chưa gọi được Claude.'}}
  catch{return{err:'Không kết nối được máy chủ. Hãy mở app bằng start.bat.'}}}
const plc=v=>v==null?'<span class="mut">–</span>':`<span class="${cls(v)}">${pct(v)}</span>`;
function pcard(r){return `<div class="panel pc2" style="--gc:${GC[grpOf(r.a)]||'#94A3B8'}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${r.a.name} <span class="mut">${r.a.id}</span></b><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><span class="tag ${r.v.k}">${r.v.tag}</span>${r.v.risk?`<span class="tag t-cut">⚠ ${r.v.risk}</span>`:''}</span></div>
   <div class="mets"><div><small>Giá hiện tại</small><b>${r.price==null?'–':money(r.price,r.a.cur)}</b></div><div><small>Giá mua</small><b>${r.e.cost>0?money(r.e.cost,r.a.cur):'–'}</b></div><div><small>Lãi/lỗ</small><b>${plc(r.pl)}</b></div><div><small>Tỷ trọng</small><b>${r.hold?(r.w*100).toFixed(0)+'%':'–'}</b></div></div>
   <ul class="why">${r.v.why.map(t=>`<li>${t}</li>`).join('')}</ul>
   ${r.v.lo?`<div class="mut" style="font-size:12px;margin-top:6px">Khoảng giá có thể xảy ra sau 1 tháng: ${money(r.v.lo,r.a.cur)} – ${money(r.v.hi,r.a.cur)}, khi thử trên giá cũ, khoảng này chứa giá thật khoảng 75% số lần.</div>`:''}</div>`}
const PCOL=['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef','#eb6263']; // bảng màu đã kiểm cho người mù màu
function portHTML(P){
  const hr=P.rows.filter(r=>r.hold&&r.w>0);
  const bar=hr.length?`<div class="abar">${hr.map((r,i)=>`<i style="width:${(r.w*100).toFixed(1)}%;background:${PCOL[i]||'#7d8aa8'}" title="${r.a.name} ${(r.w*100).toFixed(0)}%"></i>`).join('')}</div><div class="alg">${hr.map((r,i)=>`<span><i style="background:${PCOL[i]||'#7d8aa8'}"></i>${r.a.id} ${(r.w*100).toFixed(0)}%</span>`).join('')}</div>`:'';
  const pl=P.kCost?P.kVal/P.kCost-1:null;
  const sc=P.nHold?[['Thị trường giảm 20%',-.2],['Thị trường giảm 40%',-.4]].map(([t,d])=>{let loss=0;P.rows.forEach(r=>{const beta=r.a.g==='coin'?2:1;loss+=r.val*Math.max(-.95,d*beta)});return `${t}: danh mục có thể giảm khoảng ${vnd(-loss)} (${(loss/P.tot*100).toFixed(0)}%)`}):[];
  return `<div class="grid two"><div class="panel"><div class="ph">Tổng quan danh mục (lưu trên máy bạn)</div>
   <div class="mets"><div><small>Giá trị đang nắm giữ</small><b>${vnd(P.tot)}</b></div><div><small>Số vị thế</small><b>${P.nHold} nắm giữ · ${P.nWatch} theo dõi</b></div><div><small>Lãi/lỗ (vị thế có giá mua)</small><b>${plc(pl)}</b></div><div><small>Lãi/lỗ (₫)</small><b class="${pl==null?'':cls(pl)}">${pl==null?'–':vnd(P.kVal-P.kCost)}</b></div><div><small>Biến động/năm (ước tính)</small><b>${P.nHold?(P.wvol*100).toFixed(0)+'%':'–'}</b></div></div>${bar}
   <div class="ph" style="margin-top:12px">Nhận định về cấu trúc danh mục</div><ul class="why">${portInsights(P).map(t=>`<li>${t}</li>`).join('')}</ul>
   ${sc.length?`<div class="ph" style="margin-top:12px">Kịch bản giả định (không phải dự báo)</div><ul class="why">${sc.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}</div>
   <div class="panel" id="deep"><div class="ph">Phân tích sâu bằng Claude</div>
    <div class="mut" style="font-size:12px;margin-bottom:8px">Khi bạn bấm nút, danh mục (mã, số lượng, giá mua) cùng dữ liệu thị trường được gửi tới Claude qua gói Claude của bạn để phân tích. Dữ liệu danh mục không gửi đi nơi nào khác.</div>
    <button class="cbtn" id="deepbtn">Phân tích kỹ danh mục</button><div id="deepout" style="margin-top:10px;white-space:pre-wrap">${PORTRES?esc(PORTRES):''}</div></div></div>
  ${PK.map(([k,lab])=>{const l=P.rows.filter(r=>kindOf(r.a)===k);return l.length?`<h2>${lab} <span class="mut" style="font-size:13px">· ${l.length} mã</span></h2><div class="grid cards" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${l.map(pcard).join('')}</div>`:''}).join('')}`}
let PKIND='vn',PEDIT=-1;
const PHINT={vn:['Mã cổ phiếu VN (FPT, VNM, HPG…)','₫ cho cổ phiếu Việt Nam (gõ 98.5 sẽ hiểu là 98.500 ₫)'],us:['Mã cổ phiếu Mỹ (AAPL, NVDA, VOO…)','USD'],coin:['Mã coin (BTC, ETH, SOL, DOGE…)','USD']};
const COINS=['BTC','ETH','BNB','SOL','XRP','DOGE','ADA','AVAX','LINK','TON','DOT','TRX'];
function ptabHTML(){
  const head='<tr><th>Mã</th><th>Số lượng</th><th>Giá mua TB</th><th style="width:90px"></th></tr>';
  const sec=PK.map(([k,lab])=>{const idx=PORT.map((e,i)=>({e,i,a:A.find(x=>x.id===e.id)})).filter(x=>x.a&&kindOf(x.a)===k);if(!idx.length)return '';
    return `<div class="ptg"><div class="pgh" style="--gc:${{vn:'#d28e05',us:'#338ced',coin:'#e76624',other:'#94A3B8'}[k]}"><i></i>${lab}<small>${idx.length} mã</small></div><table>${head}${idx.map(({e,i,a})=>{
      if(i===PEDIT)return `<tr><td>${a.name} <span class="mut">${a.id}</span></td><td><input class="ed" id="eq" type="number" step="any" value="${e.qty||''}" placeholder="0"></td><td><input class="ed" id="ec" type="number" step="any" value="${e.cost||''}" placeholder="0"></td><td><button class="rm on" data-save="${i}" title="Lưu">✓</button><button class="rm on" data-cancel="1" title="Hủy">✕</button></td></tr>`;
      return `<tr><td>${a.name} <span class="mut">${a.id}</span></td><td>${e.qty>0?e.qty:'<span class="mut">0 (theo dõi)</span>'}</td><td>${e.cost>0?money(e.cost,a.cur):'<span class="mut">–</span>'}</td><td><button class="rm on" data-edit="${i}" title="Sửa số lượng và giá mua">✎</button><button class="rm on" data-del="${i}" title="Xóa">✕</button></td></tr>`}).join('')}</table></div>`}).join('');
  return sec||'<div class="mut" style="padding:10px 0">Chưa có mã nào. Chọn loại tài sản ở trên rồi thêm mã bạn nắm giữ hoặc muốn theo dõi.</div>'}
/* Sau mỗi trạng thái, giá từng ra sao (lib/advice.js) */
let AD=null,ADRUN=false;
async function loadAdv(run){if(ADRUN)return;ADRUN=!!run;if(run&&$('#adv'))$('#adv').innerHTML=advHTML();const r=await gil('advice',{run:!!run});ADRUN=false;AD=r.ok?r:{...AD,err:r.err};if($('#adv'))$('#adv').innerHTML=advHTML()}
const VADV={wait:['na','Chưa đủ dữ liệu'],same:['info','Không khác bình thường'],higher:['mid','Cao hơn bình thường'],lower:['mid','Thấp hơn bình thường']},GADV={vn:'Việt Nam',us:'Mỹ',asia:'Hàn, Nhật',coin:'Tiền mã hóa'};
function advHTML(){const T='<h2>Trạng thái có báo trước giá không?</h2>',t=AD&&AD.table,btn=`<button class="cbtn" data-fn="loadAdv" ${ADRUN?'disabled':''}>${ADRUN?'Đang chạy, khoảng 10 giây…':t?'Chạy lại':'Chạy thử trên giá cũ'}</button>`,er=AD&&AD.err?`<p class="err">${esc(AD.err)}</p>`:'';
  if(!t)return `${T}<div class="panel"><p style="margin-top:0">Xem sau mỗi trạng thái, giá từng đi thế nào trong tối đa 20 năm qua. Mỗi tuần chỉ được thấy giá đến tuần đó. Danh mục của bạn không được dùng tới.</p>${btn}${er}</div>`;
  const d=AD.dca.all,df=t.filter(r=>r.verdict==='higher'||r.verdict==='lower'),
   hd='<tr><th>Trạng thái</th><th class="num">Sau đó giá cao hơn</th><th class="num">Bình thường</th><th class="num">Giảm sâu nhất</th><th class="num">Bình thường</th><th>So với bình thường</th></tr>',
   row=(r,n)=>`<tr><td>${n}<br><span class="mut">${nf(r.n,0)} tuần, ${r.ids} mã</span></td><td class="num"><b>${p0(r.up)}</b></td><td class="num">${p0(r.up0)}</td><td class="num">${p0(r.dd)}</td><td class="num">${p0(r.dd0)}</td><td>${badge(...VADV[r.verdict])}</td></tr>`,
   tb=l=>`<div class="tbl"><table class="tw btw">${hd}${l.map(x=>row(...x)).join('')}</table></div>`,of=h=>t.filter(r=>r.h===h).map(r=>[r,esc(r.tag)]);
  return `${T}<div class="panel"><p style="margin-top:0"><b>${df.length?`${df.length} trên ${t.length} phép thử cho kết quả khác mức bình thường của chính mã đó.`:'Chưa thấy trạng thái nào báo trước giá.'}</b> ${df.length?'Một, hai kết quả nổi bật có thể do may rủi.':'Sau mọi trạng thái, kết quả không khác rõ mức bình thường của chính mã đó.'}</p>
  <div class="ph">Sau 12 tháng</div>${tb(of('12 tháng'))}
  <p class="mut" style="font-size:12.5px;margin:8px 0">"Bình thường" là kết quả trung bình của chính các mã đó, bất kể trạng thái. ${AD.count} mã, từ ${dvn(AD.from)}; cổ phiếu Việt Nam từ ${dvn(AD.vnFrom)}. Chạy ngày ${new Date(AD.at).toLocaleDateString('vi-VN')}.</p>
  ${AD.stale?'<p class="err">Quy tắc đã đổi từ lần chạy này. Hãy chạy lại.</p>':''}${AD.miss.length?`<p class="err">Thiếu dữ liệu: ${esc(AD.miss.join('; '))}</p>`:''}${er}${btn}
  <details class="more"><summary>Sau 3 tháng</summary>${tb(of('3 tháng'))}</details>
  <details class="more"><summary>Theo thị trường</summary>${['3 tháng','12 tháng'].map(h=>`<div class="ph" style="margin-top:12px">Sau ${h}</div>${tb(AD.groups.filter(g=>g.h===h).map(g=>[g,`${GADV[g.g]}: ${g.trend?'xu hướng lên':'xu hướng yếu'}`]))}`).join('')}</details>
  <details class="more"><summary>Canh xu hướng so với mua đều</summary><p style="font-size:13.5px">Cùng số tiền góp mỗi 4 tuần. "Canh xu hướng" chỉ mua khi giá trên trung bình 40 tuần, lúc khác giữ tiền chờ. Cách này có tiền cuối kỳ nhiều hơn ở ${d.win} trên ${d.n} mã.</p><div class="tbl"><table class="tw btw"><tr><th>Nhóm</th><th class="num">Số mã</th><th class="num">Canh xu hướng hơn</th><th class="num">Tiền cuối kỳ so với mua đều</th><th class="num">Giảm sâu nhất, mua đều</th><th class="num">Giảm sâu nhất, canh xu hướng</th></tr>${[...AD.dca.by.map(x=>[GADV[x.g],x]),['Tất cả',d]].map(([n,x])=>`<tr><td>${n}</td><td class="num">${x.n}</td><td class="num">${x.win}</td><td class="num">${x.med>=1?'+':'−'}${p0(Math.abs(x.med-1),1)}</td><td class="num">${p0(x.dd)}</td><td class="num">${p0(x.ddRule)}</td></tr>`).join('')}</table></div><p class="mut" style="font-size:12.5px">Lấy kết quả giữa của các mã. Tiền chờ không tính lãi. Chưa tính cổ tức và phí.</p></details>
  <details class="more"><summary>Giới hạn của phép thử</summary><p style="font-size:13.5px">Chỉ gồm các mã còn giao dịch đến nay; mã đã sụp đổ không có mặt, nên kết quả sau khi giảm sâu trông tốt hơn thực tế. "Không khác bình thường" nghĩa là chưa thấy bằng chứng, không phải đã chứng minh vô ích. Cổ phiếu Việt Nam chưa đủ số năm để kết luận riêng ở kỳ 12 tháng.</p></details></div>`}
async function renderPort(){
  V.innerHTML=`<div class="pghead"><h1>Danh mục & Rủi ro</h1><p>Nhập tài sản bạn nắm giữ (hoặc chỉ mã muốn theo dõi). App mô tả xu hướng, rủi ro và cảnh báo khi một mã chiếm quá nhiều; không khuyên mua hay bán.</p></div><div><div>
   <div class="panel"><div class="ph">Thêm vào danh mục</div>
    <div class="seg" id="pk" style="margin-bottom:10px">${[['vn','Cổ phiếu VN'],['us','Cổ phiếu Mỹ'],['coin','Coin']].map(([k,v])=>`<button data-k="${k}" class="${k===PKIND?'on':''}">${v}</button>`).join('')}</div>
    <div class="bar"><input id="pin" placeholder="${PHINT[PKIND][0]}" style="min-width:210px"><input id="pq" type="number" step="any" placeholder="Số lượng (tùy chọn)" style="min-width:170px;width:175px"><input id="pc" type="number" step="any" placeholder="Giá mua TB (tùy chọn)" style="min-width:185px;width:190px"><button class="pri" id="padd">＋ Thêm</button><span id="pmsg" class="mut"></span></div>
    <div id="coinchips" class="chips" style="margin:2px 0 6px;${PKIND==='coin'?'':'display:none'}">${COINS.map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div>
    <div class="mut" style="font-size:12px">Số lượng và giá mua có thể để trống: mã sẽ được theo dõi và phân tích, tính là 0 cho đến khi bạn bấm ✎ để nhập. Đơn vị giá: ${PHINT[PKIND][1]}. Danh mục chỉ lưu trên máy bạn.</div></div>
   <div class="panel" style="margin-top:12px"><div class="ph">Danh mục đang nắm giữ</div><div id="ptabw">${ptabHTML()}</div></div>
   <div id="pbody" style="margin-top:12px">${PORT.length?'<div class="panel mut">Đang phân tích danh mục…</div>':''}</div><div id="adv">${advHTML()}</div></div></div>`;
  if(!AD)loadAdv();
  $('#pk').onclick=e=>{const k=e.target.dataset.k;if(!k)return;PKIND=k;[...$('#pk').children].forEach(b=>b.classList.toggle('on',b.dataset.k===k));$('#pin').placeholder=PHINT[k][0];$('#coinchips').style.display=k==='coin'?'':'none';$('#pin').focus()};
  $('#coinchips').onclick=e=>{const c=e.target.dataset.c;if(c){$('#pin').value=c;$('#pq').focus()}};
  $('#padd').onclick=portAdd;$('#pin').onkeydown=e=>{if(e.key==='Enter')$('#pq').focus()};$('#pq').onkeydown=e=>{if(e.key==='Enter')$('#pc').focus()};$('#pc').onkeydown=e=>{if(e.key==='Enter')portAdd()};
  $('#ptabw').onclick=e=>{const t=e.target;
    if(t.dataset.del!==undefined){PORT.splice(+t.dataset.del,1);savePort();renderPort()}
    else if(t.dataset.edit!==undefined){PEDIT=+t.dataset.edit;$('#ptabw').innerHTML=ptabHTML()}
    else if(t.dataset.cancel){PEDIT=-1;$('#ptabw').innerHTML=ptabHTML()}
    else if(t.dataset.save!==undefined){const i=+t.dataset.save,e0=PORT[i],a=A.find(x=>x.id===e0.id);let q=parseFloat($('#eq').value),c=parseFloat($('#ec').value);q=q>0?q:0;c=c>0?c:0;if(a&&a.cur==='₫'&&c>0&&c<1000)c*=1000;e0.qty=q;e0.cost=c;PEDIT=-1;savePort();renderPort()}};
  if(!PORT.length)return;
  const P=await calcPortfolio();zaloPush(P);if(tab!=='port')return;window.__P=P;$('#pbody').innerHTML=portHTML(P);
  $('#deepbtn').onclick=async()=>{const b=$('#deepbtn'),o=$('#deepout');b.disabled=true;o.textContent='Claude đang phân tích danh mục, có thể mất 1–3 phút…';
    const r=await claudeCall({kind:'portfolio',portfolio:portPayload(P)});b.disabled=false;if(r.text){PORTRES=r.text;o.textContent=r.text}else{o.innerHTML=`<div class="err">${esc(r.err)}</div>`}};
}
async function portAdd(){
  const sym=$('#pin').value.trim(),m=$('#pmsg');let qty=parseFloat($('#pq').value),cost=parseFloat($('#pc').value);qty=qty>0?qty:0;cost=cost>0?cost:0;
  if(!sym){m.textContent='Nhập mã cần thêm.';return}
  m.textContent='Đang tìm mã…';const a=await resolveSymbol(sym,null,true,PKIND);if(!a){m.textContent='Không tìm thấy mã “'+sym+'” trong nhóm này.';return}
  if(a.cur==='₫'&&cost>0&&cost<1000)cost*=1000;
  const ex=PORT.find(x=>x.id===a.id);if(ex){if(qty>0){const q=(ex.qty||0)+qty;ex.cost=cost>0?(((ex.cost||0)*(ex.qty||0))+cost*qty)/q:ex.cost;ex.qty=q}}else PORT.push({id:a.id,qty,cost});
  bump(a.id,3);saveWL();savePort();syncProfile();renderPort()}
/* ============ Thiên nga đen & Thao túng ============ */


let ZS=null;
async function zcall(path,body){try{const r=await fetch('/api/zalo/'+path,{method:body===undefined?'GET':'POST',headers:{'x-fs':'1','content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});const j=await r.json();if(j.status)ZS=j.status;else if(body===undefined&&j.hasToken!==undefined)ZS=j;return j}catch{return{ok:false,err:'Không kết nối được máy chủ. Hãy mở app bằng start.bat.'}}}
async function zaloPush(P){if(!ZS||!ZS.linked||!(ZS.holdings>=1)||!P||!P.rows.length)return;
  await zcall('portfolio',{items:P.rows.map(r=>({id:r.a.id,name:r.a.name,tag:r.v.tag+(r.v.risk?'; tập trung cao':''),pl:ZS.holdings>=2?r.pl:null})),total:ZS.holdings>=2&&P.kCost?P.kVal/P.kCost-1:null})}
async function zaloAuto(){await zcall('status').catch(()=>{});if(ZS&&ZS.holdings>=1&&PORT.length){try{await zaloPush(await calcPortfolio())}catch{}}}
function zaloHTML(){const s=ZS||{};const q=s.count!=null?`${s.count}/${s.cap}`:'–';
 return `<div class="pghead"><h1>Thông báo qua Zalo</h1><p>Bot gửi bản tin buổi sáng, cảnh báo biến động lớn và bài học đến Zalo của bạn, để bạn không phải mở app liên tục.</p></div>
 <div class="panel" style="border-top:3px solid var(--acc)"><div class="ph">Trạng thái</div>
  <p style="margin:.3em 0">${s.linked?'<span class="zok">✔ Đã kết nối Zalo.</span>':s.hasToken?'<span class="zer">Đã lưu token, chưa liên kết tài khoản Zalo. Làm bước 3 bên dưới.</span>':'Chưa thiết lập.'} ${s.lastErr?`<br><span class="zer">Lỗi gần nhất: ${esc(s.lastErr)}</span>`:''}</p>
  <div class="mut" style="font-size:12.5px">Tin đã gửi tháng này: ${q} (gói miễn phí của Zalo cho phép 3.000 tin/tháng; app tự dừng ở 2.400). ${s.lastSend?'Lần gửi gần nhất: '+new Date(s.lastSend).toLocaleString('vi-VN')+'.':''}</div></div>
 <div class="panel" style="margin-top:12px"><div class="ph">Cách thiết lập (khoảng 3 phút, miễn phí)</div>
  <ol class="zst" style="margin:6px 0 0 18px">
   <li><b>Tạo bot:</b> mở Zalo trên điện thoại, tìm tài khoản <b>Zalo Bot Manager</b>, vào chat, chọn <b>Tạo bot</b>, đặt tên bắt đầu bằng chữ "Bot" (ví dụ <i>Bot Tài chính</i>), bấm <b>Tạo Bot</b>. Zalo sẽ nhắn cho bạn một tin chứa <b>Bot Token</b>.</li>
   <li><b>Dán token</b> vào ô dưới đây rồi bấm Lưu. Token chỉ lưu trong thư mục riêng trên máy tính này, không gửi cho ai ngoài Zalo.
    <div class="zrow"><input id="ztk" type="password" placeholder="${s.hasToken?'Đã lưu '+esc(s.tokenHint)+' (dán token mới để thay)':'Dán Bot Token vào đây'}" style="min-width:320px" autocomplete="off"><button class="cbtn" id="zsave">Lưu token</button></div></li>
   <li><b>Liên kết:</b> trong Zalo, mở bot vừa tạo và nhắn "Xin chào". Rồi bấm <button class="cbtn" id="zlink" ${s.hasToken?'':'disabled'}>Lấy mã chat</button></li>
   <li><b>Thử:</b> <button class="cbtn" id="ztest" ${s.linked?'':'disabled'}>Gửi tin thử</button> <span id="zmsg" class="mut"></span></li></ol></div>
 <div class="panel" style="margin-top:12px"><div class="ph">Nội dung và thời gian</div>
  <div class="zrow"><label><input type="checkbox" id="zen" ${s.enabled!==false?'checked':''}> Bật gửi thông báo</label></div>
  <div class="zrow"><label><input type="checkbox" id="zdg" ${s.digest!==false?'checked':''}> Bản tin mỗi ngày lúc</label><input id="zdt" type="time" value="${s.digestTime||'07:30'}"><span class="mut">gồm thị trường, các mã bạn theo dõi và một bài học</span></div>
  <div class="zrow"><label><input type="checkbox" id="zls" ${s.lesson!==false?'checked':''}> Kèm bài học trong bản tin</label></div>
  <div class="zrow"><label><input type="checkbox" id="zal" ${s.alerts!==false?'checked':''}> Cảnh báo khi mã bạn theo dõi biến động rất lớn hoặc GIL có cảnh báo nghiêm trọng, tối đa</label><input id="zam" type="number" min="0" max="8" value="${s.alertMax==null?4:s.alertMax}" style="width:60px"><span class="mut">tin mỗi ngày</span></div>
  <div class="zrow"><span>Giờ yên lặng (không gửi cảnh báo): từ</span><input id="zq1" type="number" min="0" max="23" value="${s.quietStart==null?22:s.quietStart}" style="width:60px"><span>giờ đến</span><input id="zq2" type="number" min="0" max="23" value="${s.quietEnd==null?7:s.quietEnd}" style="width:60px"><span>giờ</span></div>
  <div class="zrow"><b>Thông tin danh mục gửi qua Zalo:</b> <select id="zh"><option value="0" ${!s.holdings?'selected':''}>Không gửi (mặc định)</option><option value="1" ${s.holdings===1?'selected':''}>Chỉ tên mã và trạng thái giá</option><option value="2" ${s.holdings===2?'selected':''}>Thêm % lãi/lỗ so với giá mua</option></select></div>
  <div class="mut" style="font-size:12.5px">Số lượng và giá trị tiền của danh mục không bao giờ được gửi. Nếu bật, tên mã (và % lãi/lỗ nếu chọn mức 2) sẽ đi qua máy chủ của Zalo. Khi bật, báo trạng thái đổi chỉ hoạt động khi bạn đã mở app gần đây để app tính lại.</div>
  <div class="zrow"><button class="cbtn" id="zsv">Lưu cài đặt</button><button class="cbtn" id="zdc" style="background:#3b1d2a">Ngắt kết nối và xóa token</button></div></div>
 <div class="panel" style="margin-top:12px"><div class="ph">Khi máy tính tắt thì sao?</div>
  <p style="margin:.3em 0;font-size:13.5px">App chạy ngay trên máy tính của bạn, nên bot chỉ gửi được khi máy đang bật và cửa sổ server (start.bat) đang chạy, không cần mở trình duyệt. Máy tắt hoặc ngủ thì bot im lặng, không có tin nào bị gửi bù theo từng giờ. Khi máy bật lại, nếu hôm nay chưa gửi bản tin và chưa quá giờ yên lặng, bot gửi bản tin đó kèm ghi chú "gửi muộn".</p>
  <p style="margin:.3em 0;font-size:13.5px">Muốn tự chạy khi bật máy mà khỏi bấm gì: bấm đúp file <b>cai-tu-khoi-dong.bat</b> trong thư mục app (gỡ bằng <b>go-tu-khoi-dong.bat</b>). Máy vẫn phải bật và không ở chế độ ngủ.</p></div>${DISC}`}
async function zaloRender(){if(!ZS)await zcall('status');if(tab!=='zalo')return;V.innerHTML=zaloHTML();const msg=t=>{const m=$('#zmsg');if(m)m.textContent=t};
 $('#zsave').onclick=async()=>{const t=$('#ztk').value.trim();if(!t)return msg('Hãy dán token trước.');const r=await zcall('config',{token:t});if(!r.ok)return msg(r.err);zaloRender()};
 $('#zlink').onclick=async()=>{msg('Đang đợi tin nhắn của bạn, tối đa 20 giây…');const r=await zcall('link',{});if(r.ok)zaloRender();else msg(r.err)};
 $('#ztest').onclick=async()=>{msg('Đang gửi…');const r=await zcall('test',{});msg(r.ok?'Đã gửi. Hãy kiểm tra Zalo.':r.err)};
 $('#zsv').onclick=async()=>{const r=await zcall('config',{enabled:$('#zen').checked,digest:$('#zdg').checked,digestTime:$('#zdt').value,lesson:$('#zls').checked,alerts:$('#zal').checked,alertMax:+$('#zam').value,quietStart:+$('#zq1').value,quietEnd:+$('#zq2').value,holdings:+$('#zh').value});
  const b=$('#zsv');b.textContent=r.ok?'Đã lưu ✓':'Lỗi';setTimeout(()=>{b.textContent='Lưu cài đặt'},1800);if(r.ok&&ZS.holdings>=1)zaloAuto()};
 $('#zdc').onclick=async()=>{if(confirm('Xóa token và ngắt kết nối bot Zalo?')){await zcall('disconnect',{});zaloRender()}};
 }
let PWRES='';
function powerNews(){const re=/\b(fed|fomc|powell|warsh|ecb|boj|pboc|central bank|rate (hike|cut)|interest rate|tariff)\b|lãi suất|ngân hàng nhà nước|nhnn|tỷ giá|thống đốc|khối ngoại|nâng hạng|trái phiếu chính phủ|tín dụng/i;
  const a=(AG&&AG.power&&AG.power.news||[]).map(n=>({t:n.t,src:n.src}));const b=NEWS.filter(n=>re.test(n.t)).map(n=>({t:n.t,src:n.src,l:n.l,d:n.d}));
  const seen=new Set(),o=[];[...b,...a].forEach(n=>{const k=n.t.slice(0,50);if(!seen.has(k)){seen.add(k);o.push(n)}});return o.slice(0,12)}
function powerHTML(p){return `<article class="panel pw" id="pw-${p.id}" style="--gc:${p.color}"><h3>${esc(p.name)}</h3><div class="hl">${esc(p.headline)}</div>
  <div class="pwh">Đã xảy ra (có ngày và nguồn)</div>${p.facts.map(([d,t,s])=>`<div class="pwf"><b>${esc(d)}</b><span>${esc(t)}<i>Nguồn: ${esc(s)}</i></span></div>`).join('')}
  ${p.note?`<div class="stn">${esc(p.note)}</div>`:''}
  <div class="pwc"><div><div class="pwh">Mục tiêu họ tự nêu và suy luận</div><div class="mut" style="font-size:13px">${esc(p.aims)}</div><div class="pwinf">${esc(p.infer)}</div></div>
  <div><div class="pwh">Kịch bản tiếp theo (xác suất do Claude ước lượng)</div>${p.scenarios.map(([n,pr,y,x])=>`<div class="pws"><b>${esc(n)}</b> <span class="mut">· ${pr}%</span><div class="pb"><span style="width:${pr}%"></span></div><small>Xác nhận nếu: ${esc(y)}</small><small>Bác bỏ nếu: ${esc(x)}</small></div>`).join('')}</div></div>
  <div class="pwi"><b>Ý nghĩa với danh mục dài hạn của bạn</b><br>${esc(p.impact)}</div></article>`}
function powerRender(){const nw=powerNews(),pa=AG&&AG.power;
  V.innerHTML=`<div class="pghead"><h1>Động thái các thế lực</h1><p>Chính phủ, ngân hàng trung ương và quỹ lớn đang làm gì, có thể làm gì tiếp, và điều đó tác động thế nào đến bạn.</p></div>
  <div class="panel" style="border-top:3px solid var(--acc)"><div class="ph">Cập nhật</div>
   <p style="margin:.3em 0">Dữ liệu nền được nghiên cứu ngày <b>${POWER.asofLabel}</b>. ${pa&&pa.briefAt?`Bản tóm tắt tự động gần nhất của AI Agent: ${new Date(pa.briefAt).toLocaleString('vi-VN')}.`:'Chưa có bản tóm tắt tự động từ Claude (cần đăng nhập Claude Code trên máy).'}</p>
   <p class="mut" style="font-size:13px;margin:.3em 0">${esc(POWER.intro)}</p><ul class="mut" style="font-size:12.5px;margin:6px 0 0 18px">${POWER.reading.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>
  <h2>Tin mới liên quan (agent đọc và lọc)</h2><div class="panel">${nw.length?`<div class="news">${nw.map(n=>`${n.l?`<a href="${safeUrl(n.l)}" target="_blank" rel="noopener">`:'<a>'}${esc(n.t)}<small>${esc(n.src)}${n.d?' · '+ago(n.d):''}</small></a>`).join('')}</div>`:'<div class="mut">Chưa có tin phù hợp.</div>'}
   ${pa&&pa.brief?`<div class="pwi" style="--gc:var(--acc)"><b>Tóm tắt của AI Agent (Claude)</b><div style="white-space:pre-wrap;margin-top:4px">${esc(pa.brief)}</div></div>`:''}
   <div style="margin-top:10px"><button class="cbtn" id="pwbtn" ${nw.length?'':'disabled'}>Cập nhật phân tích từ tin mới (Claude)</button></div><div id="pwout" style="margin-top:10px;white-space:pre-wrap">${esc(PWRES)}</div></div>
  <h2>Từng thế lực</h2><div class="pwg">${POWER.players.map(powerHTML).join('')}</div>${DISC}`;
  $('#pwbtn').onclick=async()=>{const b=$('#pwbtn'),o=$('#pwout');b.disabled=true;o.textContent='Claude đang đọc tin và phân tích, có thể mất 1–2 phút…';
    const r=await claudeCall({kind:'power',headlines:nw.map(n=>n.t+' ('+n.src+')')});b.disabled=false;if(r.text){PWRES=r.text;o.textContent=r.text}else o.innerHTML=`<div class="err">${esc(r.err)}</div>`}}
let SWF='all',SWQ='';
const SWKEY=/thao túng|trục lợi|thổi giá|đội lái|lừa đảo|gian lận|sai phạm|khởi tố|truy tố|bị bắt|vỡ nợ|phá sản|sụp đổ|bong bóng|rút tiền hàng loạt|ponzi|fraud|manipulat|insider trading|spoof|indict|charged|collapse|bubble|bank run|default|bankrupt|scandal|crackdown|sec charges/i;
function swanNews(){return NEWS.filter(n=>SWKEY.test(n.t)).slice(0,10)}
function swanEntries(){return SWAN.entries.filter(e=>(SWF==='all'||e.status===SWF)&&(!SWQ||(e.title+' '+e.what+' '+e.evidence+' '+e.cat+' '+e.year).toLowerCase().includes(SWQ))).sort((a,b)=>b.year-a.year)}
function storyHTML(id){const s=typeof STORIES!=='undefined'&&STORIES[id];if(!s)return '';
  return `<details class="stb"><summary>Đọc câu chuyện đầy đủ</summary><div class="stk">${esc(s.hook)}</div>${s.parts.map(([t,p])=>`<div class="stp"><h4>${esc(t)}</h4><p>${esc(p)}</p></div>`).join('')}<div class="stn">${esc(s.note)}</div></details>`}
function swanCards(){const l=swanEntries();return l.length?l.map(e=>`<article class="panel sw sw-${e.status}"><div class="swh"><span class="sb2 sb-${e.status}">${SWAN.statusLabel[e.status]}</span><span class="mut">${e.year?e.year:'Quan điểm chung'} · ${e.cat}</span></div>
  <h3>${esc(e.title)}</h3><p>${esc(e.what)}</p>
  <div class="swb"><b>Căn cứ</b><span>${esc(e.evidence)}</span></div>
  <div class="swb"><b>Nguồn</b><span>${e.sources.map(s=>`<i>${esc(s)}</i>`).join('')}</span></div>
  <div class="swl"><b>Bài học cho nhà đầu tư dài hạn</b>${esc(e.lesson)}</div>${storyHTML(e.id)}</article>`).join(''):'<div class="panel mut">Không có mục nào khớp bộ lọc.</div>'}
function swanRender(){
  const nw=swanNews();
  V.innerHTML=`<div class="pghead"><h1>Thiên nga đen & Thao túng thị trường</h1><p>Những biến cố bất ngờ và các vụ thao túng, gian lận được kể lại qua hồi ký, sách và hồ sơ chính thức, cùng bài học cho người đầu tư dài hạn.</p></div>
  <div class="grid two" style="grid-template-columns:1fr 1fr"><div class="panel"><div class="ph">Thiên nga đen là gì?</div><p style="margin:.3em 0">Theo Nassim Taleb ("The Black Swan", 2007), một thiên nga đen có ba đặc điểm: (1) nằm ngoài kỳ vọng thông thường, (2) tác động cực lớn, (3) sau khi xảy ra, người ta lý giải như thể có thể dự đoán được. Vì không dự đoán được, cách phòng thủ là cấu trúc: không dùng đòn bẩy quá mức, giữ tiền mặt, đa dạng hóa thật sự và giữ phần tài sản rủi ro ở tỷ trọng nhỏ.</p></div>
   <div class="panel"><div class="ph">Cách đọc mức xác thực</div>${['proven','disputed','unproven'].map(s=>`<div class="swb" style="grid-template-columns:200px 1fr"><span class="sb2 sb-${s}">${SWAN.statusLabel[s]}</span><span>${SWAN.statusNote[s]}</span></div>`).join('')}<div class="mut" style="font-size:12px;margin-top:8px">Trang này chỉ nêu sự việc đã được tòa án hoặc cơ quan quản lý xác nhận ở mục "đã được chứng minh". Với các mục còn lại, nội dung là quan điểm hoặc giả thuyết, không phải kết luận về hành vi của bất kỳ ai.</div></div></div>
  <h2>Chín nguyên tắc rút ra</h2><div class="grid cards" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))">${SWAN.meta.map(([t,d],i)=>`<div class="panel kpi" style="--gc:${['#6C8CFF','#F5B544','#22D3EE','#F472B6','#FB923C','#A78BFA','#E879F9','#38BDF8','#CBD5E1'][i]}"><div class="ph">Nguyên tắc ${i+1}</div><b>${esc(t)}</b><div class="mut" style="font-size:13px;margin-top:4px">${esc(d)}</div></div>`).join('')}</div>
  <h2>Cập nhật mới từ tin tức</h2><div class="panel"><div class="mut" style="font-size:12px;margin-bottom:8px">Tin có từ khóa gian lận, thao túng, sụp đổ, bong bóng… từ các nguồn tin của app. Đây là tin, chưa phải kết luận: nhiều vụ mới ở mức bị cáo buộc hoặc đang điều tra.</div>
   ${nw.length?`<div class="news">${nw.map(n=>`<a href="${safeUrl(n.l)}" target="_blank" rel="noopener">${esc(n.t)}<small>${n.src} · ${ago(n.d)}</small></a>`).join('')}</div>`:'<div class="mut">Chưa có tin phù hợp (hoặc chưa tải được tin).</div>'}
   <div style="margin-top:10px"><button class="cbtn" id="swbtn" ${nw.length?'':'disabled'}>Rút bài học từ tin mới (Claude)</button></div><div id="swout" style="margin-top:10px;white-space:pre-wrap"></div></div>
  <h2>Hồ sơ các vụ việc</h2><div class="bar"><div class="seg" id="swf">${[['all','Tất cả'],['proven','Đã chứng minh'],['disputed','Còn tranh cãi'],['unproven','Giả thuyết']].map(([k,v])=>`<button data-f="${k}" class="${k===SWF?'on':''}">${v}</button>`).join('')}</div><input id="swq" placeholder="Tìm: Enron, thao túng, Libor, FTX…" value="${esc(SWQ)}"></div>
  <div class="swg" id="swc">${swanCards()}</div>${DISC}`;
  $('#swf').onclick=e=>{const f=e.target.dataset.f;if(!f)return;SWF=f;[...$('#swf').children].forEach(b=>b.classList.toggle('on',b.dataset.f===f));$('#swc').innerHTML=swanCards()};
  $('#swq').oninput=e=>{SWQ=e.target.value.trim().toLowerCase();$('#swc').innerHTML=swanCards()};
  $('#swbtn').onclick=async()=>{const b=$('#swbtn'),o=$('#swout');b.disabled=true;o.textContent='Claude đang đọc và phân tích tin, có thể mất 1–2 phút…';
    const r=await claudeCall({kind:'swan',headlines:nw.map(n=>n.t+' ('+n.src+')')});b.disabled=false;if(r.text)o.textContent=r.text;else o.innerHTML=`<div class="err">${esc(r.err)}</div>`}
}
