import { api } from '../api/endpoints.js';

/*
 * Dashboard behavior — ported VERBATIM from the original client_portal_full_updated.html
 * <script> IIFE. The only change is the wrapper: the original `(function(){ "use strict"; ... })();`
 * is re-exposed as `export function initDashboard(){ ... }` so React can call it from a useEffect
 * after the markup has been injected into the DOM.
 *
 * An init guard prevents double-binding of listeners / duplicate intervals if the effect ever
 * runs twice. (We also intentionally omit React.StrictMode in main.jsx for the same reason.)
 *
 * Everything between the guard and the final closing brace is the original code, untouched.
 */
export function initDashboard(serverData) {
  "use strict";

  // --- init guard: do nothing if already initialized on this document ---
  if (document.body.dataset.slInited === '1') return;
  document.body.dataset.slInited = '1';

  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};

  /* ---------------- STATE ---------------- */
  var state={
    activeStore:'Lumen — Main',
    stores:[
      {id:1,name:'Lumen — Main',platform:'Shopify',domain:'lumen.myshopify.com',products:4800,status:'Synced',sync:'14m ago',pct:100,bg:'#95BF47',letter:'S'},
      {id:2,name:'Lumen — EU',platform:'Shopify',domain:'eu.lumen.com',products:3120,status:'Synced',sync:'1h ago',pct:100,bg:'#95BF47',letter:'S'},
      {id:3,name:'Lumen — Outlet',platform:'Shopify',domain:'outlet.lumen.com',products:0,status:'Syncing',sync:'syncing…',pct:62,bg:'#95BF47',letter:'S'}
    ],
    planSlots:5,
    products:[
      {id:1,name:'Alpine Down Parka',sku:'SKU-APX-0142',cat:'Outerwear',price:189,inv:42,index:'Indexed',updated:'14m ago'},
      {id:2,name:'Coastal Midi Dress',sku:'SKU-DRS-0087',cat:'Dresses',price:112,inv:128,index:'Indexed',updated:'14m ago'},
      {id:3,name:'Summit Fleece Jacket',sku:'SKU-JKT-0231',cat:'Outerwear',price:98,inv:0,index:'Pending',updated:'2m ago'},
      {id:4,name:'Merino Wool Sweater',sku:'SKU-SWT-0419',cat:'Knitwear',price:76,inv:88,index:'Indexed',updated:'14m ago'},
      {id:5,name:'Linen Resort Shirt',sku:'SKU-SHT-0312',cat:'Tops',price:64,inv:17,index:'Error',updated:'1h ago'},
      {id:6,name:'Trailline Insulated Vest',sku:'SKU-VST-0055',cat:'Layering',price:76,inv:30,index:'Indexed',updated:'22m ago'},
      {id:7,name:'Panama Straw Hat',sku:'SKU-ACC-0190',cat:'Accessories',price:42,inv:64,index:'Indexed',updated:'1h ago'},
      {id:8,name:'Linen Wrap Sundress',sku:'SKU-DRS-0102',cat:'Dresses',price:89,inv:22,index:'Pending',updated:'4m ago'}
    ],
    topSearches:[
      {q:'black dress',searches:'2,410',sub:'2,410 searches · 9.1% conversion',rev:'$6.2k'},
      {q:'linen shirt',searches:'1,980',sub:'1,980 searches · 8.4% conversion',rev:'$4.8k'},
      {q:'rain jacket',searches:'1,640',sub:'1,640 searches · 7.2% conversion',rev:'$5.1k'},
      {q:'wool sweater',searches:'1,510',sub:'1,510 searches · 6.8% conversion',rev:'$3.9k'},
      {q:'running shorts',searches:'1,290',sub:'1,290 searches · 5.9% conversion',rev:'$2.4k'}
    ],
    zeroResults:[{q:'petite blazers',count:214},{q:'tall sizes',count:168},{q:'vegan leather boots',count:131},{q:'matching sets',count:96}],
    synonyms:[{from:'sneakers',to:'trainers'},{from:'jumper',to:'sweater'},{from:'mac',to:'raincoat'},{from:'petite',to:'small fit'}],
    perf:[
      {q:'black dress',s:'2,410',ctr:'71%',cv:'9.1%',rev:'$6,210'},
      {q:'rain jacket',s:'1,640',ctr:'68%',cv:'7.2%',rev:'$5,140'},
      {q:'linen shirt',s:'1,980',ctr:'66%',cv:'8.4%',rev:'$4,820'},
      {q:'wool sweater',s:'1,510',ctr:'62%',cv:'6.8%',rev:'$3,910'}
    ],
    invoices:[{id:'INV-3941',period:'Jun 1 – 30, 2026',searches:52140},{id:'INV-3902',period:'May 1 – 31, 2026',searches:48200},{id:'INV-3865',period:'Apr 1 – 30, 2026',searches:41000},{id:'INV-3828',period:'Mar 1 – 31, 2026',searches:22000},{id:'INV-3790',period:'Feb 1 – 28, 2026',searches:8600}],
    tickets:[
      {id:'ST-2041',subject:'Search returns no results after sync',priority:'High',status:'Open',updated:'2h ago',thread:[{who:'client',name:'Maya Lindqvist',text:'After last night\'s sync, "ceramic vase" returns nothing, but the products exist.'}]},
      {id:'ST-2018',subject:'How do I add synonyms in bulk?',priority:'Low',status:'Pending',updated:'1d ago',thread:[{who:'client',name:'Maya Lindqvist',text:'Is there a way to import a synonyms list as CSV?'},{who:'staff',name:'Support',text:'Not yet via UI — you can send the list and we\'ll bulk-load it. A CSV import is on the roadmap.'}]},
      {id:'ST-1990',subject:'Widget styling on product pages',priority:'Medium',status:'Resolved',updated:'Jun 09',thread:[{who:'client',name:'Maya Lindqvist',text:'Can the widget match our product page font?'},{who:'staff',name:'Support',text:'Done — added a font-family override in your appearance settings.'}]}
    ],
    team:[{name:'Maya Lindqvist',email:'maya@lumen.com',role:'Owner',ini:'ML',bg:'linear-gradient(135deg,var(--g2a),var(--g2b))'},{name:'Jonas Thorne',email:'jonas@lumen.com',role:'Editor',ini:'JT',bg:'linear-gradient(135deg,var(--g1a),var(--g1b))'},{name:'Aisha Kahn',email:'aisha@lumen.com',role:'Viewer',ini:'AK',bg:'linear-gradient(135deg,var(--lav),var(--g2a))'}],
    plan:{purchased:'premium',searchesUsed:52140,projection:52140,plans:{premium:{name:'Premium',free:10000,rate:0.40,base:0},enterprise:{name:'Enterprise',free:10000,rate:1.10,base:0}}}
  };
  // Overlay live data from /api/dashboard onto the demo defaults; any missing key keeps its default,
  // so the dashboard always renders even if a section's data isn't available.
  if (serverData && serverData.state) { try { Object.assign(state, serverData.state); } catch (e) {} }
  var fx={prodSearch:'',cat:'',index:'',ticketStatus:'',volSeries:'searches',anRange:30};
  var savedSettings=null;

  /* ---------------- TOAST ---------------- */
  var toast=$('#toast'),toastMsg=$('#toastMsg'),tTimer;
  function showToast(m){toastMsg.textContent=m;toast.classList.add('show');clearTimeout(tTimer);tTimer=setTimeout(function(){toast.classList.remove('show');},2000);}

  /* ---------------- BADGES ---------------- */
  var prioCls={'High':'b-err','Medium':'b-warn','Low':'b-mut'};
  var ticketStatusCls={'Open':'b-info','Pending':'b-warn','Resolved':'b-ok'};
  var indexCls={'Indexed':'b-ok','Pending':'b-warn','Error':'b-err'};
  var invStatusCls={'Paid':'b-ok','Failed':'b-err','Pending':'b-warn'};
  function badge(cls,txt){return '<span class="badge '+cls+'"><span class="d"></span>'+esc(txt)+'</span>';}

  /* ---------------- COUNTS ---------------- */
  function updateCounts(){
    $('[data-count="products"]').textContent=(state.products.length>=1000?(state.products.length/1000).toFixed(1)+'k':state.products.length);
    $('[data-count="stores"]').textContent=state.stores.length;
    var open=state.tickets.filter(function(t){return t.status==='Open';}).length;
    var cc=$('[data-count="tickets-open"]'); cc.textContent=open; cc.classList.toggle('pill-warn',open>0);
  }

  /* ---------------- RENDER: overview lists ---------------- */
  function renderTopSearches(){
    $('#topSearches').innerHTML=state.topSearches.map(function(t,i){
      return '<div class="feed-item"><span class="rank">'+(i+1)+'</span><div class="feed-main"><div class="t">'+esc(t.q)+'</div><div class="s">'+esc(t.sub)+'</div></div><span class="feed-val" style="color:var(--ok)">'+esc(t.rev)+'</span></div>';
    }).join('');
  }
  function renderZero(){
    var box=$('#zeroResults');
    if(!state.zeroResults.length){ box.innerHTML='<div class="empty">No unresolved no-result searches. Nice work.</div>'; return; }
    box.innerHTML=state.zeroResults.map(function(z){
      return '<div class="feed-item"><div class="feed-main"><div class="t">'+esc(z.q)+'</div><div class="s">'+z.count+' searches · 0 results</div></div><button class="btn btn-sm add-syn" data-q="'+esc(z.q)+'">Add synonym</button></div>';
    }).join('');
  }

  /* ---------------- RENDER: synonyms ---------------- */
  function renderSyn(){
    var html=state.synonyms.map(function(s,i){
      return '<span class="chip">'+esc(s.from)+' → '+esc(s.to)+' <span class="x" data-syn="'+i+'">×</span></span>';
    }).join('');
    html+='<span class="chip chip-add" id="addSynChip">+ Add synonym</span>';
    $('#synList').innerHTML=html;
  }

  /* ---------------- RENDER: perf table ---------------- */
  function renderPerf(){
    $('#perfRows').innerHTML=state.perf.map(function(p){
      var trend=p.cv>='8%'?'#15A34A':(p.cv>='7%'?'#9A9AA3':'#DC2626');
      return '<tr><td style="font-weight:600">'+esc(p.q)+'</td><td class="num mono">'+esc(p.s)+'</td><td class="num mono">'+esc(p.ctr)+'</td><td class="num mono">'+esc(p.cv)+'</td><td class="num mono" style="font-weight:600">'+esc(p.rev)+'</td></tr>';
    }).join('');
  }

  /* ---------------- RENDER: products ---------------- */
  function renderProducts(){
    var list=state.products.filter(function(p){
      if(fx.prodSearch && (p.name+' '+p.sku).toLowerCase().indexOf(fx.prodSearch.toLowerCase())<0) return false;
      if(fx.cat && p.cat!==fx.cat) return false;
      if(fx.index && p.index!==fx.index) return false;
      return true;
    });
    var body=$('#productRows');
    if(!list.length){ body.innerHTML='<tr><td colspan="6"><div class="empty">No products match these filters.</div></td></tr>'; }
    else body.innerHTML=list.map(function(p){
      var ph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 3l3 3 3-3 4 4-3 3v11H8V10L5 7z"/></svg>';
      var pimg=p.image
        ? '<img src="'+esc(p.image)+'" alt="" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;display:block" onerror="this.outerHTML=\'\\u00A0\'">'
        : ph;
      return '<tr class="clickable"><td><div class="prod"><div class="prod-img">'+pimg+'</div><div><div class="prod-name">'+esc(p.name)+'</div><div class="prod-meta">'+esc(p.sku)+'</div></div></div></td>'+
        '<td>'+esc(p.cat)+'</td><td class="num mono">$'+p.price.toFixed(2)+'</td><td class="num mono">'+p.inv+'</td>'+
        '<td>'+badge(indexCls[p.index],p.index)+'</td><td class="dim">'+esc(p.updated)+'</td></tr>';
    }).join('');
    renderSyncBanner();
  }
  function renderSyncBanner(){
    var total=state.products.length, indexed=state.products.filter(function(p){return p.index==='Indexed';}).length, pending=state.products.filter(function(p){return p.index==='Pending';}).length;
    $('#syncBanner').innerHTML='<div style="width:40px;height:40px;border-radius:11px;background:var(--ok-bg);display:grid;place-items:center;color:var(--ok)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20 6 9 17l-5-5"/></svg></div>'+
      '<div style="flex:1"><div style="font-weight:700;font-size:14px">'+indexed+' of '+total+' products indexed</div><div class="dim" style="font-size:12.5px">Last synced 14 minutes ago · '+pending+' pending embeddings</div></div>'+
      '<button class="btn btn-sm" id="syncNow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12a9 9 0 1 1-3-6.7M21 3v5h-5"/></svg>Sync now</button>';
  }

  /* ---------------- RENDER: stores ---------------- */
  function renderStores(){
    $('#storeList').innerHTML=state.stores.map(function(s){
      var b=s.status==='Synced'?badge('b-ok',s.status+' · '+s.sync):badge('b-warn',s.status+' · '+s.pct+'%');
      return '<div class="card store-card"><div class="store-logo" style="background:'+s.bg+'">'+esc(s.letter)+'</div>'+
        '<div style="flex:1"><div style="font-weight:700">'+esc(s.name)+'</div><div class="dim" style="font-size:12.5px">'+esc(s.platform)+' · '+esc(s.domain)+' · '+(s.products?s.products.toLocaleString()+' products':'syncing…')+'</div></div>'+
        b+'<button class="btn btn-sm manage-store" data-id="'+s.id+'">Manage</button></div>';
    }).join('');
    var remaining=state.planSlots-state.stores.length;
    $('#slotInfo').textContent='Your '+state.plan.plans[state.plan.purchased].name+' plan includes up to '+state.planSlots+' stores · '+state.stores.length+' connected';
    $('#slotRemain').textContent=remaining+' store slot'+(remaining===1?'':'s')+' remaining on your plan';
    renderStoreMenu();
    updateCounts();
  }
  function renderStoreMenu(){
    $('#storeMenu').innerHTML=state.stores.map(function(s){
      var active=s.name===state.activeStore;
      return '<div class="store-opt" data-name="'+esc(s.name)+'"><span class="sdot">'+esc(s.letter)+'</span><div><div style="font-weight:600">'+esc(s.name)+'</div><div class="so-meta">'+esc(s.platform)+'</div></div>'+(active?'<span class="check"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 6 9 17l-5-5"/></svg></span>':'')+'</div>';
    }).join('');
  }

  /* ---------------- RENDER: billing (metered, purchased plan) ---------------- */
  function billCompute(searches, planKey){
    var p=state.plan.plans[planKey];
    var billable=Math.max(0, searches-p.free);
    var units=billable/1000;
    var overage=units*p.rate;
    return {plan:p, billable:billable, units:units, overage:overage, total:p.base+overage};
  }
  function fmtN(n){return Math.round(n).toLocaleString();}
  function renderBilling(){
    var key=state.plan.purchased, p=state.plan.plans[key], r=billCompute(state.plan.searchesUsed,key);
    $('#planName').textContent=p.name;
    $('#planRate').textContent='$'+p.rate.toFixed(2);
    $('#planFree').textContent=fmtN(p.free);
    var sb=$('#sbPlan'); if(sb) sb.textContent='Owner · '+p.name+' plan';
    $('#billAmt').textContent='$'+r.total.toFixed(2);
    $('#billNote').textContent=p.name+' · based on '+fmtN(state.plan.searchesUsed)+' searches so far';
    $('#lSearches').textContent=fmtN(state.plan.searchesUsed);
    $('#lFree').textContent=fmtN(p.free);
    $('#lBillable').textContent=fmtN(r.billable);
    $('#lRate').textContent='$'+p.rate.toFixed(2)+' / 1,000';
    $('#lUnits').textContent=r.units.toFixed(2);
    $('#lTotal').textContent='$'+r.total.toFixed(2);
    var total=state.plan.searchesUsed, freeShown=Math.min(p.free,total);
    var freePct=total>0?(freeShown/total)*100:100, billPct=total>0?(r.billable/total)*100:0;
    $('#tierFree').style.width=freePct+'%'; $('#tierBill').style.width=billPct+'%';
    $('#tierFree').textContent=freePct>14?('Free '+fmtN(freeShown)):'';
    $('#tierBill').textContent=billPct>14?('Billable '+fmtN(r.billable)):'';
    $('#tTotal').textContent=fmtN(total); $('#mUsed').textContent=fmtN(total);
    $('#mBillable').textContent=fmtN(r.billable); $('#mCharged').textContent='$'+r.total.toFixed(2);
    var over=r.billable>0, pill=$('#overPill');
    pill.className='badge '+(over?'b-info':'b-ok'); pill.innerHTML='<span class="d"></span>'+(over?'Over free tier':'Within free tier');
    var proj=Math.round(total*1.12/100)*100; $('#tProjNote').textContent='projected ~'+fmtN(proj)+' by Jul 16';
    renderInvoices();
  }
  function renderEstimator(){
    var n=state.plan.projection, key=state.plan.purchased;
    $('#sVal').textContent=fmtN(n);
    var rp=billCompute(n,'premium'), re=billCompute(n,'enterprise');
    $('#sBillable').textContent=fmtN(rp.billable);
    $('#ePremium').innerHTML='$'+rp.total.toFixed(2)+'<small>/mo</small>';
    $('#eEnterprise').innerHTML='$'+re.total.toFixed(2)+'<small>/mo</small>';
    $('#ePremiumBd').textContent=rp.billable>0?(rp.units.toFixed(2)+' units × $0.40'):'within 10,000 free';
    $('#eEnterpriseBd').textContent=re.billable>0?(re.units.toFixed(2)+' units × $1.10'):'within 10,000 free';
    $('#estPremium').classList.toggle('active',key==='premium');
    $('#estEnterprise').classList.toggle('active',key==='enterprise');
    $('#tagPremium').style.display=key==='premium'?'':'none';
    $('#tagEnterprise').style.display=key==='enterprise'?'':'none';
    var diff=re.total-rp.total;
    if(rp.billable===0&&re.billable===0) $('#estDelta').textContent='At '+fmtN(n)+' searches you stay within the free tier on both plans — $0.00 either way.';
    else $('#estDelta').innerHTML='At '+fmtN(n)+' searches/month, Enterprise costs <b style="color:var(--ink)">$'+diff.toFixed(2)+'</b> more than Premium ($'+re.total.toFixed(2)+' vs $'+rp.total.toFixed(2)+').';
  }
  /* ---------------- RENDER: invoices (metered) ---------------- */
  function renderInvoices(){
    var key=state.plan.purchased;
    $('#invoiceRows').innerHTML=state.invoices.map(function(i){
      var r=billCompute(i.searches,key);
      var b=r.total>0?'<span class="badge b-ok"><span class="d"></span>Paid</span>':'<span class="badge b-mut"><span class="d"></span>No charge</span>';
      return '<tr><td class="mono">'+esc(i.id)+'</td><td>'+esc(i.period)+'</td><td class="num mono">'+fmtN(i.searches)+'</td><td class="num mono dim">'+fmtN(r.billable)+'</td><td class="num mono" style="font-weight:600">$'+r.total.toFixed(2)+'</td><td>'+b+'</td><td style="text-align:right"><button class="btn btn-sm inv-pdf" data-id="'+esc(i.id)+'">PDF</button></td></tr>';
    }).join('');
  }

  /* ---------------- RENDER: tickets ---------------- */
  function renderTickets(){
    var list=state.tickets.filter(function(t){return !fx.ticketStatus || t.status===fx.ticketStatus;});
    var body=$('#ticketRows');
    if(!list.length){ body.innerHTML='<tr><td colspan="5"><div class="empty">No tickets in this view.</div></td></tr>'; }
    else body.innerHTML=list.map(function(t){
      return '<tr class="clickable" data-id="'+esc(t.id)+'"><td class="mono">'+esc(t.id)+'</td><td>'+esc(t.subject)+'</td><td>'+badge(prioCls[t.priority],t.priority)+'</td><td>'+badge(ticketStatusCls[t.status],t.status)+'</td><td class="dim mono">'+esc(t.updated)+'</td></tr>';
    }).join('');
    $$('#ticketSeg button').forEach(function(b){var st=b.dataset.st;if(st){var n=state.tickets.filter(function(t){return t.status===st;}).length;b.textContent=st+' ('+n+')';}});
    updateCounts();
  }

  /* ---------------- RENDER: team ---------------- */
  function renderTeam(){
    $('#teamList').innerHTML=state.team.map(function(m){
      return '<div class="feed-item" style="padding:11px 0"><div class="avatar" style="background:'+m.bg+'">'+esc(m.ini)+'</div><div class="feed-main" style="margin-left:2px"><div class="t">'+esc(m.name)+'</div><div class="s">'+esc(m.email)+'</div></div><span class="badge b-mut">'+esc(m.role)+'</span></div>';
    }).join('');
  }

  /* ================= NAV ================= */
  var navItems=$$('.nav-item'),title=$('#pageTitle'),crumb=$('#pageCrumb');
  function go(view){
    navItems.forEach(function(b){b.classList.toggle('is-active',b.dataset.view===view);});
    $$('.view').forEach(function(v){v.classList.toggle('is-active',v.id==='view-'+view);});
    var a=navItems.filter(function(b){return b.dataset.view===view;})[0];
    if(a){title.innerHTML=a.dataset.title;crumb.textContent=a.dataset.crumb;}
    window.scrollTo(0,0);$('#sidebar').classList.remove('open');
  }
  $('#nav').addEventListener('click',function(e){var i=e.target.closest('.nav-item');if(i)go(i.dataset.view);});
  $$('[data-jump]').forEach(function(el){el.addEventListener('click',function(e){e.preventDefault();go(el.dataset.jump);});});
  $('#hamburger').addEventListener('click',function(){$('#sidebar').classList.toggle('open');});

  /* store switcher */
  $('#storeSwitch').addEventListener('click',function(e){e.stopPropagation();$('#storeMenu').classList.toggle('show');});
  document.addEventListener('click',function(){$('#storeMenu').classList.remove('show');});
  $('#storeMenu').addEventListener('click',function(e){var o=e.target.closest('.store-opt');if(o){state.activeStore=o.dataset.name;$('#storeLabel').textContent=state.activeStore;$('#saveStore').textContent=state.activeStore;renderStoreMenu();$('#storeMenu').classList.remove('show');showToast('Switched to '+state.activeStore);}});

  /* ================= TOGGLES (generic + side effects) ================= */
  function bindToggle(t){
    function flip(){
      t.classList.toggle('on');t.setAttribute('aria-checked',t.classList.contains('on'));
      if(t.id==='wPrices'||t.id==='wBadge') updateWidgetPreview();
    }
    t.addEventListener('click',flip);
    t.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();flip();}});
  }
  $$('.tog').forEach(bindToggle);

  /* ================= COPY ================= */
  $$('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var el=$('#'+btn.dataset.copy),txt=el?el.innerText.replace('Copy','').trim():'';
      if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){showToast('Copied to clipboard');},function(){showToast('Copied');});}
      else showToast('Copied');
    });
  });

  /* ================= OVERVIEW: volume seg + add synonym ================= */
  var volData={searches:[1200,1340,1180,1520,1610,1490,1720,1880,1640,2010,2180,1990,2240,2340,2120,2080,1960,2150,2240,2010,1880,2090,2210,2280,2140,2010,2190,2310,2180,2240],
               conv:[92,98,86,112,120,108,128,142,118,150,162,148,168,176,158,154,146,160,168,150,140,156,164,170,160,150,164,172,162,168]};
  $('#volSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('#volSeg button').forEach(function(x){x.classList.toggle('on',x===b);});
    fx.volSeries=b.dataset.series;$('#chart-vol').innerHTML='';
    if(fx.volSeries==='searches'){area('chart-vol',volData.searches,'#121214','rgba(18,18,20,.10)','rgba(18,18,20,0)');$('#volSub').textContent='Daily searches · last 30 days';$('#volLegend').textContent='Searches';}
    else {area('chart-vol',volData.conv,'#15A34A','rgba(21,163,74,.15)','rgba(21,163,74,0)');$('#volSub').textContent='Daily conversions · last 30 days';$('#volLegend').textContent='Conversions';}
  });
  // add synonym propagation (overview opportunities -> settings synonyms)
  document.addEventListener('click',function(e){
    var b=e.target.closest('.add-syn'); if(b) openSynModal(b.dataset.q);
    var chip=e.target.closest('#addSynChip'); if(chip) openSynModal('');
  });
  function openSynModal(fromVal){
    openModal({title:'Add synonym',sub:'Map a shopper term to words in your catalog.',submit:'Add synonym',fields:[
      {key:'from',label:'Shopper term',value:fromVal,placeholder:'petite blazers',required:true},
      {key:'to',label:'Maps to (catalog term)',placeholder:'small fit blazers',required:true}
    ],onSubmit:function(v){
      if(!v.from||!v.to){showToast('Both terms are required');return false;}
      state.synonyms.push({from:v.from,to:v.to});
      // remove from opportunities if present
      var idx=-1; state.zeroResults.forEach(function(z,i){if(z.q.toLowerCase()===v.from.toLowerCase())idx=i;});
      if(idx>=0) state.zeroResults.splice(idx,1);
      renderSyn();renderZero();showToast('Synonym added · "'+v.from+'" → "'+v.to+'"');
    }});
  }
  // remove synonym
  $('#synList').addEventListener('click',function(e){var x=e.target.closest('[data-syn]');if(x){state.synonyms.splice(+x.dataset.syn,1);renderSyn();showToast('Synonym removed');}});

  /* ================= ANALYTICS (LIVE) =================
   * The ONLY dynamic view. Pulls real figures from the FastAPI analytics service
   * (see api.analytics* in endpoints.js) and paints the same DOM the mock used.
   * The 7/30/90 toggle re-queries every tile for that window.
   * Note: "Avg. response time" and "Avg. results / search" keep their static
   * placeholder until those are tracked — the events table stores neither, so the
   * overview endpoint returns null for them and we leave the markup untouched. */
  var anLast=null; // last top-searches rows, for CSV export
  function anNum(v){ return Number(v||0).toLocaleString(); }
  function anDelta(el,pct){
    if(!el) return;
    if(pct==='new'){ el.className='delta up'; el.textContent='▲ new'; return; }
    if(pct==null){ el.className='delta'; el.textContent='—'; return; }
    var up=pct>=0; el.className='delta '+(up?'up':'down');
    el.textContent=(up?'▲ ':'▼ ')+Math.abs(pct)+'%';
  }
  function paintAnalytics(range, ov, trend, fn, top){
    /* KPIs */
    if(ov){
      if(ov.searches!=null) $('#anSearches').textContent=anNum(ov.searches);
      if(ov.sessions!=null) $('#anSessions').textContent=anNum(ov.sessions);
      var k1=$('#anSearches').closest('.kpi'); if(k1) anDelta(k1.querySelector('.foot .delta'), ov.searches_delta_pct);
      var k2=$('#anSessions').closest('.kpi'); if(k2) anDelta(k2.querySelector('.foot .delta'), ov.sessions_delta_pct);
      // KPI 3 & 4 only update if the backend actually has the data (else keep static UI)
      var k3=$('#view-analytics .kpis .kpi:nth-of-type(3) .val');
      if(k3 && ov.avg_response_ms!=null) k3.innerHTML=Math.round(ov.avg_response_ms)+'<span style="font-size:14px;color:var(--ink-3)">ms</span>';
      // response-time delta chip: faster (down/green) when it dropped vs prior window
      if(ov.avg_response_ms!=null){
        var k3f=$('#view-analytics .kpis .kpi:nth-of-type(3) .foot');
        if(k3f){
          var k3d=k3f.querySelector('.delta'), k3dim=k3f.querySelector('.dim');
          if(ov.response_delta_ms!=null && k3d){
            var faster=ov.response_delta_ms<=0;
            k3d.className='delta '+(faster?'down':'up');
            k3d.textContent=(faster?'▼ ':'▲ ')+Math.abs(Math.round(ov.response_delta_ms))+'ms';
            if(k3dim) k3dim.textContent=faster?'faster':'slower';
          } else if(k3d){
            k3d.className='delta'; k3d.textContent='—';
            if(k3dim) k3dim.textContent='vs prev';
          }
        }
      }
      var k4=$('#view-analytics .kpis .kpi:nth-of-type(4) .val');
      if(k4 && ov.avg_results!=null) k4.textContent=Math.round(ov.avg_results*10)/10;
      var k4d=$('#view-analytics .kpis .kpi:nth-of-type(4) .foot .dim');
      if(k4d && ov.max_results!=null) k4d.textContent='max '+ov.max_results;
    }
    /* Trend chart (same area() renderer, same purple) */
    var series=(Array.isArray(trend)?trend:[]).map(function(p){return Number(p.searches||0);});
    $('#chart-an').innerHTML='';
    area('chart-an', series.length?series:[0,0], '#A855F7','rgba(168,85,247,.16)','rgba(168,85,247,0)');
    $('#anChartSub').textContent='Last '+range+' days';
    /* Conversion funnel */
    if(fn){
      var ct=(fn.ctr_pct!=null)?fn.ctr_pct:(fn.searches?Math.round(fn.clicks/fn.searches*1000)/10:0);
      var cv=(fn.conversion_pct!=null)?fn.conversion_pct:(fn.searches?Math.round(fn.orders/fn.searches*1000)/10:0);
      var cw=Math.max(6,Math.min(100,Math.round(ct)));
      var ow=Math.max(8,Math.min(cw,Math.round(cv*2)));
      var fEl=$('#view-analytics .funnel');
      if(fEl) fEl.innerHTML=
        '<div class="fn"><div class="fn-bar" style="width:100%;background:var(--black)">'+anNum(fn.searches)+'</div></div>'+
        '<div class="fn-meta">Searches</div>'+
        '<div class="fn"><div class="fn-bar" style="width:'+cw+'%;background:linear-gradient(90deg,var(--g2a),var(--g1a))">'+anNum(fn.clicks)+'</div></div>'+
        '<div class="fn-meta"><b>Clicks</b> · '+ct+'% click-through</div>'+
        '<div class="fn"><div class="fn-bar" style="width:'+ow+'%;background:var(--ink-2)">'+anNum(fn.orders)+'</div></div>'+
        '<div class="fn-meta"><b>Orders</b> · '+cv+'% of searches converted</div>';
    }
    /* Top performing searches */
    var rows=Array.isArray(top)?top:[];
    anLast=rows;
    var tb=$('#perfRows');
    if(tb){
      if(!rows.length) tb.innerHTML='<tr><td colspan="5" style="padding:18px;color:var(--ink-3)">No search activity in this period yet.</td></tr>';
      else tb.innerHTML=rows.map(function(r){
        return '<tr><td style="font-weight:600">'+esc(r.query)+'</td>'+
          '<td class="num mono">'+anNum(r.searches)+'</td>'+
          '<td class="num mono">'+(r.ctr_pct!=null?r.ctr_pct+'%':'—')+'</td>'+
          '<td class="num mono">'+(r.conversion_pct!=null?r.conversion_pct+'%':'—')+'</td>'+
          '<td class="num mono" style="font-weight:600">$'+anNum(Math.round(r.revenue||0))+'</td></tr>';
      }).join('');
    }
  }
  function loadAnalytics(range){
    fx.anRange=range;
    Promise.all([
      api.analyticsOverview(range).catch(function(){return null;}),
      api.analyticsTrend(range).catch(function(){return null;}),
      api.analyticsFunnel(range).catch(function(){return null;}),
      api.analyticsTopSearches(10,range).catch(function(){return null;})
    ]).then(function(res){ paintAnalytics(range,res[0],res[1],res[2],res[3]); })
      .catch(function(err){ console.warn('[analytics] load failed:',err); });
  }
  $('#anSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('#anSeg button').forEach(function(x){x.classList.toggle('on',x===b);});loadAnalytics(+b.dataset.range);});
  $('#exportReport').addEventListener('click',function(){
    var rows=[['Query','Searches','CTR','Conversion','Revenue']].concat((anLast||[]).map(function(r){
      return [r.query, r.searches, (r.ctr_pct!=null?r.ctr_pct+'%':''), (r.conversion_pct!=null?r.conversion_pct+'%':''), '$'+Math.round(r.revenue||0)];
    }));
    download('search-analytics-'+(fx.anRange||30)+'d.csv',toCSV(rows));showToast('Report exported');
  });

  /* ================= OVERVIEW (LIVE) =================
   * Drives the Overview KPIs, the Search-volume chart, Top searches and
   * Searches-with-no-results from the same FastAPI analytics service.
   * The mock defaults render instantly first, then these overwrite them. */
  function ovDelta(card, val, kind){
    if(!card) return;
    var el=card.querySelector('.foot .delta'); if(!el) return;
    if(val==='new'){ el.classList.remove('down'); el.classList.add('up'); el.textContent='▲ new'; return; }
    if(val==null){ el.textContent='—'; el.classList.remove('up','down'); return; }
    var up=val>=0; el.classList.remove('up','down'); el.classList.add(up?'up':'down');
    el.textContent=(up?'▲ ':'▼ ')+Math.abs(val)+(kind==='pt'?'pt':'%');
  }
  function kFmt(v){ v=Number(v||0); return v>=1000 ? '$'+(v/1000).toFixed(1)+'k' : '$'+Math.round(v); }
  function fmtDay(s){ try{ var d=new Date(s+'T00:00:00'); return d.toLocaleDateString('en-US',{month:'short',day:'numeric'}); }catch(e){ return s; } }
  function paintOverview(ov, trend, top, noRes){
    /* KPIs + delta chips */
    if(ov){
      var vals=$$('#view-overview .kpis .kpi .val'), cards=$$('#view-overview .kpis .kpi');
      if(vals.length>=4){
        if(ov.revenue!=null)    vals[0].textContent='$'+Number(Math.round(ov.revenue)).toLocaleString();
        if(ov.searches!=null)   vals[1].textContent=anNum(ov.searches);
        if(ov.ctr!=null)        vals[2].textContent=ov.ctr+'%';
        if(ov.conversion!=null) vals[3].textContent=ov.conversion+'%';
      }
      ovDelta(cards[0], ov.revenue_delta_pct, 'pct');
      ovDelta(cards[1], ov.searches_delta_pct, 'pct');
      ovDelta(cards[2], ov.ctr_delta_pt, 'pt');
      ovDelta(cards[3], ov.conversion_delta_pt, 'pt');
    }
    /* Search-volume chart (feeds both seg series) */
    if(Array.isArray(trend) && trend.length){
      volData.searches=trend.map(function(p){return Number(p.searches||0);});
      volData.conv=trend.map(function(p){return Number(p.conversions!=null?p.conversions:(p.orders||0));});
      $('#chart-vol').innerHTML='';
      if(fx.volSeries==='conv') area('chart-vol',volData.conv,'#15A34A','rgba(21,163,74,.15)','rgba(21,163,74,0)');
      else area('chart-vol',volData.searches,'#121214','rgba(18,18,20,.10)','rgba(18,18,20,0)');
      var peak=Math.max.apply(null,volData.searches), idx=volData.searches.indexOf(peak);
      var lbl=document.querySelector('#view-overview .chart-legend .dim');
      if(lbl && trend[idx]) lbl.textContent='peak '+anNum(peak)+' on '+fmtDay(trend[idx].date);
    }
    /* Top searches feed */
    if(Array.isArray(top)){
      state.topSearches=top.map(function(r){
        return { q:r.query,
                 sub:anNum(r.searches)+' searches · '+(r.conversion_pct!=null?r.conversion_pct+'% conversion':'—'),
                 rev:(r.revenue!=null?kFmt(r.revenue):'') };
      });
      renderTopSearches();
    }
    /* Searches with no results */
    if(Array.isArray(noRes)){
      state.zeroResults=noRes.map(function(r){ return { q:r.query, count:r.count }; });
      renderZero();
    }
  }
  function loadOverview(){
    Promise.all([
      api.analyticsOverview(30).catch(function(){return null;}),
      api.analyticsTrend(30).catch(function(){return null;}),
      api.analyticsTopSearches(5,30).catch(function(){return null;}),
      api.analyticsNoResults(8,30).catch(function(){return null;})
    ]).then(function(res){ paintOverview(res[0],res[1],res[2],res[3]); })
      .catch(function(err){ console.warn('[overview] load failed:',err); });
  }

  /* ================= BILLING (LIVE) =================
   * Metered usage for the current calendar month, billed PER SEARCH (query),
   * de-duplicated per session (server-side). The server returns the
   * authoritative figures; we feed the live search count into the existing
   * billing math (billCompute) so every tile, the tier bar, and the estimator
   * update from one number. Labels stay "searches" (the markup default). */
  function loadBilling(){
    api.analyticsBilling(10000, 0.40).then(function(b){
      if(!b) return;
      state.billing=b;
      // Feed the live (de-duped) search count into the existing billing model.
      state.plan.searchesUsed = Number(b.searches_used||0);
      state.plan.projection   = Number(b.searches_used||0);
      if(b.free_allowance!=null){
        state.plan.plans.premium.free    = b.free_allowance;
        state.plan.plans.enterprise.free = b.free_allowance;
      }
      if(b.rate_per_1000!=null){ state.plan.plans.premium.rate = b.rate_per_1000; }
      renderBilling();
      renderEstimator();
      // sync estimator slider thumb + projection note to real figures
      var sl=$('#billSlider'); if(sl) sl.value=Math.min(Number(sl.max||200000), Number(b.searches_used||0));
      if(b.projected_searches!=null){ var pn=$('#tProjNote'); if(pn) pn.textContent='projected ~'+Number(b.projected_searches).toLocaleString()+' searches by cycle end'; }
      // authoritative estimated bill straight from the server (avoids rounding drift)
      if(b.estimated_total!=null){ var ba=$('#billAmt'); if(ba) ba.textContent='$'+Number(b.estimated_total).toFixed(2); }
    }).catch(function(err){ console.warn('[billing] load failed:',err); });
  }

  /* ================= PRODUCTS (LIVE) =================
   * Lists the real catalog from OpenSearch. Note: the index stores an in-stock
   * boolean (not an inventory count) and no SKU, so those cells reflect that. */
  function loadProducts(){
    api.analyticsProducts(200).then(function(list){
      if(!Array.isArray(list)) return;
      state.products=list.map(function(p){
        return { id:p.product_id, name:p.name||('Product '+p.product_id), sku:'ID '+p.product_id,
                 cat:p.category||'—', price:Number(p.price||0), image:p.image_url||'',
                 inv:(p.in_stock?'In stock':'Out of stock'), index:'Indexed', updated:'—' };
      });
      renderProducts(); updateCounts();
    }).catch(function(err){ console.warn('[products] load failed:',err); });
  }

  /* ================= SEARCH SETTINGS save/discard ================= */
  function snapshotSettings(){
    var o={};$$('[data-setting]').forEach(function(el){o[el.dataset.setting]=el.classList?(el.classList.contains('tog')?el.classList.contains('on'):el.value):el.value;});return o;
  }
  function applySettings(o){
    $$('[data-setting]').forEach(function(el){var k=el.dataset.setting;if(!(k in o))return;
      if(el.classList&&el.classList.contains('tog')){el.classList.toggle('on',!!o[k]);el.setAttribute('aria-checked',!!o[k]);}
      else el.value=o[k];
    });
  }
  $('#saveSettings').addEventListener('click',function(){savedSettings=snapshotSettings();showToast('Search settings saved');});
  $('#discardSettings').addEventListener('click',function(){if(savedSettings){applySettings(savedSettings);showToast('Changes discarded');}});

  /* ================= WIDGET preview ================= */
  function updateWidgetPreview(){
    var accent=$('#wAccent').value.trim()||'#E85D1F', radius=$('#wRadius').value.trim()||'14px', layout=$('#wLayout').value, frame=$('#pvFrame');
    frame.style.setProperty('--pv-accent',accent);$('#wSwatch').style.background=accent;
    frame.style.borderRadius=/^\d/.test(radius)?radius:'14px';
    frame.classList.toggle('compact',layout==='Compact');
    var showPrices=$('#wPrices').classList.contains('on');
    $$('.pv-price',frame).forEach(function(p){p.style.display=showPrices?'':'none';});
  }
  ['wAccent','wRadius'].forEach(function(id){$('#'+id).addEventListener('input',updateWidgetPreview);});
  $('#wLayout').addEventListener('change',updateWidgetPreview);
  $('#wTrigger').addEventListener('change',function(){showToast('Trigger set: '+this.value);});

  /* ================= PRODUCTS ================= */
  $('#prodSearch').addEventListener('input',function(){fx.prodSearch=this.value;renderProducts();});
  $('#fCat').addEventListener('change',function(){fx.cat=this.value;renderProducts();});
  $('#fIndex').addEventListener('change',function(){fx.index=this.value;renderProducts();});
  $('#productRows').addEventListener('click',function(e){var tr=e.target.closest('tr.clickable');if(tr)showToast('Product detail (demo)');});
  document.addEventListener('click',function(e){
    if(e.target.closest('#syncNow')){
      var pending=state.products.filter(function(p){return p.index==='Pending';});
      if(!pending.length){showToast('Catalog already up to date');return;}
      showToast('Sync started…');
      setTimeout(function(){pending.forEach(function(p){p.index='Indexed';p.updated='just now';});renderProducts();showToast(pending.length+' product'+(pending.length>1?'s':'')+' indexed');},900);
    }
  });

  /* ================= STORES ================= */
  $$('.connect-tile').forEach(function(t){
    t.addEventListener('click',function(){
      var remaining=state.planSlots-state.stores.length;
      if(remaining<=0){showToast('No store slots left — upgrade your plan');return;}
      var plat=t.dataset.platform;
      openModal({title:'Connect '+plat+' store',sub:'Authorize bCloud AI to sync this store\'s catalog.',submit:'Connect store',fields:[
        {key:'name',label:'Store name',placeholder:'Lumen — '+plat,required:true},
        {key:'domain',label:'Store domain',placeholder:plat==='Shopify'?'store.myshopify.com':'store.com',full:true}
      ],onSubmit:function(v){
        if(!v.name){showToast('Store name is required');return false;}
        state.stores.push({id:Date.now(),name:v.name,platform:plat,domain:v.domain||'—',products:0,status:'Syncing',sync:'syncing…',pct:5,bg:t.dataset.bg,letter:t.dataset.letter});
        renderStores();showToast(v.name+' connected · initial sync started');
      }});
    });
  });
  $('#storeList').addEventListener('click',function(e){var b=e.target.closest('.manage-store');if(b){var s=state.stores.filter(function(x){return x.id==b.dataset.id;})[0];if(s)showToast('Managing '+s.name+' (demo)');}});

  /* ================= BILLING (metered, purchased plan) ================= */
  function openChangePlan(preselect){
    var cur=state.plan.purchased;
    openModal({title:'Change plan',sub:'Choose the plan to bill this workspace on.',submit:'Confirm plan',fields:[
      {key:'plan',label:'Plan',type:'select',options:['Premium — $0.40 / 1,000 searches','Enterprise — $1.10 / 1,000 searches'],value:(preselect||cur)==='enterprise'?'Enterprise — $1.10 / 1,000 searches':'Premium — $0.40 / 1,000 searches',full:true}
    ],onSubmit:function(v){
      var picked=v.plan.indexOf('Enterprise')===0?'enterprise':'premium';
      if(picked===cur){showToast('Already on '+state.plan.plans[cur].name);return;}
      state.plan.purchased=picked;
      renderBilling();renderEstimator();
      showToast('Plan changed to '+state.plan.plans[picked].name);
    }});
  }
  $('#changePlan').addEventListener('click',function(){openChangePlan();});
  $('#updatePay').addEventListener('click',function(){showToast('Opening payment method (demo)');});
  $('#estPremium').addEventListener('click',function(){ if(state.plan.purchased!=='premium') openChangePlan('premium'); });
  $('#estEnterprise').addEventListener('click',function(){ if(state.plan.purchased!=='enterprise') openChangePlan('enterprise'); });
  $('#billSlider').addEventListener('input',function(){ state.plan.projection=+this.value; renderEstimator(); });
  $('#downloadInvoices').addEventListener('click',function(){
    var key=state.plan.purchased, rows=[['Invoice','Period','Searches','Billable','Amount','Plan']];
    state.invoices.forEach(function(i){var r=billCompute(i.searches,key);rows.push([i.id,i.period,i.searches,r.billable,r.total.toFixed(2),state.plan.plans[key].name]);});
    download('invoices.csv',toCSV(rows));showToast('Invoices exported');
  });
  $('#invoiceRows').addEventListener('click',function(e){var b=e.target.closest('.inv-pdf');if(b)showToast(b.dataset.id+' · PDF generated');});

  /* ================= SUPPORT ================= */
  $('#ticketSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('#ticketSeg button').forEach(function(x){x.classList.toggle('on',x===b);});fx.ticketStatus=b.dataset.st;renderTickets();});
  var ntForm=$('#newTicketForm');
  $('#newTicketBtn').addEventListener('click',function(){ntForm.classList.toggle('hide');if(!ntForm.classList.contains('hide'))ntForm.scrollIntoView({behavior:'smooth',block:'nearest'});});
  $('#cancelTicket').addEventListener('click',function(){ntForm.classList.add('hide');});
  $('#submitTicket').addEventListener('click',function(){
    var subj=$('#ntSubject').value.trim();if(!subj){showToast('Add a subject first');return;}
    var pr=$('#ntPriority').value,desc=$('#ntDesc').value.trim();
    var id='ST-'+(2042+state.tickets.length);
    state.tickets.unshift({id:id,subject:subj,priority:pr,status:'Open',updated:'just now',thread:[{who:'client',name:'Maya Lindqvist',text:desc||subj}]});
    $('#ntSubject').value='';$('#ntDesc').value='';ntForm.classList.add('hide');
    fx.ticketStatus='';$$('#ticketSeg button').forEach(function(b){b.classList.toggle('on',b.dataset.st==='');});
    renderTickets();showToast('Ticket '+id+' created');
  });
  var tdrawer=$('#tdrawer'),overlay=$('#overlay'),currentTicket=null;
  function openTicket(t){
    currentTicket=t;$('#tSubject').textContent=t.subject;$('#tId').textContent=t.id;
    $('#tPriority').className='badge '+prioCls[t.priority];$('#tPriority').innerHTML='<span class="d"></span>'+esc(t.priority);
    $('#tStatus').className='badge '+ticketStatusCls[t.status];$('#tStatus').innerHTML='<span class="d"></span>'+esc(t.status);
    $('#tThread').innerHTML=t.thread.map(function(m){return '<div class="msg '+m.who+'"><div class="mh">'+esc(m.name)+'</div>'+esc(m.text)+'</div>';}).join('');
    $('#tReply').value='';tdrawer.classList.add('show');overlay.classList.add('show');tdrawer.setAttribute('aria-hidden','false');
  }
  function closeDrawer(){tdrawer.classList.remove('show');overlay.classList.remove('show');closeModal();tdrawer.setAttribute('aria-hidden','true');}
  $('#ticketRows').addEventListener('click',function(e){var tr=e.target.closest('tr[data-id]');if(tr){var t=state.tickets.filter(function(x){return x.id===tr.dataset.id;})[0];if(t)openTicket(t);}});
  $$('.drawer-close').forEach(function(b){b.addEventListener('click',closeDrawer);});
  overlay.addEventListener('click',closeDrawer);
  $('#tSend').addEventListener('click',function(){if(!currentTicket)return;var v=$('#tReply').value.trim();if(!v){showToast('Write a reply first');return;}currentTicket.thread.push({who:'client',name:'Maya Lindqvist',text:v});if(currentTicket.status==='Resolved')currentTicket.status='Open';currentTicket.updated='just now';openTicket(currentTicket);renderTickets();showToast('Reply sent');});
  $('#tResolve').addEventListener('click',function(){if(!currentTicket)return;currentTicket.status='Resolved';currentTicket.updated='just now';renderTickets();showToast(currentTicket.id+' marked resolved');closeDrawer();});

  /* ================= ACCOUNT ================= */
  $('#saveProfile').addEventListener('click',function(){
    state.team[0].name=$('#acName').value;showToast('Profile saved');
  });
  $('#inviteMember').addEventListener('click',function(){
    openModal({title:'Invite team member',sub:'They\'ll get an email invite to this workspace.',submit:'Send invite',fields:[
      {key:'name',label:'Name',placeholder:'Jordan Lee',required:true},
      {key:'email',label:'Email',type:'email',placeholder:'jordan@lumen.com'},
      {key:'role',label:'Role',type:'select',options:['Viewer','Editor','Owner'],value:'Viewer'}
    ],onSubmit:function(v){
      if(!v.name){showToast('Name is required');return false;}
      var parts=v.name.trim().split(' '),ini=(parts[0][0]||'')+(parts[1]?parts[1][0]:'');
      var bgs=['linear-gradient(135deg,var(--g1a),var(--g1b))','linear-gradient(135deg,var(--g2a),var(--g2b))','linear-gradient(135deg,var(--lav),var(--g2a))','linear-gradient(135deg,var(--info),var(--g2a))'];
      state.team.push({name:v.name,email:v.email||'—',role:v.role,ini:ini.toUpperCase(),bg:bgs[state.team.length%bgs.length]});
      renderTeam();showToast('Invite sent to '+v.name);
    }});
  });
  $('#regenKey').addEventListener('click',function(){
    var hex='0123456789abcdef',s='';for(var i=0;i<16;i++)s+=hex[Math.floor(Math.random()*16)];
    $('#pubKey').textContent='sl_live_'+s; $('#secKey').textContent='sk_live_••••••••••••••'+s.slice(-4);
    showToast('API keys regenerated');
  });

  /* ================= MODAL engine ================= */
  var modal=$('#modal'),modalOverlay=$('#modalOverlay'),modalForm=$('#modalForm'),modalSubmit=$('#modalSubmit');
  function openModal(opts){
    $('#modalTitle').textContent=opts.title;$('#modalSub').textContent=opts.sub||'';modalSubmit.textContent=opts.submit||'Save';
    modalForm.innerHTML=opts.fields.map(function(f){
      var cls='field'+(f.full?' full':''),id='mf_'+f.key,ctrl;
      if(f.type==='select') ctrl='<select class="inp" data-key="'+f.key+'" id="'+id+'">'+f.options.map(function(o){return '<option'+(f.value===o?' selected':'')+'>'+esc(o)+'</option>';}).join('')+'</select>';
      else if(f.type==='textarea') ctrl='<textarea class="inp" data-key="'+f.key+'" id="'+id+'">'+esc(f.value||'')+'</textarea>';
      else ctrl='<input class="inp" type="'+(f.type||'text')+'" data-key="'+f.key+'" id="'+id+'" value="'+esc(f.value!=null?f.value:'')+'" placeholder="'+esc(f.placeholder||'')+'">';
      return '<div class="'+cls+'"><label for="'+id+'">'+esc(f.label)+'</label>'+ctrl+'</div>';
    }).join('');
    modalSubmit.onclick=function(){var vals={};$$('[data-key]',modalForm).forEach(function(el){vals[el.dataset.key]=el.value;});if(opts.onSubmit(vals)!==false)closeModal();};
    modalOverlay.classList.add('show');modal.classList.add('show');
    var first=modalForm.querySelector('.inp');if(first)setTimeout(function(){first.focus();},60);
  }
  function closeModal(){modal.classList.remove('show');modalOverlay.classList.remove('show');}
  $$('.modal-close').forEach(function(b){b.addEventListener('click',closeModal);});
  modalOverlay.addEventListener('click',closeModal);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeModal();closeDrawer();}});

  /* ================= CHARTS ================= */
  function NS(){return 'http://www.w3.org/2000/svg';}
  function pts(data,w,h,pad){var mn=Math.min.apply(null,data),mx=Math.max.apply(null,data),r=(mx-mn)||1;return data.map(function(v,i){return{x:pad+i*((w-2*pad)/(data.length-1)),y:(h-pad)-((v-mn)/r)*(h-2*pad)};});}
  function line(p){return p.map(function(o,i){return (i?'L':'M')+o.x.toFixed(1)+' '+o.y.toFixed(1);}).join(' ');}
  function spark(id,data,col){var s=$('#'+id);if(!s)return;var p=pts(data,88,34,3);var path=document.createElementNS(NS(),'path');path.setAttribute('d',line(p));path.setAttribute('fill','none');path.setAttribute('stroke',col);path.setAttribute('stroke-width','2');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');s.appendChild(path);}
  function area(id,data,stroke,fillTop,fillBot){
    var s=$('#'+id);if(!s)return;var vb=s.getAttribute('viewBox').split(' '),W=+vb[2],H=+vb[3],pad=14,p=pts(data,W,H,pad),gid='g_'+id+'_'+Math.floor(Math.random()*9999);
    var defs=document.createElementNS(NS(),'defs');defs.innerHTML='<linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+fillTop+'"/><stop offset="1" stop-color="'+fillBot+'"/></linearGradient>';s.appendChild(defs);
    for(var g=1;g<=3;g++){var y=pad+g*((H-2*pad)/4);var gl=document.createElementNS(NS(),'line');gl.setAttribute('x1',pad);gl.setAttribute('x2',W-pad);gl.setAttribute('y1',y);gl.setAttribute('y2',y);gl.setAttribute('stroke','#EFEFEA');gl.setAttribute('stroke-width','1');s.appendChild(gl);}
    var fill=document.createElementNS(NS(),'path');fill.setAttribute('d',line(p)+' L'+(W-pad)+' '+(H-pad)+' L'+pad+' '+(H-pad)+' Z');fill.setAttribute('fill','url(#'+gid+')');s.appendChild(fill);
    var st=document.createElementNS(NS(),'path');st.setAttribute('d',line(p));st.setAttribute('fill','none');st.setAttribute('stroke',stroke);st.setAttribute('stroke-width','2.4');st.setAttribute('stroke-linecap','round');st.setAttribute('stroke-linejoin','round');s.appendChild(st);
    var last=p[p.length-1],dot=document.createElementNS(NS(),'circle');dot.setAttribute('cx',last.x);dot.setAttribute('cy',last.y);dot.setAttribute('r','3.5');dot.setAttribute('fill',stroke);dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width','2');s.appendChild(dot);
  }

  /* ================= CSV ================= */
  function toCSV(rows){return rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(',');}).join('\n');}
  function download(name,text){var blob=new Blob([text],{type:'text/csv'});var u=URL.createObjectURL(blob);var a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);}

  /* ================= LIVE SEARCH DEMO (signature) ================= */
  var demoQ=$('#demoQ'),caret=$('#demoCaret'),box=$('#demoResults');
  var scenes=[
    {q:"warm jacket for winter hikes",r:[{t:"Alpine Down Parka",s:"Outerwear · 800-fill",p:"$189",sc:"0.94"},{t:"Summit Fleece Jacket",s:"Outerwear · windproof",p:"$98",sc:"0.89"},{t:"Trailline Insulated Vest",s:"Layering · packable",p:"$76",sc:"0.85"}]},
    {q:"something for a beach wedding",r:[{t:"Linen Resort Shirt",s:"Tops · breathable",p:"$64",sc:"0.92"},{t:"Coastal Midi Dress",s:"Dresses · floral",p:"$112",sc:"0.90"},{t:"Panama Straw Hat",s:"Accessories",p:"$42",sc:"0.83"}]}
  ];
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function renderResults(scene){
    box.innerHTML='';
    scene.r.forEach(function(item){
      var row=document.createElement('div');row.className='res';
      row.innerHTML='<div class="res-img"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 3l3 3 3-3 4 4-3 3v11H8V10L5 7z"/></svg></div><div class="res-main"><div class="res-title">'+item.t+'</div><div class="res-sub">'+item.s+'</div></div><div style="text-align:right;display:flex;flex-direction:column;gap:5px;align-items:flex-end"><span class="res-price">'+item.p+'</span><span class="res-score">'+item.sc+'</span></div>';
      box.appendChild(row);
    });
    return Array.prototype.slice.call(box.children);
  }
  if(reduce){demoQ.textContent=scenes[0].q;caret.style.display='none';renderResults(scenes[0]).forEach(function(r){r.classList.add('in');});}
  else{var si=0;(function play(){var scene=scenes[si],q=scene.q,ci=0;demoQ.textContent='';box.innerHTML='';(function type(){if(ci<=q.length){demoQ.textContent=q.slice(0,ci);ci++;setTimeout(type,55+Math.random()*45);}else{var rows=renderResults(scene);rows.forEach(function(r,k){setTimeout(function(){r.classList.add('in');},180+k*160);});setTimeout(function(){si=(si+1)%scenes.length;play();},4200);}})();})();}

  /* ================= INIT ================= */
  spark('sp-rev',[58,61,60,66,68,72,76,80,79,84.2],'rgba(255,255,255,.85)');
  spark('sp-s',[42,44,43,47,46,49,50,52.1],'#A855F7');
  spark('sp-ctr',[58,59,60,61,62,63,63.5,64.2],'#FF6B9D');
  spark('sp-cv',[6.2,6.5,6.6,6.9,7.0,7.3,7.6,7.8],'#15A34A');
  // Drive the volume/trend charts from server data when available (falls back to demo arrays).
  if (serverData && serverData.volData) {
    if (serverData.volData.searches && serverData.volData.searches.length) { volData.searches=serverData.volData.searches; }
    if (serverData.volData.conv && serverData.volData.conv.length) { volData.conv=serverData.volData.conv; }
  }
  area('chart-vol',volData.searches,'#121214','rgba(18,18,20,.10)','rgba(18,18,20,0)');
  loadAnalytics(30); // ANALYTICS view: fetch live data (overview/trend/funnel/top-searches) for the default 30d window
  loadOverview();    // OVERVIEW view: live KPIs + volume chart + top searches + no-results (30d)
  loadProducts();    // PRODUCTS view: live catalog list from OpenSearch
  loadBilling();     // BILLING view: live word-count metered usage for the current month
  renderTopSearches();renderZero();renderSyn();renderPerf();renderProducts();renderStores();renderBilling();renderEstimator();renderTickets();renderTeam();updateWidgetPreview();updateCounts();
  // Apply server-provided account/profile + active store into the (static) header & Account fields.
  if (serverData && serverData.account) {
    var __ac = serverData.account;
    var __setVal = function(id,v){ var el=$('#'+id); if(el&&v!=null) el.value=v; };
    var __setTxt = function(id,v){ var el=$('#'+id); if(el&&v!=null) el.textContent=v; };
    __setVal('acName', __ac.company); __setVal('acOwner', __ac.owner); __setVal('acEmail', __ac.email);
    if(__ac.pubKey) __setTxt('pubKey', __ac.pubKey);
    if(__ac.secKey) __setTxt('secKey', __ac.secKey);
    if(__ac.company){ var __bs=document.querySelector('.brand-sub'); if(__bs) __bs.textContent='for '+__ac.company; }
  }
  if (state.activeStore){ var __sl=$('#storeLabel'); if(__sl) __sl.textContent=state.activeStore; var __ss=$('#saveStore'); if(__ss) __ss.textContent=state.activeStore; }
  // Apply server-computed KPI headline numbers (Overview revenue/searches/CTR/conversion).
  if (serverData && serverData.kpis) {
    try {
      var __k = serverData.kpis;
      var __vals = document.querySelectorAll('#view-overview .kpis .kpi .val');
      if (__vals.length >= 4) {
        if (__k.revenue != null) __vals[0].textContent = __k.revenue;
        if (__k.searches != null) __vals[1].textContent = __k.searches;
        if (__k.ctr != null) __vals[2].textContent = __k.ctr;
        if (__k.conversion != null) __vals[3].textContent = __k.conversion;
      }
      var __an = $('#anSearches'); if (__an && __k.searches != null) __an.textContent = __k.searches;
    } catch (e) {}
  }
  savedSettings=snapshotSettings();
}