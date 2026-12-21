
const D=window.__D;
const LIVE=location.protocol.startsWith("http")&&!D.hosted;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const usd=n=>"$"+Math.round(+n||0).toLocaleString("en-US");
const J=s=>{try{return typeof s==="string"?JSON.parse(s):(s||[])}catch(e){return[]}};
const byId=Object.fromEntries(D.investors.map(i=>[i.id,i]));
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";clearTimeout(t._h);t._h=setTimeout(()=>t.style.display="none",2600)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast("Copied")}catch(e){prompt("Copy:",t)}}
async function api(p,b,cmd){
  if(!LIVE){copy(cmd);toast("Copied command: run it in the career-os folder");return null}
  const r=await fetch(p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});const j=await r.json();
  if(!r.ok){toast(j.error||"Failed");return null} return j}
const reload=()=>LIVE?setTimeout(()=>location.reload(),500):0;

const TABS=[["overview","Overview"],["today","Today",D.queue.length],["investors","Investors",D.investors.length],["replies","Replies",D.replies.length],
 ["deck","Deck views",D.views.length],["round","Round"],["grants","Grants",D.grants.length],["playbook","Playbook"],["apps","Applications",D.apps.length],["jobs","Jobs",D.jobs.length]];
$("#nav").innerHTML=TABS.map(([k,l,n])=>`<button data-k="${k}">${l}${n!=null?`<span class="n">${n}</span>`:""}</button>`).join("");
function show(k){document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.k===k));document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===k));history.replaceState(null,"","#"+k)}
$("#nav").onclick=e=>{const b=e.target.closest("button");if(b)show(b.dataset.k)};
if(D.hosted){$("#title").innerHTML=`<span class="brand">${esc(D.startup.name||"PanUrgos")}</span> ${esc(D.title||"")}`}else{$("#title").textContent=(D.startup.name||"Startup")+" command centre"}
$("#gen").innerHTML=D.hosted?`Snapshot ${esc(D.generated.replace("T"," ").slice(0,16))} · read-only: buttons copy the command to run on your laptop · <a href="#" id="relock">Lock</a>`:"Updated "+esc(D.generated.replace("T"," "))+(LIVE?" · live":" · file view: buttons copy commands");
if(D.hosted)$("#relock").onclick=e=>{e.preventDefault();location.reload()};

const tip=$("#tt");function hoverTip(el,txt){el.addEventListener("mousemove",e=>{tip.textContent=txt;tip.style.display="block";tip.style.left=(e.clientX+12)+"px";tip.style.top=(e.clientY+12)+"px"});el.addEventListener("mouseleave",()=>tip.style.display="none")}

/* ---------- overview */
(function(){const k=D.kpi;const pct=k.goal?Math.min(100,100*k.committed/k.goal):0;
 const miss=D.missing.length?`<div class="banner">Fill in <b>${esc(D.missing.join(", "))}</b> in <code>config/startup.json</code>. Investor notes are not drafted until PanUrgos details are real.</div>`:"";
 const tiles=[[k.to_send,"messages to send today"],[k.live,"live conversations"],[k.opens7,"deck opens, last 7 days"],[k.meetings,"meetings"],
  [k.investors,"investors in pipeline"],[k.contacted,"contacted so far"],[usd(k.committed),"committed (soft + hard)"],[k.jobs_a+" / "+k.jobs_b,"jobs: tier A / B"]];
 const next=D.investors.filter(i=>["replied","interested","meeting","diligence","soft_commit"].includes(i.stage)).slice(0,8);
 $("#overview").innerHTML=miss+`<div class="grid">${tiles.map(([v,l])=>`<div class="card kpi"><div class="v">${esc(v)}</div><div class="l">${l}</div></div>`).join("")}</div>
 <div class="two"><div><h2>Investor funnel</h2><div class="card" id="funnel"></div></div>
 <div><h2>Round</h2><div class="card"><div class="kpi"><span class="v">${usd(k.committed)}</span> <span class="muted">of ${k.goal?usd(k.goal):"target not set"}</span></div>
 <div class="prog" role="img" aria-label="${Math.round(pct)}% of round committed"><div style="width:${pct}%"></div></div><div class="small muted">${Math.round(pct)}% committed · ${usd(k.hard)} signed or wired</div></div>
 <h2>Needs you next</h2><div class="card">${next.length?next.map(i=>`<div style="margin:6px 0"><a href="#" data-inv="${i.id}">${esc(i.name)}</a> <span class="chip">${esc(i.stage)}</span><div class="small muted">${esc(i.next_action||"")}</div></div>`).join(""):'<span class="muted">No live conversations yet.</span>'}</div></div></div>`;
 const max=Math.max(1,...D.funnel.map(f=>f.n));
 $("#funnel").innerHTML=D.funnel.map(f=>`<div class="frow"><span>${f.label}</span><div class="ftrack"><div class="fbar" style="width:${100*f.n/max}%"></div></div><span class="fnum">${f.n}</span></div>`).join("")+
  `<div class="small muted" style="margin-top:8px">Counts everyone who reached each stage or beyond.</div>`;
 document.querySelectorAll("#funnel .frow").forEach((r,i)=>{const f=D.funnel[i],prev=i?D.funnel[i-1].n:0;hoverTip(r,`${f.label}: ${f.n}`+(i&&prev?` (${Math.round(100*f.n/prev)}% of ${D.funnel[i-1].label})`:""))});
})();

