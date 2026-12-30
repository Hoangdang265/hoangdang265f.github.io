/* Quy tắc mô tả trạng thái giá: chỉ nói xu hướng và rủi ro, không khuyên mua, bán hay giữ.
   Dùng chung cho giao diện và bộ thử trên giá cũ (lib/advice.js), để hai bên không bao giờ lệch nhau. */
const sma=(c,n)=>c.length<n?null:c.slice(-n).reduce((s,x)=>s+x,0)/n;
function rsi(c,n=14){if(c.length<n+1)return null;let g=0,l=0;for(let i=c.length-n;i<c.length;i++){const d=c[i]-c[i-1];d>0?g+=d:l-=d}return l===0?100:100-100/(1+g/l)}
const MAXW=0.35; // tỷ trọng một mã từ mức này trở lên thì cảnh báo tập trung
function analyze(a,w){
  const c=w.map(x=>x.close),last=c[c.length-1];if(c.length<60)return null;
  const s40=sma(c,40),hi=Math.max(...c),dd=last/hi-1;
  const r1=c.length>52?last/c[c.length-53]-1:null,r3=c.length>156?last/c[c.length-157]-1:null;
  const lr=[];for(let i=1;i<c.length;i++)lr.push(Math.log(c[i]/c[i-1]));const m=lr.reduce((s,x)=>s+x,0)/lr.length,vol=Math.sqrt(lr.reduce((s,x)=>s+(x-m)**2,0)/lr.length)*Math.sqrt(52);
  const R=rsi(c),stretch=last/s40-1,trend=last>s40,why=[];let tag,k='t-hold';
  why.push(`Giá đang ${trend?'cao':'thấp'} hơn trung bình 40 tuần ${Math.abs(stretch*100).toFixed(0)}%: xu hướng dài hạn đang ${trend?'lên':'yếu'}.`);
  if(dd<-0.15)why.push(`Giá thấp hơn đỉnh 5 năm ${(-dd*100).toFixed(0)}%.`);
  if(R>=70)why.push(`RSI tuần ${R.toFixed(0)}: giá đã tăng nhanh trong 14 tuần qua.`);else if(R<=35)why.push(`RSI tuần ${R.toFixed(0)}: giá đã giảm nhanh trong 14 tuần qua.`);
  why.push(`Biến động khoảng ${(vol*100).toFixed(0)}% mỗi năm${vol>=.5?': rất lớn':vol>=.3?': lớn':''}.`);
  if(R>=72||stretch>0.35){tag='Tăng nóng, xa trung bình';k='t-wait'}
  else if(trend)tag=dd<=-0.15?'Xu hướng lên, còn xa đỉnh':'Xu hướng lên, gần đỉnh';
  else if(dd<=-0.35&&R<40){tag='Xu hướng yếu, đã giảm sâu';k='t-wait'}
  else tag='Xu hướng yếu';
  return{a,last,r1,r3,dd,vol,R,tag,k,why,trend,stretch}}
function verdict(h,x,w){ // h: dòng danh mục, x: phân tích, w: tỷ trọng. risk: cảnh báo tập trung, đứng riêng với trạng thái giá
  const why=[],pl=h.pl,watch=h.e.qty<=0,risk=!watch&&w>MAXW?`Tập trung cao: ${(w*100).toFixed(0)}%`:null;
  if(watch)why.push('Bạn chưa nhập số lượng nên mã này chỉ được theo dõi, chưa tính vào giá trị danh mục.');
  else if(pl==null)why.push('Bạn chưa nhập giá mua nên chưa tính được lãi/lỗ.');
  else why.push(pl>=0?`Bạn đang lãi ${(pl*100).toFixed(1)}% so với giá mua.`:`Bạn đang lỗ ${(-pl*100).toFixed(1)}% so với giá mua.`);
  if(risk)why.push(`Mã này chiếm ${(w*100).toFixed(0)}% danh mục. Nếu riêng nó giảm một nửa, cả danh mục giảm khoảng ${(w*50).toFixed(0)}%.`);
  if(!x)return{tag:'Chưa đủ dữ liệu lịch sử',k:'t-hold',risk,why:[...why,'Chưa có đủ lịch sử giá để mô tả xu hướng dài hạn.'],lo:null,hi:null};
  const sg=x.vol*Math.sqrt(1/12);
  return{tag:x.tag,k:x.k,risk,why:[...why,...x.why],lo:h.price*Math.exp(-sg),hi:h.price*Math.exp(sg)}
}
if(typeof module!=='undefined')module.exports={sma,rsi,analyze,verdict,MAXW};
