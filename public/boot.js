/* ============ Khởi động ============ */
(async()=>{
  const home=()=>tab==='home';
  await probe(); await syncPull(true); tab=TABS.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'home'; render(); enter();
  addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(t!==tab&&TABS.some(x=>x[0]===t))go(t)});
  setTimeout(zaloAuto,12000);setInterval(zaloAuto,1800000);
  loadNotices();setInterval(loadNotices,60000);
  syncProfile();loadAgent().then(()=>home()?drawToday():tab==='agent'&&render());
  await refreshAll(); checkAlerts(); if(home())refreshHome();else render(); loadFng().then(()=>tab==='report'&&render());
  loadNews().then(()=>tab==='read'?drawRead():home()?drawToday():['news','report','swan','power'].includes(tab)&&render());
  runAnalysis().then(()=>{if(home())drawMarket();updateVerdict()});
  {const o=new URLSearchParams(location.search).get('open');if(o&&home())openAsset(o)}
  addEventListener('fs-data',async()=>{cache.clear();GSAT=0;PLNAT=0;await loadAgent();loadNotices();await refreshAll();checkAlerts();loadNews().then(drawToday);if(home())refreshHome();else render()});
  setInterval(async()=>{await loadAgent();if(tab==='agent')render();else drawToday()},60000);
  setInterval(async()=>{await refreshAll();checkAlerts();refreshHome()},30000);
  setInterval(()=>{if(!document.hidden)syncPull()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPull()});
  setInterval(()=>loadNews().then(()=>{drawToday();drawRead()}),300000);
})();