/* ---------- today */
const KIND={li_note:"LinkedIn connection note",li_msg:"LinkedIn message (after they accept)",email:"Email",intro_request:"Intro request to your contact (forwardable)",followup1:"Follow-up 1 (day 3: new data point)",
 followup2:"Follow-up 2 (day 7: progress)",followup3:"Follow-up 3 (day 14: close the loop)",thank_you:"Thank-you (send today: 24-hour rule)",checkin:"1-week check-in",decline_response:"Reply to their pass (ask why, keep the door open)",
 hm_note:"LinkedIn note to the hiring manager",hm_email:"Email to the hiring manager",referral_ask:"Referral ask (forwardable)",offer_timing:"Offer timing note (real offer only)"};
function renderToday(){const q=D.queue;
 if(!q.length){$("#today").innerHTML='<div class="card muted">Nothing to send today. Run <code>python inv.py daily</code> to find investors and draft notes.</div>';return}
 $("#today").innerHTML=`<p class="muted small">Send each one yourself, then press Sent. LinkedIn: open the profile, Connect, Add a note, paste. Keep it to about 15 to 20 connection requests a day.</p>`+q.map(t=>{
  const lint=J(t.lint).filter(x=>x[0]==="FAIL");const wp=J(t.warm_paths);
  const link=t.channel==="email"?(t.email?`<a href="mailto:${esc(t.email)}?subject=${encodeURIComponent(t.subject||"")}&body=${encodeURIComponent(t.body)}">Open in email</a>`:'<span class="muted">no email found yet</span>')
   :t.channel==="intro"?(wp[0]&&wp[0].url?`<a href="${esc(wp[0].url)}" target="_blank" rel="noopener">${esc(wp[0].who)} on LinkedIn</a>`:esc(wp[0]?wp[0].who:""))
   :(t.linkedin?`<a href="${esc(t.linkedin)}" target="_blank" rel="noopener">Open LinkedIn</a>`:`<a href="https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent((t.partner||"")+" "+t.name)}" target="_blank" rel="noopener">Search LinkedIn</a>`);
  return `<div class="card q"><div class="qh"><div><b><a href="#" data-inv="${t.investor_id}">${esc(t.name)}</a></b> <span class="chip">fit ${t.fit??"?"}</span> <span class="muted">${esc(KIND[t.kind]||t.kind)}${t.partner?" · "+esc(t.partner):""}</span></div><div class="small">${link}</div></div>
  ${t.subject?`<div class="small" style="margin:6px 0">Subject: <b>${esc(t.subject)}</b></div>`:""}
  <textarea data-tid="${t.id}">${esc(t.body)}</textarea>
  ${lint.length?`<div class="warn">⚠ Check: ${esc(lint.map(x=>x[1]).join("; "))}</div>`:""}
  <div class="tools" style="margin:8px 0 0"><button class="btn" data-copy="${t.id}">Copy</button><button class="btn p" data-mark="${t.id}" data-s="sent">Sent</button>
  <button class="btn" data-mark="${t.id}" data-s="skipped">Skip</button>${LIVE?`<button class="btn" data-save="${t.id}">Save edit</button>`:""}<span class="small muted">${t.body.length} chars</span></div></div>`}).join("");
}
renderToday();
$("#today").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.copy){copy(document.querySelector(`textarea[data-tid="${b.dataset.copy}"]`).value)}
 if(b.dataset.mark){if(await api("/api/mark",{id:+b.dataset.mark,status:b.dataset.s},`python inv.py mark ${b.dataset.mark} ${b.dataset.s}`)){toast("Marked "+b.dataset.s);reload()}}
 if(b.dataset.save){const v=document.querySelector(`textarea[data-tid="${b.dataset.save}"]`).value;if(await api("/api/edit",{id:+b.dataset.save,body:v},"")){toast("Saved")}}});

