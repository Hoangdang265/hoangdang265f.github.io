/* Hiểu lệnh tiếng Việt ngay trong app, không cần Claude. Hàm thuần: chữ vào, việc cần làm ra; không chắc thì trả null để chuyển cho Claude. */
const foldVi=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function numVi(s,u){let t=String(s).replace(/[.,]$/,'');t=/^\d{1,3}([.,]\d{3})+$/.test(t)?t.replace(/[.,]/g,''):t.replace(',','.');const n=parseFloat(t),k={k:1e3,nghin:1e3,ngan:1e3,trieu:1e6,tr:1e6,cu:1e6,ty:1e9,ti:1e9}[u]||1;return isFinite(n)?n*k:null}
const NUMP='(\\d[\\d.,]*)\\s*(k|nghin|ngan|trieu|tr|cu|ty|ti)?(?:\\s*(?:dong|vnd|usd|d|\\$))?';
const DOWN=/^(giam|mat|roi|sap|lao doc|xuong|mat gia)$/;
/* env.find(chữ) trả {id} hoặc null; env.tab(chữ) trả khóa màn hình hoặc null */
function parseCmd(text,env){const f=foldVi(text).replace(/\s+/g,' ').trim().replace(/[?!.]+$/,'').trim();let m;const R=(p)=>new RegExp('^(?:hay |giup toi |lam on |cho toi )?'+p+'$');
  if(/^(huong dan|giup toi|giup|tro giup|ban lam duoc (nhung )?gi|help)$/.test(f))return{type:'help'};
  if(/^(hom nay )?(co gi( (can|dang|moi|quan trong|dac biet|hay|khong).*)?|tom tat( .*)?|tinh hinh( .*)?)$/.test(f)&&f.length<45)return{type:'brief'};
  if(/^(xem )?(danh muc( cua (toi|minh))?( (the nao|ra sao|hien tai|bao nhieu))?|(toi |minh )?(dang )?(lai lo|lai hay lo)( bao nhieu| the nao| ra sao)?)( roi)?$/.test(f)&&!/^xem danh muc$/.test(f))return{type:'portbrief'};
  if(/^(lam moi|cap nhat gia|tai lai)( so lieu| gia)?$/.test(f))return{type:'refresh'};
  if(m=f.match(R('(tat|bat) hieu ung.*')))return{type:'fx',on:m[1]==='bat'};
  if(m=f.match(R('(?:bao|canh bao|nhac|canh)(?: cho)?(?: toi| minh)? (?:khi|neu) (?:gia )?(.+?) (giam xuong duoi|xuong duoi|giam xuong|giam duoi|duoi|thap hon|tang len tren|len tren|tang len|vuot qua|vuot|tren|cao hon|len|xuong)(?: muc| moc)? '+NUMP)))return{type:'alert',symbol:m[1],op:/duoi|xuong|thap/.test(m[2])?'<':'>',price:numVi(m[3],m[4])};
  if(m=f.match(R('(?:toi |minh )?(?:vua |da )?ban (het|'+NUMP+')(?: co phieu| cp| ma| dong)? ([a-z0-9&.-]+)(?: .*)?')))return{type:'sold',symbol:m[4],qty:m[1]==='het'?'all':numVi(m[2],m[3])};
  if((m=f.match(R('(?:toi |minh )?(?:vua |da )?(?:them|ghi|nhap|mua)(?: vao danh muc)? '+NUMP+' (?:co phieu |cp |ma |dong )?([a-z0-9&.-]+)(?: vao danh muc)?(?:,? (?:voi )?gia(?: mua)?(?: trung binh| tb)? '+NUMP+')?(?: vao danh muc)?')))&&!/^(gia|co|cp|trieu)$/.test(m[3]))return{type:'port_add',symbol:m[3],qty:numVi(m[1],m[2]),cost:m[4]?numVi(m[4],m[5]):0};
  if(m=f.match(R('(?:toi |minh )?(?:vua |da )?(?:them|ghi|nhap|mua)(?: vao danh muc)?(?: ma| co phieu| cp)? ([a-z0-9&.-]+) '+NUMP+'(?: co phieu| cp| co)?(?:,? (?:voi )?gia(?: mua)?(?: trung binh| tb)? '+NUMP+')?(?: vao danh muc)?')))return{type:'port_add',symbol:m[1],qty:numVi(m[2],m[3]),cost:m[4]?numVi(m[4],m[5]):0};
  if(m=f.match(R('(?:theo doi|them)(?: ma| co phieu)? ([a-z0-9&. -]{2,24}?)(?: vao (?:danh sach|theo doi|danh sach theo doi))?')))if(!m[1].includes(' ')||env.find(m[1]))return{type:'watch_add',symbol:m[1]};
  if(m=f.match(R('(?:xoa|bo|go)(?: theo doi)?(?: ma| co phieu)? ([a-z0-9&. -]{2,24}?)(?: (?:ra )?(?:khoi|trong) (danh muc|danh sach|theo doi)(?: .*)?)?')))if(!m[1].includes(' ')||env.find(m[1]))return{type:'remove',symbol:m[1],from:m[2]==='danh muc'?'port':m[2]||/bo theo doi/.test(f)?'watch':null};
  if((m=f.match(R('(?:toi |minh )?(?:dang )?(?:co )?(tien mat|tiet kiem|vay ky quy|vay dau tu|vay margin|vay|no)(?: la| khoang| hien co| co)? '+NUMP)))&&numVi(m[2],m[3])>=1000)return/tien mat|tiet kiem/.test(m[1])?{type:'cash',cash:numVi(m[2],m[3]),debt:null}:{type:'cash',cash:null,debt:numVi(m[2],m[3])};
  if((m=f.match(R('(?:mo xe|dieu tra|phan tich bao cao(?: tai chinh)?)(?: cong ty| ma| co phieu)? ([a-z][a-z0-9]{2})'))))return{type:'det',symbol:m[1].toUpperCase()};
  if(m=f.match(R('(?:mo|xem|vao|chuyen sang)(?: man(?: hinh)?| trang| tab| bieu do)?(?: ma| cua)? (.{2,40})'))){const a=env.find(m[1]),t=env.tab(m[1]);if(a)return{type:'asset',symbol:a.id};if(t)return{type:'open',tab:t}}
  return parseScen(f,text,env)}