/* ---------- investors */
let sortK="fit",sortD=-1;
function renderInv(){const f=($("#if")||{}).value||"",sf=($("#is")||{}).value||"";
 const rows=D.investors.filter(i=>(!sf||i.stage===sf)&&(!f||(i.name+" "+(i.partner||"")+" "+(i.thesis||"")+" "+(i.sectors||"")).toLowerCase().includes(f.toLowerCase())))
  .sort((a,b)=>{const x=a[sortK]??"",y=b[sortK]??"";return (x>y?1:x<y?-1:0)*sortD});
 const cols=[["name","Investor"],["fit","Fit"],["tier","Tier"],["stage","Stage"],["kind","Type"],["partner","Partner"],["stages","Invests at"],["next_action","Next step"]];
 $("#invt").innerHTML=`<thead><tr>${cols.map(([k,l])=>`<th data-k="${k}">${l}${sortK===k?(sortD>0?" ↑":" ↓"):""}</th>`).join("")}<th>Warm</th></tr></thead><tbody>`+
  rows.map(i=>`<tr class="click" data-inv="${i.id}"><td><b>${esc(i.name)}</b><div class="small muted">${esc((i.fit_why||"").slice(0,90))}</div></td><td>${i.fit??""}</td><td>${i.tier?"T"+i.tier:""}</td><td><span class="chip">${esc(i.stage)}</span></td><td>${esc(i.kind||"")}</td><td>${esc(i.partner||"")}</td><td>${esc(i.stages||"")}</td><td class="small">${esc(i.next_action||"")}</td><td>${J(i.warm_paths).length?"✓":""}</td></tr>`).join("")+"</tbody>";
 $("#icount").textContent=rows.length+" shown"}
$("#investors").innerHTML=`<div class="tools"><input id="if" placeholder="Search name, partner, thesis" size="32"><select id="is"><option value="">All stages</option>${D.stages.map(s=>`<option>${s}</option>`).join("")}</select><span class="muted small" id="icount"></span></div><table id="invt"></table>`;
$("#if").oninput=renderInv;$("#is").onchange=renderInv;
$("#invt").addEventListener("click",e=>{const th=e.target.closest("th");if(th&&th.dataset.k){sortD=sortK===th.dataset.k?-sortD:-1;sortK=th.dataset.k;renderInv()}});
renderInv();

/* ---------- drawer */
document.addEventListener("click",e=>{const a=e.target.closest("[data-inv]");if(a&&!e.target.closest("button")){e.preventDefault();openInv(+a.dataset.inv)}});
function openInv(id){const i=byId[id];if(!i)return;const dr=$("#drawer");
 const deals=J(i.deals),port=J(i.portfolio),wp=J(i.warm_paths);const tch=D.touches.filter(t=>t.investor_id===id),rep=D.replies.filter(r=>r.investor_id===id);
 const pt=D.page_time.filter(p=>p.investor_id===id).sort((a,b)=>a.page-b.page);
 dr.innerHTML=`<div class="qh"><h2 style="margin:0">${esc(i.name)}</h2><button class="btn" id="xd">Close</button></div>
 <p><span class="chip">${esc(i.stage)}</span> <span class="chip">fit ${i.fit??"?"}</span> ${i.kind?`<span class="chip">${esc(i.kind)}</span>`:""}</p>
 <p class="small">${i.partner?"Partner: <b>"+esc(i.partner)+"</b><br>":""}${i.thesis?"Thesis: "+esc(i.thesis)+"<br>":""}${i.stages?"Stages: "+esc(i.stages)+"<br>":""}${i.sectors?"Sectors: "+esc(i.sectors)+"<br>":""}
 ${i.cheque_min_usd||i.cheque_max_usd?"Cheque: "+usd(i.cheque_min_usd)+" to "+usd(i.cheque_max_usd)+"<br>":""}
 ${[["linkedin","LinkedIn"],["website","Website"],["twitter","X"]].filter(([k])=>i[k]).map(([k,l])=>`<a href="${esc(i[k])}" target="_blank" rel="noopener">${l}</a>`).join(" · ")}${i.email?" · "+esc(i.email):""}</p>
 <p class="small muted">Why this fit: ${esc(i.fit_why||"not scored")}</p>
 ${wp.length?`<h2>Warm paths</h2>${wp.map(w=>`<div class="small">• ${esc(w.text)}</div>`).join("")}`:""}
 <h2>Move stage</h2><div class="tools"><select id="dst">${D.stages.map(s=>`<option ${s===i.stage?"selected":""}>${s}</option>`).join("")}</select><button class="btn p" id="dsb">Set</button></div>
 <h2>Log a reply</h2><textarea id="drt" placeholder="Paste their reply. It gets sorted, the stage moves, and other pending messages are cancelled."></textarea>
 <div class="tools" style="margin-top:6px"><button class="btn p" id="drb">Sort reply</button></div><div id="drr" class="small"></div>
 <h2>Log a commitment</h2><div class="tools"><input id="dca" placeholder="Amount in USD" size="14"><select id="dck"><option>soft</option><option>hard</option><option>wired</option></select><button class="btn" id="dcb">Log</button></div>
 ${pt.length?`<h2>Deck: time per page</h2>${pt.map(p=>`<div class="frow"><span>Page ${p.page}</span><div class="ftrack"><div class="fbar" style="width:${100*p.secs/Math.max(...pt.map(x=>x.secs||1))}%"></div></div><span class="fnum">${p.secs}s</span></div>`).join("")}`:""}
 <h2>Messages</h2>${tch.length?tch.map(t=>`<div class="small" style="margin:6px 0"><span class="chip">${esc(t.kind)}</span> <span class="chip">${esc(t.status)}</span> ${esc((t.sent_at||t.created||"").slice(0,10))}<div class="muted">${esc(t.body.slice(0,240))}</div></div>`).join(""):'<span class="muted small">None yet.</span>'}
 ${rep.length?`<h2>Replies</h2>${rep.map(r=>`<div class="small" style="margin:6px 0"><span class="chip">${esc(r.label)}</span> ${esc(r.received.slice(0,10))}<div class="muted">${esc(r.text.slice(0,300))}</div><div>Next: ${esc(r.next_step||"")}</div></div>`).join("")}`:""}
 ${deals.length?`<h2>Recent deals</h2>${deals.slice(0,10).map(d=>`<div class="small">• ${esc(d.company||"")} ${esc(d.round||"")} ${d.usd_m?"$"+d.usd_m+"M":""} <span class="muted">${esc(d.date||"")}</span> ${d.url?`<a href="${esc(d.url)}" target="_blank" rel="noopener">source</a>`:""}</div>`).join("")}`:""}
 ${port.length?`<h2>Portfolio</h2><div class="small">${port.slice(0,15).map(p=>esc(typeof p==="string"?p:p.company)).join(", ")}</div>`:""}
 ${i.notes?`<h2>Notes</h2><div class="small muted" style="white-space:pre-wrap">${esc(i.notes)}</div>`:""}
 <h2>Before a meeting</h2><code class="small">python inv.py brief ${i.id}</code>`;
 dr.classList.add("on");
 $("#xd").onclick=()=>dr.classList.remove("on");
 $("#dsb").onclick=async()=>{const s=$("#dst").value;if(await api("/api/stage",{id,stage:s},`python inv.py stage ${id} ${s}`)){toast("Stage set");reload()}};
 $("#dcb").onclick=async()=>{const a=$("#dca").value.replace(/,/g,""),k=$("#dck").value;if(!+a)return toast("Enter an amount");if(await api("/api/commit",{id,amount:+a,kind:k},`python inv.py commit ${id} ${a} ${k}`)){toast("Logged");reload()}};
 $("#drb").onclick=async()=>{const t=$("#drt").value.trim();if(!t)return;const r=await api("/api/reply",{id,text:t},`python inv.py reply ${id} "${t.replace(/"/g,"'")}"`);
  if(r){$("#drr").innerHTML=`<p><b>${esc(r.label)}</b>: ${esc(r.summary||"")}<br>Next: ${esc(r.next_step||"")}</p>${r.suggested_reply?`<textarea>${esc(r.suggested_reply)}</textarea>`:""}`}};
}
addEventListener("keydown",e=>{if(e.key==="Escape")$("#drawer").classList.remove("on")});