function parseScen(f,text,env){const w='(tang|giam|mat gia|mat|roi|sap|lao doc|len|xuong)',re=new RegExp('([a-z0-9&\\- ]+?) '+w+'(?: them| khoang| manh| toi| den)* (\\d+(?:[.,]\\d+)?) ?(?:%|phan tram)','g');let m,n=0;const g={},ids={};let usd=0,gold=false,unk=false;
  const lead=/\b(neu|gia su|gia dinh|tao|dung|mot|tinh huong|kich ban|thu|va|thi|con|dong thoi|cung luc|cung|ca|dot ngot|khi|xem|cho|gia|nhom|toan bo|tat ca)\b/g;
  while(m=re.exec(f)){n++;const v=(DOWN.test(m[2])?-1:1)*parseFloat(m[3].replace(',','.')),s=m[1].replace(lead,' ').replace(/\s+/g,' ').trim();let hit=0;
    const one=env.find(s);if(one&&!['USDVND','VNI','SPX','NDX','DJI'].includes(one.id)){ids[one.id]=v;continue}
    if(/viet nam|vn-?index|\bvn\b/.test(s)){g.vn=v;hit=1}if(/\bmy\b|s&p|nasdaq|dow|pho wall/.test(s)){g.us=v;hit=1}if(/han quoc|nhat|chau a/.test(s)){g.asia=v;hit=1}
    if(/\bcoin\b|tien (ma hoa|so|dien tu|ao)|crypto/.test(s)){g.coin=v;hit=1}if(/\bvang\b/.test(s)){ids.GOLD=v;hit=1}
    if(/\bvnd\b|tien dong|dong viet/.test(s)){usd=-v;hit=1}else if(/\busd\b|do la|ty gia/.test(s)){usd=v;hit=1}
    if(!hit&&/chung khoan|co phieu|thi truong/.test(s)){g.vn=g.us=g.asia=v;hit=1}if(!hit)unk=s||true}
  const root=/\bdau\b|xang/.test(f)?'oil':/\bfed\b|lai suat/.test(f)?'fed':/thanh khoan/.test(f)?'liq':/trung quoc|nhan dan te/.test(f)?'china':/chien tranh|xung dot|dia chinh tri/.test(f)?'geo':/bat dong san|nha dat/.test(f)?'prop':null,dir=/giam|ha |mat|roi|sap|xuong/.test(f)?-1:1;
  if(n&&!unk&&(usd||Object.keys(g).length||Object.keys(ids).length)){const t=text.trim().replace(/^(hãy |tạo |dựng |thử )*(tình huống|kịch bản)?[:\s]*/i,'').replace(/[?.!]+$/,'');return{type:'scenario',title:(t.charAt(0).toUpperCase()+t.slice(1)).slice(0,90),g,ids,usd,effects:[],signs:[],prepare:[],chain:null,dir}}
  if(root&&(!n||unk)&&f.length<60&&/^(neu|gia su|dieu gi|chuyen gi|gia dau|fed|lai suat)/.test(f)&&/tang|giam|len|xuong/.test(f))return{type:'chain',id:root,dir};
  return null}
/* Tính tình huống trên danh mục. rows: kết quả calcPortfolio; tài sản ngoài Việt Nam còn chịu tỷ giá. */
function scenCalc(sc,rows,cash=0,debt=0,maint=30){const o=rows.filter(r=>r.hold&&r.val>0).map(r=>{const g=r.a.g==='custom'?(r.a.cur==='₫'?'vn':r.a.s==='bn'?'coin':'us'):r.a.g;let p=sc.ids[r.a.id];if(p==null)p=g==='fx'?0:sc.g[g]||0;p=Math.max(-100,p)/100;if(r.a.cur!=='₫'&&sc.usd)p=(1+p)*(1+sc.usd/100)-1;return{id:r.a.id,n:r.a.name,p,d:r.val*p}}).sort((a,b)=>a.d-b.d);
  const tot=rows.reduce((s,r)=>s+(r.hold?r.val:0),0),d=o.reduce((s,r)=>s+r.d,0),as=tot+cash+d;return{rows:o,tot,d,p:tot?d/tot:0,call:debt>0&&as>0?(as-debt)/as<maint/100:debt>0,wipe:debt>0&&as<=debt}}
if(typeof module!=='undefined')module.exports={parseCmd,scenCalc,numVi,foldVi};