/* ---------- replies, deck, round, grants, jobs */
function table(rows,cols,empty){return rows.length?`<table><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr ${r.investor_id||r.id?`class="click" data-inv="${r.investor_id||r.id}"`:""}>${cols.map(c=>`<td>${c[2]?c[2](r):esc(r[c[0]]??"")}</td>`).join("")}</tr>`).join("")}</tbody></table>`:`<div class="card muted">${empty}</div>`}
$("#replies").innerHTML=table(D.replies,[["received","Date",r=>esc(r.received.slice(0,10))],["name","Investor",r=>"<b>"+esc(r.name)+"</b>"],["label","Type",r=>`<span class="chip">${esc(r.label)}</span>`],["summary","Summary"],["next_step","Next step"]],
 "No replies yet. Paste a reply into an investor's panel, or send <code>/reply Name: text</code> to the Telegram bot.");
$("#deck").innerHTML=`<p class="muted small">Each investor gets their own deck link (<code>python inv.py deck-link &lt;investor&gt;</code>). Opens ping you on Telegram.</p>`+
 table(D.views,[["name","Investor",r=>"<b>"+esc(r.name)+"</b>"],["stage","Stage",r=>`<span class="chip">${esc(r.stage)}</span>`],["opens","Opens"],["pages","Pages seen"],["secs","Time spent",r=>Math.round((r.secs||0)/60*10)/10+" min"],["last","Last opened",r=>esc((r.last||"").replace("T"," ").slice(0,16))]],"No deck views yet.");
(function(){const k=D.kpi,pct=k.goal?Math.min(100,100*k.committed/k.goal):0;
 $("#round").innerHTML=`<div class="card"><div class="kpi"><span class="v">${usd(k.committed)}</span> <span class="muted">committed of ${k.goal?usd(k.goal):"target (set raise_usd in config/startup.json)"}</span></div>
 <div class="prog"><div style="width:${pct}%"></div></div><div class="small muted">${Math.round(pct)}% · ${usd(k.hard)} signed or wired · ${usd(Math.max(0,k.goal-k.committed))} to go</div></div><h2>Commitments</h2>`+
 table(D.commitments,[["name","Investor",r=>"<b>"+esc(r.name)+"</b>"],["kind","Type",r=>`<span class="chip">${esc(r.kind)}</span>`],["amt","Amount",r=>usd(r.amt)]],"No commitments yet. Log one from an investor's panel.")})();
$("#grants").innerHTML=`<p class="muted small">Non-dilutive money and programmes. Amounts and rules change: check each site before applying.</p>`+
 table(D.grants,[["name","Programme",r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener"><b>${esc(r.name)}</b></a><div class="small muted">${esc(r.org||"")}</div>`],["kind","Type",r=>`<span class="chip">${esc(r.kind)}</span>`],["amount","What you get"],["eligibility","Who can apply"],["fit","Fit"],["deadline","Deadline"],
 ["status","Status",r=>`<select data-g="${esc(r.key)}">${["new","applying","applied","won","rejected","not relevant"].map(s=>`<option ${s===r.status?"selected":""}>${s}</option>`).join("")}</select>`]],"No programmes yet.");
$("#grants").addEventListener("change",async e=>{const s=e.target.closest("select[data-g]");if(s&&await api("/api/grant",{key:s.dataset.g,status:s.value},`(grant status: run the app with python inv.py app)`))toast("Saved")});

const HOWTO=`<div class="card howto"><h2 style="margin-top:0">How we proceed</h2>
<div class="two"><div><h3>Fundraising (the main goal)</h3><ol>
<li><b>Now to 3 Jan: prepare.</b> Fill the gaps in <code>config/startup.json</code> (earned secret, competitors, bottom-up market, pilot pricing, runway, SAFE or iSAFE). Add a team slide and the real contact email to the deck. Fill the data room.</li>
<li><b>Build relationships first.</b> LinkedIn connection notes with no pitch to tier 2 and 3 investors, about 15 a day. Send intro sheets to IIT Roorkee contacts (<code>inv.py intro-sheets</code>).</li>
<li><b>January weeks 1 and 2: warm-up meetings</b> with tiers 2 and 3. Log each with <code>inv.py met</code>; the thank-you goes the same day.</li>
<li><b>January week 3: tier 1</b> meetings packed into 3 to 5 days, with a real decision date. Never invent interest.</li>
<li><b>Every pass</b>: send the drafted reply, read <code>inv.py nos</code>, change one thing in the pitch.</li>
</ol></div><div><h3>Jobs (alongside)</h3><ol>
<li>Add numbers to your facts and your LinkedIn and GitHub links (readiness says "fix first").</li>
<li><code>python run.py all</code> then <code>python jobs.py sync</code> for new roles; apply to tiers 2 and 3 first.</li>
<li>Ask for a referral before applying wherever a path exists; follow up on day 3, 7 and 14.</li>
<li>Thank-you the same day after every interview; log rejections with <code>jobs.py reject</code>.</li>
</ol>
<h3>Rhythm</h3><ol><li><b>Daily, 15 minutes:</b> Today tab, send, press Sent, paste replies.</li>
<li><b>Mondays:</b> <code>inv.py plan</code> and <code>jobs.py plan</code>, fix the bottleneck, then <code>inv.py publish</code> to refresh this page.</li>
<li><b>Monthly:</b> investor update to everyone engaged or "not yet"; note to mentors and referrers.</li></ol></div></div></div>`;
/* ---------- playbook */
(function(){const P=D.playbook;
 function side(title,ready,plan,cmd,files){
  if(!ready)return `<div class="card"><h2 style="margin-top:0">${title}</h2><span class="muted">Not run yet: <code>${cmd}</code></span></div>`;
  const v=ready.verdict||["",""];const bn=plan&&plan.bn;
  return `<div><h2>${title}</h2><div class="banner" style="border-color:var(--${v[0]==="launch"||v[0]==="go"?"good":"warning"})"><b>${esc(v[0])}</b>: ${esc(v[1])}</div>
  ${bn?`<div class="card" style="margin-bottom:12px"><div class="small muted">Bottleneck now</div><div class="kpi"><span class="v" style="font-size:20px">${esc(bn.constraint)}</span></div><div class="small">${esc(bn.why)}</div><div class="small"><b>Fix:</b> ${esc(bn.fix)}</div></div>`:""}
  <div class="card"><div class="small muted" style="margin-bottom:4px">13 proof points (1 to 5; launch bar: 4+ on 8 of them)</div>
  ${ready.scores.map(x=>`<div class="frow pb" data-tip="${esc(x.label+": "+x.score+"/5. "+x.why)}"><span class="small">${esc(x.label)}</span><div class="ftrack"><div class="fbar" style="width:${20*x.score}%"></div></div><span class="fnum">${x.score}/5</span></div>`).join("")}</div>
  ${plan&&plan.next?`<h2>Next 14 days</h2><div class="card">${plan.next.map(a=>`<div class="small" style="margin:5px 0">☐ <b>${esc(a[0])}</b>: ${esc(a[1])}</div>`).join("")}</div>`:""}
  <p class="small muted">Full write-ups: ${files.map(f=>`<code>${f}</code>`).join(" · ")}. Re-run <code>${cmd}</code> weekly.</p></div>`}
 const fp=P.fund.plan||{},pm=fp.pm;
 $("#playbook").innerHTML=HOWTO+`<p class="muted small" style="margin-top:14px">Three fundraising skills built in (playbooks/README.md), run on your live data, and the same tactics applied to the job search.</p><div class="two">`+
  side("Fundraising",P.fund.ready,P.fund.plan,"python inv.py plan",["output/fundraise/plan.md","narrative.md","pitch_review.md","qa_prep.md","nos_log.md"])+
  side("Job search",P.jobs.ready,P.jobs.plan,"python jobs.py plan",["output/jobsearch/plan.md","story.md","review.md","qa_prep.md","rejections_log.md"])+`</div>`+
  (pm?`<h2>Fundraising pipeline math</h2><div class="grid">${[[pm.guessed?"set raise_usd":pm.yeses_needed,"cheques needed"],[pm.guessed?"?":Math.round(100*pm.reply_rate)+"%","expected reply rate"],[pm.guessed?"?":pm.contacts_needed,"investors to contact"],[pm.contacts_per_week,"new investors a week"],[fp.tiers?fp.tiers[1]+" / "+fp.tiers[2]+" / "+fp.tiers[3]:"","tiers 1 / 2 / 3"],[P.fund.pitch?P.fund.pitch.score+"/55":"not run","pitch review score"]].map(([v,l])=>`<div class="card kpi"><div class="v">${esc(v)}</div><div class="l">${l}</div></div>`).join("")}</div>`:"");
 document.querySelectorAll("#playbook .pb").forEach(r=>hoverTip(r,r.dataset.tip));
})();

/* ---------- applications */
function renderApps(){const q=D.app_queue;
 const qh=q.length?`<h2>To send today (${q.length})</h2>`+q.map(t=>{const lint=J(t.lint).filter(x=>x[0]==="FAIL");
  const link=t.channel==="referral"&&t.referrer_url?`<a href="${esc(t.referrer_url)}" target="_blank" rel="noopener">${esc(t.referrer)} on LinkedIn</a>`:t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener">Posting</a>`:"";
  return `<div class="card q"><div class="qh"><div><b>${esc(t.company)}</b> <span class="muted">${esc(t.role||"")}</span> ${t.tier?`<span class="chip">T${t.tier}</span>`:""} <span class="muted">${esc(KIND[t.kind]||t.kind)}</span></div><div class="small">${link}</div></div>
  ${t.subject?`<div class="small" style="margin:6px 0">Subject: <b>${esc(t.subject)}</b></div>`:""}<textarea data-aid="${t.id}">${esc(t.body)}</textarea>
  ${lint.length?`<div class="warn">⚠ Check: ${esc(lint.map(x=>x[1]).join("; "))}</div>`:""}
  <div class="tools" style="margin:8px 0 0"><button class="btn" data-acopy="${t.id}">Copy</button><button class="btn p" data-amark="${t.id}" data-s="sent">Sent</button><button class="btn" data-amark="${t.id}" data-s="skipped">Skip</button></div></div>`}).join(""):"";
 const by={};D.apps.forEach(a=>by[a.stage]=(by[a.stage]||0)+1);
 $("#apps").innerHTML=`<p class="muted small">Job applications run with the fundraising playbook: tiers, referrals first, follow-ups on day 3, 7 and 14, thank-you the same day after every interview. You apply and send; nothing is submitted for you. Commands: <code>python jobs.py</code>.</p>
 <div class="grid">${["target","applied","screen","interview","final","offer","rejected"].map(k=>`<div class="card kpi"><div class="v">${by[k]||0}</div><div class="l">${k}</div></div>`).join("")}</div>${qh}<h2>All applications</h2>`+
 table(D.apps.map(a=>Object.assign({},a,{_id:a.id,id:undefined})),[["company","Company",a=>`<b>${esc(a.company)}</b>${a.referrer?`<div class="small muted">referral: ${esc(a.referrer)}</div>`:""}`],["role","Role",a=>a.url?`<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.role)}</a>`:esc(a.role)],
  ["tier","Tier",a=>a.tier?"T"+a.tier:""],["stage","Stage",a=>`<select data-ast="${a._id}">${D.app_stages.map(s=>`<option ${s===a.stage?"selected":""}>${s}</option>`).join("")}</select>`],
  ["pass_reason","Why not",a=>esc(a.pass_reason||"")],["next_action","Next step",a=>`<span class="small">${esc(a.next_action||"")}</span>`]],"No applications yet. Run <code>python run.py all</code>, then <code>python jobs.py sync</code>.");
}
renderApps();
$("#apps").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.acopy)copy(document.querySelector(`textarea[data-aid="${b.dataset.acopy}"]`).value);
 if(b.dataset.amark&&await api("/api/appmark",{id:+b.dataset.amark,status:b.dataset.s},`python jobs.py mark ${b.dataset.amark} ${b.dataset.s}`)){toast("Marked "+b.dataset.s);reload()}});
$("#apps").addEventListener("change",async e=>{const s=e.target.closest("select[data-ast]");if(s&&await api("/api/appstage",{id:+s.dataset.ast,stage:s.value},`python jobs.py stage ${s.dataset.ast} ${s.value}`))toast("Stage set")});
$("#jobs").innerHTML=`<p class="muted small">From the job search (<code>python run.py all</code>). Tier A and B roles that are still open.</p>`+
 table(D.jobs,[["company","Company",r=>"<b>"+esc(r.company)+"</b>"],["title","Role",r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>`],["tier","Tier",r=>`<span class="chip">${esc(r.tier)}</span>`],["fit","Fit"],["location","Location"],["pay","Pay"],["user_status","Status"]],
 "No screened jobs yet. Run <code>python run.py all</code>.");
show((location.hash||"#overview").slice(1));
