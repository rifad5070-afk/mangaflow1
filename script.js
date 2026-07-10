(function(){window.MANGAFLOW_API='';var c=document.getElementById('particles');var cols=['rgba(123,97,255,0.4)','rgba(36,245,162,0.3)','rgba(255,107,53,0.3)','rgba(255,255,255,0.2)'];for(var i=0;i<20;i++){var p=document.createElement('div');p.className='particle';p.style.left=Math.random()*100+'%';p.style.background=cols[Math.floor(Math.random()*cols.length)];p.style.animationDuration=(15+Math.random()*25)+'s';p.style.animationDelay=Math.random()*20+'s';var sz=2+Math.random()*4;p.style.width=sz+'px';p.style.height=sz+'px';c.appendChild(p)}})();
const ICO={chevUp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',chevDown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>',stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>',info:'<svg viewBox="0 0 24 24" fill="none" stroke="#7B61FF" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',ok:'<svg viewBox="0 0 24 24" fill="none" stroke="#24F5A2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11.5 14.5 16 9.5"/></svg>',err:'<svg viewBox="0 0 24 24" fill="none" stroke="#FF4D6A" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'};
const S={panels:[],sel:-1,voices:[],voiceIdx:0,rate:1,previewing:false,exporting:false,expCancel:false,idC:0};
const $=id=>document.getElementById(id);
const dropZ=$('dropZ'),fileIn=$('fileIn'),pList=$('pList'),emptyS=$('emptyS');
const pCount=$('pCount'),noSel=$('noSel'),editor=$('editor'),imgArea=$('imgArea'),imgWrap=$('imgWrap');
const prevImg=$('prevImg'),prevBadge=$('prevBadge'),prevDims=$('prevDims');
const scLabel=$('scLabel'),scTa=$('scTa'),wCount=$('wCount'),durDisp=$('durDisp');
const rateSl=$('rateSl'),rateVal=$('rateVal');
const btnPrev=$('btnPrev'),btnExp=$('btnExp'),btnSpeak=$('btnSpeak');
const expModal=$('expModal'),expProg=$('expProg'),expPct=$('expPct');
const expTime=$('expTime'),expStat=$('expStat'),btnCancelExp=$('btnCancelExp');
const btnClear=$('btnClear'),totalDur=$('totalDur'),expRes=$('expRes');
const genId=()=>++S.idC;
const estDur=(t,r)=>{r=r||S.rate;if(!t||!t.trim())return 3;return Math.max(2,t.trim().split(/\s+/).length/(2.5*r)+1)};
const fmtDur=s=>s.toFixed(1)+'s';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function toast(msg,type){type=type||'info';const ic={info:ICO.info,success:ICO.ok,error:ICO.err};const t=document.createElement('div');t.className='toast '+type;t.innerHTML=(ic[type]||ICO.info)+'<span>'+msg+'</span>';$('toasts').appendChild(t);setTimeout(()=>t.remove(),3200)}
function roundRect(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,Math.min(w,h)/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function updTotalDur(){if(!S.panels.length){totalDur.style.display='none';return}totalDur.textContent=fmtDur(S.panels.reduce((s,p)=>s+p.dur,0));totalDur.style.display='inline'}
const TTS_PROVIDERS={
  edge:{name:"Edge TTS",voices:{
    en:[{id:"en-US-AriaNeural",name:"Aria (F)",gen:"F"},{id:"en-US-GuyNeural",name:"Guy (M)",gen:"M"},{id:"en-GB-SoniaNeural",name:"Sonia (F)",gen:"F"},{id:"en-GB-RyanNeural",name:"Ryan (M)",gen:"M"},{id:"en-AU-NatashaNeural",name:"Natasha (F)",gen:"F"},{id:"en-IN-NeerjaNeural",name:"Neerja (F)",gen:"F"},{id:"en-IN-PrabhatNeural",name:"Prabhat (M)",gen:"M"}],
    hi:[{id:"hi-IN-SwaraNeural",name:"Swara (F)",gen:"F"},{id:"hi-IN-MadhurNeural",name:"Madhur (M)",gen:"M"}],
    bn:[{id:"bn-BD-NabanitaNeural",name:"Nabanita (F)",gen:"F"},{id:"bn-BD-BashkarNeural",name:"Bashkar (M)",gen:"M"}],
    ja:[{id:"ja-JP-NanamiNeural",name:"Nanami (F)",gen:"F"},{id:"ja-JP-KeitaNeural",name:"Keita (M)",gen:"M"}],
    zh:[{id:"zh-CN-XiaoxiaoNeural",name:"Xiaoxiao (F)",gen:"F"},{id:"zh-CN-YunxiNeural",name:"Yunxi (M)",gen:"M"},{id:"zh-TW-HsiaoChenNeural",name:"HsiaoChen (F)",gen:"F"},{id:"zh-TW-YunJheNeural",name:"YunJhe (M)",gen:"M"}],
    ko:[{id:"ko-KR-SunHiNeural",name:"SunHi (F)",gen:"F"},{id:"ko-KR-InJoonNeural",name:"InJoon (M)",gen:"M"}],
    ar:[{id:"ar-SA-ZariyahNeural",name:"Zariyah (F)",gen:"F"},{id:"ar-SA-HamedNeural",name:"Hamed (M)",gen:"M"}],
    es:[{id:"es-ES-ElviraNeural",name:"Elvira (F)",gen:"F"},{id:"es-ES-AlvaroNeural",name:"Alvaro (M)",gen:"M"},{id:"es-MX-DaliaNeural",name:"Dalia (F)",gen:"F"}],
    fr:[{id:"fr-FR-DeniseNeural",name:"Denise (F)",gen:"F"},{id:"fr-FR-HenriNeural",name:"Henri (M)",gen:"M"}],
    de:[{id:"de-DE-KatjaNeural",name:"Katja (F)",gen:"F"},{id:"de-DE-ConradNeural",name:"Conrad (M)",gen:"M"}],
    pt:[{id:"pt-BR-FranciscaNeural",name:"Francisca (F)",gen:"F"},{id:"pt-BR-AntonioNeural",name:"Antonio (M)",gen:"M"}],
    ru:[{id:"ru-RU-SvetlanaNeural",name:"Svetlana (F)",gen:"F"},{id:"ru-RU-DmitryNeural",name:"Dmitry (M)",gen:"M"}]
  }},
  browser:{name:"Browser TTS",voices:{}}
};
let allVoices=[],currentProvider="edge",credits=parseInt(localStorage.getItem("mf_credits")||"100");
function loadAllVoices(){allVoices=speechSynthesis.getVoices()}
loadAllVoices();
if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=loadAllVoices;
const ttsProvider=document.getElementById("ttsProvider"),langSel=document.getElementById("langSel"),voiceSelEl=document.getElementById("voiceSel"),voiceField=document.getElementById("voiceField"),creditCount=document.getElementById("creditCount");
if(creditCount)creditCount.textContent=credits;
function useCredit(n){if(credits<n)return false;credits-=n;localStorage.setItem("mf_credits",credits);if(creditCount)creditCount.textContent=credits;return true}
ttsProvider&&ttsProvider.addEventListener("change",function(){currentProvider=ttsProvider.value;langSel.dispatchEvent(new Event("change"))});
langSel&&langSel.addEventListener("change",function(){
  const lang=langSel.value;
  if(!lang){voiceField.style.display="none";voiceSelEl.innerHTML='<option value="">Select language first</option>';return}
  voiceSelEl.innerHTML="";
  if(currentProvider==="edge"){
    const voices=(TTS_PROVIDERS.edge.voices[lang]||[]);
    if(!voices.length){voiceSelEl.innerHTML='<option value="">No Edge voices</option>';}
    else{voices.forEach(function(v,i){const o=document.createElement("option");o.value=v.id;o.textContent=v.name;if(i===0)o.selected=true;voiceSelEl.appendChild(o)})}
  }else{
    const vl={"en":"en","hi":"hi","bn":"bn","ja":"ja","zh":"zh","ko":"ko","ar":"ar","es":"es","fr":"fr","de":"de","pt":"pt","ru":"ru"};
    const prefix=vl[lang]||lang;
    const matched=allVoices.filter(function(v){return(v.lang||"").toLowerCase().startsWith(prefix)});
    if(!matched.length){voiceSelEl.innerHTML='<option value="">No browser voices</option>';}
    else{matched.forEach(function(v,i){const o=document.createElement("option");o.value=v.name;o.textContent=v.name.replace(/Microsoft |Google /,"");if(i===0)o.selected=true;voiceSelEl.appendChild(o)})}
  }
  voiceField.style.display="";
  voiceField.style.animation="fadeUp 0.25s ease";
});
voiceSelEl&&voiceSelEl.addEventListener("change",function(){recalcDur()});
let payStep=1,selectedPlan=null,selectedMethod=null;
const planData={free:{name:'MangaFlow (Free)',price:'FREE',usd:'Limited time — All Pro features'},monthly:{name:'Pro Monthly',price:'৳199/mo',usd:'~$1.70/mo'},yearly:{name:'Pro Yearly',price:'৳1499/yr',usd:'~$12.70/yr'}};
const methodData={bkash:{name:'bKash',color:'#E31E4C'},nagad:{name:'Nagad',color:'#FF8800'},rocket:{name:'Rocket',color:'#800080'},upi:{name:'UPI / GPay',color:'#0070D1'},card:{name:'Card',color:'var(--secondary)'},paypal:{name:'PayPal',color:'#003087'}};
function openPayment(){payStep=1;selectedPlan=null;selectedMethod=null;updatePayUI();document.getElementById("paymentModal").style.display="flex"}
function closePayment(){document.getElementById("paymentModal").style.display="none";payStep=1;selectedPlan=null;selectedMethod=null}
function showPayStep(n){payStep=n;updatePayUI()}
function nextPayStep(){if(payStep===1&&!selectedPlan)return;if(payStep===1&&selectedPlan==="free"){showPayStep(4);setTimeout(function(){toast("Welcome to MangaFlow! All features unlocked.","success");setTimeout(function(){closePayment()},2000)},1500);return}if(payStep===2&&!selectedMethod)return;if(payStep===3){confirmPayment();return}showPayStep(payStep+1)}
function prevPayStep(){if(payStep>1)showPayStep(payStep-1)}
function selectPlan(plan){selectedPlan=plan;document.querySelectorAll(".pay-plan").forEach(function(el){el.classList.remove("selected")});document.querySelector('.pay-plan[data-plan="'+plan+'"]').classList.add("selected");document.getElementById("payNext1").disabled=false}
function selectMethod(method){selectedMethod=method;document.querySelectorAll(".pay-btn").forEach(function(el){el.classList.remove("selected")});document.querySelector('.pay-btn[data-method="'+method+'"]').classList.add("selected");document.getElementById("payNext2").disabled=false}
function updatePayUI(){
document.querySelectorAll(".pay-step").forEach(function(el){el.style.display="none"});
document.getElementById("payStep"+payStep).style.display="";
var dots=document.querySelectorAll(".step-dot");var dotCtn=document.getElementById("stepDots");
if(selectedPlan==="free"){dotCtn.style.display="none"}else{dotCtn.style.display=""}
var sub=document.getElementById("paySub");
if(payStep===1)sub.textContent=selectedPlan==="free"?"MangaFlow is free for a limited time!":"Choose your plan to unlock everything";
else if(payStep===2)sub.textContent="Select your payment method";
else if(payStep===3)sub.textContent="Review and confirm your purchase";
else if(payStep===4)sub.textContent=selectedPlan==="free"?"Activating your free access...":"Processing your payment";
if(payStep===2&&selectedPlan){var p=planData[selectedPlan];document.getElementById("payPlanSummary").innerHTML='<div><span class="summary-label">Selected plan</span><br>'+p.name+'</div><span class="summary-price">'+p.price+'</span>'}
if(payStep===3){var pd=planData[selectedPlan],md=methodData[selectedMethod];document.getElementById("confirmPlan").textContent=pd.name;document.getElementById("confirmMethod").textContent=md.name;document.getElementById("confirmPrice").textContent=pd.price}
if(payStep===4){if(selectedPlan==="free"){document.getElementById("redirectText").textContent="Welcome to MangaFlow!";document.getElementById("redirectSub").textContent="All Pro features are now unlocked — enjoy!"}else{document.getElementById("redirectProvider").textContent=methodData[selectedMethod].name}}
}
function confirmPayment(){showPayStep(4);setTimeout(function(){toast("Redirecting to "+methodData[selectedMethod].name+"...","success");setTimeout(function(){closePayment()},2000)},1500)}
document.getElementById("btnUpgrade")&&document.getElementById("btnUpgrade").addEventListener("click",function(){openPayment()});
document.getElementById("payClose")&&document.getElementById("payClose").addEventListener("click",function(){closePayment()});
document.getElementById("paymentModal")&&document.getElementById("paymentModal").addEventListener("click",function(e){if(e.target===this)closePayment()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.getElementById("paymentModal").style.display==="flex")closePayment()});voiceSelEl&&voiceSelEl.addEventListener("change",function(){S.voiceIdx=parseInt(voiceSelEl.value||"0");recalcDur()});


rateSl.addEventListener('input',()=>{S.rate=parseFloat(rateSl.value);rateVal.textContent=S.rate.toFixed(1)+'x';recalcDur()});
function recalcDur(){S.panels.forEach(p=>p.dur=estDur(p.script));updDurDisp();renderList();updTotalDur()}
let splitFileQueue=[];
function addPanels(files){splitFileQueue=[];for(const f of files){if(f.type.startsWith('image/'))splitFileQueue.push(f)}if(splitFileQueue.length)return openNextSplitFile()}
function openNextSplitFile(){if(!splitFileQueue.length)return;const f=splitFileQueue.shift();const rd=new FileReader();rd.onload=e=>{const im=new Image();im.onload=()=>openSplitWithImage(im);im.src=e.target.result};rd.readAsDataURL(f)}
function delPanel(i){S.panels.splice(i,1);if(!S.panels.length){S.sel=-1;showNoSel()}else if(S.sel>=S.panels.length)selPanel(S.panels.length-1);else if(S.sel===i)selPanel(Math.min(i,S.panels.length-1));else if(S.sel>i)S.sel--;renderList();updBtns();updTotalDur()}
function movePanel(i,d){const j=i+d;if(j<0||j>=S.panels.length)return;[S.panels[i],S.panels[j]]=[S.panels[j],S.panels[i]];if(S.sel===i)S.sel=j;else if(S.sel===j)S.sel=i;renderList()}
function drawHalfToCanvas(panel,maxW,maxH){const c=document.createElement('canvas');const ir=panel.sw/panel.sh;const ar=maxW/maxH;let dw,dh;if(ir>ar){dw=maxW;dh=maxW/ir}else{dh=maxH;dw=maxH*ir}const dpr=window.devicePixelRatio||1;c.width=Math.round(dw*dpr);c.height=Math.round(dh*dpr);c.style.width=Math.round(dw)+'px';c.style.height=Math.round(dh)+'px';const ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.imageSmoothingQuality='high';ctx.drawImage(panel.srcImg,panel.sx,panel.sy,panel.sw,panel.sh,0,0,dw,dh);return c}
function selPanel(i){if(i<0||i>=S.panels.length)return;S.sel=i;const p=S.panels[i];noSel.style.display='none';editor.style.display='flex';const aW=imgArea.clientWidth-32;const aH=imgArea.clientHeight-32;if(aW&&aH){const ir=p.sw/p.sh;const ar=aW/aH;let dw,dh;if(ir>ar){dw=aW;dh=aW/ir}else{dh=aH;dw=aH*ir}imgWrap.style.width=Math.round(dw)+'px';imgWrap.style.height=Math.round(dh)+'px';const dpr=window.devicePixelRatio||1;const pc=document.createElement('canvas');pc.width=Math.round(dw*dpr);pc.height=Math.round(dh*dpr);const ctx=pc.getContext('2d');ctx.scale(dpr,dpr);ctx.imageSmoothingQuality='high';ctx.drawImage(p.srcImg,p.sx,p.sy,p.sw,p.sh,0,0,dw,dh);prevImg.src=pc.toDataURL('image/png');prevImg.style.width='100%';prevImg.style.height='100%';prevImg.style.objectFit='fill'}const hLabel=p.half==='L'?'Left':p.half==='R'?'Right':p.half==='T'?'Top':'Bottom';const hClass=p.half==='L'?'half-l':p.half==='R'?'half-r':p.half==='T'?'half-l':'half-r';prevBadge.innerHTML='P'+(i+1)+' <span class="half-b '+hClass+'">'+p.half+'</span>';prevDims.textContent=p.sw+' x '+p.sh+'px';scLabel.textContent='Panel '+(i+1)+' ('+hLabel+') — Script';scTa.value=p.script;updWCount();updDurDisp();renderList()}
function showNoSel(){noSel.style.display='flex';editor.style.display='none'}
function renderList(){pList.querySelectorAll('.pcard').forEach(e=>e.remove());emptyS.style.display=S.panels.length?'none':'flex';pCount.textContent=S.panels.length;btnClear.style.display=S.panels.length?'flex':'none';S.panels.forEach((p,i)=>{const c=document.createElement('div');c.className='pcard'+(i===S.sel?' active':'');const th=document.createElement('div');th.className='pcard-th';const tc=drawHalfToCanvas(p,96,72);tc.style.width='100%';tc.style.height='100%';tc.className='';th.appendChild(tc);const inf=document.createElement('div');inf.className='pcard-info';const top=document.createElement('div');top.className='pcard-top';const nm=document.createElement('span');nm.className='pcard-name';const hClass=p.half==='L'?'half-l':p.half==='R'?'half-r':p.half==='T'?'half-l':'half-r';nm.innerHTML='P'+(i+1)+' <span class="half-b '+hClass+'">'+p.half+'</span> '+p.name;const db=document.createElement('span');db.className='pcard-dur mono';db.textContent=fmtDur(p.dur);top.appendChild(nm);top.appendChild(db);const sp=document.createElement('div');sp.className='pcard-script';sp.textContent=p.script||'No script yet';const ctrls=document.createElement('div');ctrls.className='pcard-ctrls';const mkB=(ic,cls,fn)=>{const b=document.createElement('button');b.className='btn-i '+(cls||'');b.innerHTML=ic;if(fn)b.onclick=e=>{e.stopPropagation();fn()};return b};const bU=mkB(ICO.chevUp,'',()=>movePanel(i,-1));bU.disabled=i===0;const bD=mkB(ICO.chevDown,'',()=>movePanel(i,1));bD.disabled=i===S.panels.length-1;const bX=mkB(ICO.trash,'dng',()=>delPanel(i));ctrls.append(bU,bD,bX);inf.append(top,sp,ctrls);c.append(th,inf);c.onclick=()=>selPanel(i);pList.appendChild(c)})}
function updWCount(){const t=scTa.value.trim();const w=t?t.split(/\s+/).length:0;wCount.textContent=w+' word'+(w!==1?'s':'')}
function updDurDisp(){const p=S.panels[S.sel];if(p)durDisp.textContent=fmtDur(p.dur)}
function updBtns(){const ok=S.panels.length>0&&!S.previewing&&!S.exporting;btnPrev.disabled=!ok;btnExp.disabled=!ok}
scTa.addEventListener('input',()=>{if(S.sel<0)return;const p=S.panels[S.sel];p.script=scTa.value;p.dur=estDur(p.script);updWCount();updDurDisp();updTotalDur();const cards=pList.querySelectorAll('.pcard');if(cards[S.sel]){const sp=cards[S.sel].querySelector('.pcard-script');if(sp)sp.textContent=p.script||'No script yet';const db=cards[S.sel].querySelector('.pcard-dur');if(db)db.textContent=fmtDur(p.dur)}});
function speak(text){return new Promise(resolve=>{if(!text||!text.trim()){resolve();return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.trim());if(S.voices.length)u.voice=S.voices[S.voiceIdx];u.rate=S.rate;u.pitch=1;u.onend=resolve;u.onerror=()=>resolve();speechSynthesis.speak(u)})}
btnSpeak.addEventListener('click',async()=>{if(S.sel<0)return;const p=S.panels[S.sel];if(!p.script.trim()){toast('Write a script first','info');return}btnSpeak.disabled=true;btnSpeak.innerHTML=ICO.mute+' Playing...';await speak(p.script);btnSpeak.disabled=false;btnSpeak.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19"/><path d="M19.07 4.93a10 10 0 010 14.14"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg> Speak'});
btnPrev.addEventListener('click',()=>{if(S.previewing){S.previewing=false;speechSynthesis.cancel();return}startPreview()});
async function startPreview(){S.previewing=true;updBtns();btnPrev.innerHTML=ICO.stop+' Stop';speechSynthesis.cancel();const cards=()=>pList.querySelectorAll('.pcard');for(let i=0;i<S.panels.length;i++){if(!S.previewing)break;selPanel(i);cards().forEach(c=>c.classList.remove('playing'));if(cards()[i])cards()[i].classList.add('playing');const p=S.panels[i];if(p.script.trim()){await speak(p.script)}else{await wait(p.dur*1000)}if(S.previewing&&i<S.panels.length-1)await wait(200)}S.previewing=false;speechSynthesis.cancel();cards().forEach(c=>c.classList.remove('playing'));btnPrev.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg> Preview All';updBtns()}
function drawFrame(ctx,cv,panel,idx){const w=cv.width,h=cv.height;ctx.fillStyle='#000000';ctx.fillRect(0,0,w,h);const ir=panel.sw/panel.sh;const cr=w/h;let dw,dh,dx,dy;if(ir>cr){dw=w;dh=w/ir;dx=0;dy=(h-dh)/2}else{dh=h;dw=h*ir;dx=(w-dw)/2;dy=0}ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(panel.srcImg,panel.sx,panel.sy,panel.sw,panel.sh,dx,dy,dw,dh);const hLabel=panel.half==='L'?'L':panel.half==='R'?'R':panel.half==='T'?'T':'B';const bt='P'+(idx+1)+' '+hLabel;ctx.font='bold 13px -apple-system, BlinkMacSystemFont, sans-serif';const bw=ctx.measureText(bt).width+18;const bh=26;ctx.fillStyle='rgba(0,0,0,0.7)';roundRect(ctx,14,14,bw,bh,5);ctx.fill();ctx.fillStyle='#7B61FF';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bt,14+bw/2,14+bh/2);if(panel.script&&panel.script.trim()){const txt=panel.script.trim();const pad=20;const maxW=w-pad*2;const fs=Math.max(13,Math.min(18,w/65));ctx.font=fs+'px -apple-system, BlinkMacSystemFont, sans-serif';const words=txt.split(/\s+/);const lines=[];let cur='';for(const wd of words){const test=cur?cur+' '+wd:wd;if(ctx.measureText(test).width>maxW){if(cur)lines.push(cur);cur=wd}else cur=test}if(cur)lines.push(cur);const show=lines.slice(0,5);const lh=fs*1.6;const blkH=show.length*lh+pad*1.3;const grd=ctx.createLinearGradient(0,h-blkH-28,0,h);grd.addColorStop(0,'rgba(0,0,0,0)');grd.addColorStop(0.25,'rgba(0,0,0,0.6)');grd.addColorStop(1,'rgba(0,0,0,0.92)');ctx.fillStyle=grd;ctx.fillRect(0,h-blkH-28,w,blkH+28);ctx.textAlign='left';ctx.textBaseline='top';show.forEach((ln,li)=>{const y=h-blkH+pad*0.35+li*lh;ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillText(ln,pad+1,y+1);ctx.fillStyle='#ffffff';ctx.fillText(ln,pad,y)})}}
async function holdFor(dur,cv,panel,idx,elapsed,total,setProg){return new Promise(resolve=>{const t0=Date.now(),ms=dur*1000;const ctx=cv.getContext('2d');(function tick(){if(S.expCancel){resolve();return}drawFrame(ctx,cv,panel,idx);setProg(elapsed+(Date.now()-t0)/1000);if(Date.now()-t0<ms)requestAnimationFrame(tick);else resolve()})()})}
async function fadeOut(cv,panel,idx,ms,elapsed,total,setProg){return new Promise(resolve=>{const t0=Date.now();const ctx=cv.getContext('2d');(function tick(){if(S.expCancel){resolve();return}const p=Math.min(1,(Date.now()-t0)/ms);drawFrame(ctx,cv,panel,idx);ctx.fillStyle='rgba(0,0,0,'+p+')';ctx.fillRect(0,0,cv.width,cv.height);setProg(elapsed+p*ms/1000);if(p<1)requestAnimationFrame(tick);else resolve()})()})}
async function fadeIn(cv,panel,idx,ms,elapsed,total,setProg){return new Promise(resolve=>{const t0=Date.now();const ctx=cv.getContext('2d');(function tick(){if(S.expCancel){resolve();return}const p=Math.min(1,(Date.now()-t0)/ms);drawFrame(ctx,cv,panel,idx);ctx.fillStyle='rgba(0,0,0,'+(1-p)+')';ctx.fillRect(0,0,cv.width,cv.height);setProg(elapsed+p*ms/1000);if(p<1)requestAnimationFrame(tick);else resolve()})()})}
if(btnExp)btnExp.addEventListener('click',exportVideo);if(btnCancelExp)btnCancelExp.addEventListener('click',()=>{S.expCancel=true});if(expModal)expModal.addEventListener('click',e=>{if(e.target===expModal)S.expCancel=true});
async function exportVideo(){if(!S.panels.length)return;if(typeof HTMLCanvasElement.prototype.captureStream!=='function'){toast('Canvas capture not supported. Use Chrome or Edge.','error');return}if(typeof MediaRecorder==='undefined'){toast('MediaRecorder not supported.','error');return}S.exporting=true;S.expCancel=false;updBtns();if(expModal)expModal.style.display='flex';if(expProg)expProg.style.width='0%';if(expPct)expPct.textContent='0%';if(expRes)expRes.style.display='none';await document.fonts.ready;let maxW=0,maxH=0;S.panels.forEach(p=>{maxW=Math.max(maxW,p.sw);maxH=Math.max(maxH,p.sh)});const sc=Math.min(1080/maxW,2160/maxH,1);const cw=Math.max(720,Math.round(maxW*sc));const ch=Math.max(480,Math.round(maxH*sc));if(expRes)expRes.style.display='block';if(expRes)expRes.textContent='Resolution: '+cw+' x '+ch+'px\nSource: '+maxW+' x '+maxH+'px (half page)';const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const ctx=cv.getContext('2d');let mime='';for(const t of['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']){if(MediaRecorder.isTypeSupported(t)){mime=t;break}}if(!mime){toast('No supported video format. Try Chrome.','error');closeExp();return}if(expRes)expRes.textContent+='\nCodec: '+mime;const stream=cv.captureStream(30);const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8000000});const chunks=[];let recStarted=false;rec.ondataavailable=e=>{if(e.data&&e.data.size>0){chunks.push(e.data);recStarted=true}};rec.onerror=e=>{if(!S.expCancel)toast('Recording error: '+(e.error?e.error.message:'Unknown'),'error')};rec.onstop=()=>{if(S.expCancel){toast('Export cancelled','info');closeExp();return}if(!chunks.length||!recStarted){toast('No video data captured. Try Chrome or Edge.','error');closeExp();return}const blob=new Blob(chunks,{type:mime});const sizeMB=(blob.size/1048576).toFixed(1);try{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='mangaflow-'+Date.now()+'.webm';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},3000);toast('Video exported - '+sizeMB+' MB','success')}catch(err){toast('Download failed.','error')}closeExp()};try{rec.start(100)}catch(e){toast('Failed to start recording.','error');closeExp();return}const trMs=350;let totalSec=S.panels.reduce((s,p)=>s+p.dur,0);totalSec+=(S.panels.length-1)*(trMs*2/1000)+0.5;function setProg(el){const pct=Math.min(100,(el/totalSec)*100);if(expProg)expProg.style.width=pct+'%';if(expPct)expPct.textContent=Math.round(pct)+'%';expTime.textContent='Remaining: '+Math.max(0,totalSec-el).toFixed(1)+'s'}let elapsed=0;for(let i=0;i<S.panels.length;i++){if(S.expCancel)break;const p=S.panels[i];if(expStat)expStat.textContent='Panel '+(i+1)+'/'+S.panels.length+' - '+p.name;await holdFor(p.dur,cv,p,i,elapsed,totalSec,setProg);elapsed+=p.dur;if(S.expCancel)break;if(i<S.panels.length-1){await fadeOut(cv,p,i,trMs,elapsed,totalSec,setProg);elapsed+=trMs/1000;if(S.expCancel)break;await fadeIn(cv,S.panels[i+1],i+1,trMs,elapsed,totalSec,setProg);elapsed+=trMs/1000}}if(!S.expCancel){ctx.fillStyle='#000';ctx.fillRect(0,0,cw,ch);await wait(500);setProg(totalSec)}try{rec.stop()}catch(e){closeExp()}}
function closeExp(){S.exporting=false;S.expCancel=false;if(expModal)expModal.style.display='none';updBtns()}
dropZ.addEventListener('click',()=>fileIn.click());fileIn.addEventListener('change',e=>{if(e.target.files.length)addPanels(e.target.files);e.target.value=''});
['dragenter','dragover'].forEach(ev=>{dropZ.addEventListener(ev,e=>{e.preventDefault();dropZ.classList.add('over')})});
['dragleave','drop'].forEach(ev=>{dropZ.addEventListener(ev,e=>{e.preventDefault();dropZ.classList.remove('over')})});
dropZ.addEventListener('drop',e=>{if(e.dataTransfer.files.length)addPanels(e.dataTransfer.files)});
const sidebar=$('sidebar');
['dragenter','dragover'].forEach(ev=>{sidebar.addEventListener(ev,e=>{e.preventDefault();dropZ.classList.add('over')})});
['dragleave','drop'].forEach(ev=>{sidebar.addEventListener(ev,e=>{e.preventDefault();dropZ.classList.remove('over')})});
sidebar.addEventListener('drop',e=>{e.preventDefault();dropZ.classList.remove('over');if(e.dataTransfer.files.length)addPanels(e.dataTransfer.files)});
btnClear.addEventListener('click',()=>{if(!S.panels.length)return;S.panels=[];S.sel=-1;showNoSel();renderList();updBtns();updTotalDur();toast('All panels cleared','info')});
document.addEventListener('keydown',e=>{if(e.target===scTa){if(e.key==='Escape')scTa.blur();return}if((e.key==='Delete'||e.key==='Backspace')&&S.sel>=0){e.preventDefault();delPanel(S.sel)}});
let rTimer;window.addEventListener('resize',()=>{clearTimeout(rTimer);rTimer=setTimeout(()=>{if(S.sel>=0&&S.panels[S.sel])selPanel(S.sel)},150)});
renderList();updBtns();


  const splitModal = $('splitModal');
  const splitUpload = $('splitUpload');
  const splitFileIn = $('splitFileIn');
  const splitPreviewWrap = $('splitPreviewWrap');
  const splitPreview = $('splitPreview');
  const splitImg = $('splitImg');
  const splitLine = $('splitLine');
  const splitLabelLeft = $('splitLabelLeft');
  const splitLabelRight = $('splitLabelRight');
  const splitSlider = $('splitSlider');
  const splitPosVal = $('splitPosVal');
  const splitCenterBtn = $('splitCenterBtn');
  const splitResult = $('splitResult');
  const splitCanvasLeft = $('splitCanvasLeft');
  const splitCanvasRight = $('splitCanvasRight');
  const splitDimsLeft = $('splitDimsLeft');
  const splitDimsRight = $('splitDimsRight');
  const splitConfirmBtn = $('splitConfirmBtn');
  const splitCancelBtn = $('splitCancelBtn');
  const splitClose = $('splitClose');
  const btnSplitTool = $('btnSplitTool');
  const splitDirH = $('splitDirH');
  const splitDirV = $('splitDirV');
  const splitRatio = $('splitRatio');
  const splitCardLabelL = $('splitCardLabelL');
  const splitCardLabelR = $('splitCardLabelR');

  let splitImage = null;
  let splitPos = 50;
  let splitDir = 'horizontal'; // horizontal = left/right, vertical = top/bottom
  let isDragging = false;

  const RATIO_PRESETS = { 'free': null, '1:1': 1, '2:3': 2/3, '3:4': 3/4, '9:16': 9/16, '16:9': 16/9 };

  btnSplitTool.addEventListener('click', () => {
    resetSplitTool();
    splitModal.style.display = 'flex';
  });

  function closeSplitModal() {
    splitModal.style.display = 'none';
    resetSplitTool();
  }
  splitClose.addEventListener('click', closeSplitModal);
  splitCancelBtn.addEventListener('click', closeSplitModal);
  splitModal.addEventListener('click', e => { if (e.target === splitModal) closeSplitModal(); });

  function resetSplitTool() {
    splitImage = null;
    splitPos = 50;
    splitDir = 'horizontal';
    splitUpload.style.display = '';
    splitPreviewWrap.style.display = 'none';
    splitResult.style.display = 'none';
    splitConfirmBtn.style.display = 'none';
    splitSlider.value = 50;
    splitPosVal.textContent = '50%';
    splitImg.src = '';
    splitRatio.value = 'free';
    updateDirUI();
  }

  function updateDirUI() {
    const isH = splitDir === 'horizontal';
    splitDirH.classList.toggle('active', isH);
    splitDirV.classList.toggle('active', !isH);
    splitLine.classList.toggle('horizontal', !isH);
    if (isH) {
      splitLabelLeft.textContent = 'LEFT';
      splitLabelRight.textContent = 'RIGHT';
      splitLabelLeft.className = 'split-label split-label-left';
      splitLabelRight.className = 'split-label split-label-right';
      if (splitCardLabelL) splitCardLabelL.textContent = 'Left Half';
      if (splitCardLabelR) splitCardLabelR.textContent = 'Right Half';
    } else {
      splitLabelLeft.textContent = 'TOP';
      splitLabelRight.textContent = 'BOTTOM';
      splitLabelLeft.className = 'split-label split-label-left split-label-top';
      splitLabelRight.className = 'split-label split-label-right split-label-bottom';
      if (splitCardLabelL) splitCardLabelL.textContent = 'Top Half';
      if (splitCardLabelR) splitCardLabelR.textContent = 'Bottom Half';
    }
    updateSplitLine();
  }

  splitDirH.addEventListener('click', () => { splitDir = 'horizontal'; updateDirUI(); });
  splitDirV.addEventListener('click', () => { splitDir = 'vertical'; updateDirUI(); });
  splitRatio.addEventListener('change', () => { applyRatioConstraint(); updateSplitLine(); });

  function applyRatioConstraint() {
    if (!splitImage) return;
    const ratioVal = RATIO_PRESETS[splitRatio.value];
    if (!ratioVal) return;
    const w = splitImage.naturalWidth;
    const h = splitImage.naturalHeight;
    if (splitDir === 'horizontal') {
      const splitPx = Math.round(ratioVal * h);
      splitPos = Math.max(10, Math.min(90, (splitPx / w) * 100));
    } else {
      const splitPx = Math.round(ratioVal * w);
      splitPos = Math.max(10, Math.min(90, (splitPx / h) * 100));
    }
    splitSlider.value = Math.round(splitPos);
  }

  splitUpload.addEventListener('click', () => splitFileIn.click());
  splitFileIn.addEventListener('change', e => {
    if (e.target.files.length) loadSplitFile(e.target.files[0]);
    e.target.value = '';
  });
  ['dragenter','dragover'].forEach(ev => {
    splitUpload.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); splitUpload.classList.add('drag-over'); });
  });
  ['dragleave','drop'].forEach(ev => {
    splitUpload.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); splitUpload.classList.remove('drag-over'); });
  });
  splitUpload.addEventListener('drop', e => {
    const files = e.dataTransfer.files;
    if (files.length) loadSplitFile(files[0]);
  });

  function loadSplitFile(file) {
    if (!file.type.startsWith('image/')) { toast('Please select an image file', 'error'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        splitImage = img;
        splitImg.src = ev.target.result;
        splitUpload.style.display = 'none';
        splitPreviewWrap.style.display = '';
        splitResult.style.display = '';
        splitConfirmBtn.style.display = '';
        updateSplitLine();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function openSplitWithImage(img) {
    splitImage = img;
    splitImg.src = img.src;
    splitUpload.style.display = 'none';
    splitPreviewWrap.style.display = '';
    splitResult.style.display = '';
    splitConfirmBtn.style.display = '';
    splitModal.style.display = 'flex';
    updateSplitLine();
  }

  function updateSplitLine() {
    if (!splitImage) return;
    const imgRect = splitImg.getBoundingClientRect();
    const previewRect = splitPreview.getBoundingClientRect();
    if (splitDir === 'horizontal') {
      const imgLeft = imgRect.left - previewRect.left;
      const imgWidth = imgRect.width;
      const pxPos = (splitPos / 100) * imgWidth;
      splitLine.style.left = (imgLeft + pxPos) + 'px';
      splitLine.style.top = '0';
      splitLine.style.width = '2px';
      splitLine.style.height = '100%';
      splitLabelLeft.style.left = '10px';
      splitLabelLeft.style.top = '';
      splitLabelLeft.style.right = '';
      splitLabelRight.style.right = '10px';
      splitLabelRight.style.top = '';
      splitLabelRight.style.bottom = '';
    } else {
      const imgTop = imgRect.top - previewRect.top;
      const imgHeight = imgRect.height;
      const pxPos = (splitPos / 100) * imgHeight;
      splitLine.style.top = (imgTop + pxPos) + 'px';
      splitLine.style.left = '0';
      splitLine.style.width = '100%';
      splitLine.style.height = '2px';
      splitLabelLeft.style.left = '50%';
      splitLabelLeft.style.top = '8px';
      splitLabelLeft.style.right = 'auto';
      splitLabelLeft.style.transform = 'translateX(-50%)';
      splitLabelRight.style.left = '50%';
      splitLabelRight.style.bottom = '8px';
      splitLabelRight.style.top = 'auto';
      splitLabelRight.style.right = 'auto';
      splitLabelRight.style.transform = 'translateX(-50%)';
    }
    splitPosVal.textContent = Math.round(splitPos) + '%';
    splitSlider.value = splitPos;
    renderSplitResult();
  }

  function renderSplitResult() {
    if (!splitImage) return;
    const w = splitImage.naturalWidth;
    const h = splitImage.naturalHeight;
    const dpr = window.devicePixelRatio || 1;
    const maxPreviewH = 200;
    let s1w, s1h, s2w, s2h, sx1, sy1, sw1, sh1, sx2, sy2, sw2, sh2;
    if (splitDir === 'horizontal') {
      const splitPx = Math.round((splitPos / 100) * w);
      sx1 = 0; sy1 = 0; sw1 = splitPx; sh1 = h;
      sx2 = splitPx; sy2 = 0; sw2 = w - splitPx; sh2 = h;
      const ar1 = sw1 / sh1; const ar2 = sw2 / sh1;
      if (ar1 > 1) { s1w = Math.min(sw1, 400); s1h = Math.round(s1w / ar1); }
      else { s1h = Math.min(maxPreviewH, h); s1w = Math.round(s1h * ar1); }
      if (ar2 > 1) { s2w = Math.min(sw2, 400); s2h = Math.round(s2w / ar2); }
      else { s2h = Math.min(maxPreviewH, h); s2w = Math.round(s2h * ar2); }
    } else {
      const splitPx = Math.round((splitPos / 100) * h);
      sx1 = 0; sy1 = 0; sw1 = w; sh1 = splitPx;
      sx2 = 0; sy2 = splitPx; sw2 = w; sh2 = h - splitPx;
      const ar1 = sw1 / sh1; const ar2 = sw2 / sh2;
      if (ar1 > 1) { s1w = Math.min(sw1, 400); s1h = Math.round(s1w / ar1); }
      else { s1h = Math.min(maxPreviewH, sh1); s1w = Math.round(s1h * ar1); }
      if (ar2 > 1) { s2w = Math.min(sw2, 400); s2h = Math.round(s2w / ar2); }
      else { s2h = Math.min(maxPreviewH, sh2); s2w = Math.round(s2h * ar2); }
    }
    splitCanvasLeft.width = Math.round(s1w * dpr);
    splitCanvasLeft.height = Math.round(s1h * dpr);
    splitCanvasLeft.style.width = s1w + 'px';
    splitCanvasLeft.style.height = s1h + 'px';
    const ctxL = splitCanvasLeft.getContext('2d');
    ctxL.scale(dpr, dpr);
    ctxL.imageSmoothingQuality = 'high';
    ctxL.drawImage(splitImage, sx1, sy1, sw1, sh1, 0, 0, s1w, s1h);
    splitCanvasRight.width = Math.round(s2w * dpr);
    splitCanvasRight.height = Math.round(s2h * dpr);
    splitCanvasRight.style.width = s2w + 'px';
    splitCanvasRight.style.height = s2h + 'px';
    const ctxR = splitCanvasRight.getContext('2d');
    ctxR.scale(dpr, dpr);
    ctxR.imageSmoothingQuality = 'high';
    ctxR.drawImage(splitImage, sx2, sy2, sw2, sh2, 0, 0, s2w, s2h);
    if (splitDir === 'horizontal') {
      splitDimsLeft.textContent = sw1 + ' x ' + sh1 + 'px';
      splitDimsRight.textContent = sw2 + ' x ' + sh2 + 'px';
    } else {
      splitDimsLeft.textContent = sw1 + ' x ' + sh1 + 'px';
      splitDimsRight.textContent = sw2 + ' x ' + sh2 + 'px';
    }
  }

  splitSlider.addEventListener('input', () => {
    splitPos = parseInt(splitSlider.value);
    splitRatio.value = 'free';
    updateSplitLine();
  });

  splitCenterBtn.addEventListener('click', () => {
    splitPos = 50;
    splitRatio.value = 'free';
    updateSplitLine();
  });

  function onSplitDragStart(e) {
    e.preventDefault();
    isDragging = true;
    splitLine.classList.add('dragging');
    document.addEventListener('mousemove', onSplitDragMove);
    document.addEventListener('mouseup', onSplitDragEnd);
    document.addEventListener('touchmove', onSplitDragMove, {passive: false});
    document.addEventListener('touchend', onSplitDragEnd);
  }

  function onSplitDragMove(e) {
    if (!isDragging || !splitImage) return;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const previewRect = splitPreview.getBoundingClientRect();
    const imgRect = splitImg.getBoundingClientRect();
    if (splitDir === 'horizontal') {
      const imgLeft = imgRect.left - previewRect.left;
      const imgWidth = imgRect.width;
      let relX = clientX - previewRect.left - imgLeft;
      relX = Math.max(0, Math.min(imgWidth, relX));
      splitPos = (relX / imgWidth) * 100;
    } else {
      const imgTop = imgRect.top - previewRect.top;
      const imgHeight = imgRect.height;
      let relY = clientY - previewRect.top - imgTop;
      relY = Math.max(0, Math.min(imgHeight, relY));
      splitPos = (relY / imgHeight) * 100;
    }
    splitPos = Math.max(2, Math.min(98, splitPos));
    splitRatio.value = 'free';
    updateSplitLine();
  }

  function onSplitDragEnd() {
    isDragging = false;
    splitLine.classList.remove('dragging');
    document.removeEventListener('mousemove', onSplitDragMove);
    document.removeEventListener('mouseup', onSplitDragEnd);
    document.removeEventListener('touchmove', onSplitDragMove);
    document.removeEventListener('touchend', onSplitDragEnd);
  }

  splitLine.addEventListener('mousedown', onSplitDragStart);
  splitLine.addEventListener('touchstart', onSplitDragStart, {passive: false});

  splitConfirmBtn.addEventListener('click', () => {
    if (!splitImage) return;
    const w = splitImage.naturalWidth;
    const h = splitImage.naturalHeight;
    const baseName = 'Split Image';
    if (splitDir === 'horizontal') {
      const splitPx = Math.round((splitPos / 100) * w);
      S.panels.push({ id: genId(), srcImg: splitImage, half: 'L', sx: 0, sy: 0, sw: splitPx, sh: h, name: baseName + ' (Left)', script: '', dur: 3 });
      S.panels.push({ id: genId(), srcImg: splitImage, half: 'R', sx: splitPx, sy: 0, sw: w - splitPx, sh: h, name: baseName + ' (Right)', script: '', dur: 3 });
      toast('Split into 2 panels (' + splitPx + 'x' + h + ' + ' + (w - splitPx) + 'x' + h + ')', 'success');
    } else {
      const splitPx = Math.round((splitPos / 100) * h);
      S.panels.push({ id: genId(), srcImg: splitImage, half: 'T', sx: 0, sy: 0, sw: w, sh: splitPx, name: baseName + ' (Top)', script: '', dur: 3 });
      S.panels.push({ id: genId(), srcImg: splitImage, half: 'B', sx: 0, sy: splitPx, sw: w, sh: h - splitPx, name: baseName + ' (Bottom)', script: '', dur: 3 });
      toast('Split into 2 panels (' + w + 'x' + splitPx + ' + ' + w + 'x' + (h - splitPx) + ')', 'success');
    }
    if (S.sel < 0) selPanel(S.panels.length - 2);
    renderList();
    updBtns();
    updTotalDur();
    closeSplitModal();
    setTimeout(openNextSplitFile, 300);
  });

  let splitResizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(splitResizeTimer);
    splitResizeTimer = setTimeout(() => {
      if (splitImage && splitPreviewWrap.style.display !== 'none') updateSplitLine();
    }, 100);
  });

  window._openSplitWithImage = openSplitWithImage;


/* ============================================
   MARKETING: EMAIL CAPTURE MODAL
   ============================================ */
(function() {
  const KEY = 'pf_email_captured';
  const modal = document.getElementById('emailModal');
  if (!modal) return;

  function showEmailModal() {
    try { if (localStorage.getItem(KEY)) return; } catch(e) {}
    modal.style.display = 'flex';
  }

  function hideEmailModal() {
    modal.style.display = 'none';
  }

  document.getElementById('emailClose')?.addEventListener('click', hideEmailModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) hideEmailModal(); });

  const form = document.getElementById('emailForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('emailInput');
      const email = input?.value?.trim();
      if (!email || !email.includes('@')) { toast('Enter a valid email', 'error'); return; }
      try { localStorage.setItem(KEY, email); } catch(e) {}
      hideEmailModal();
      toast("You're in! Check your inbox.", 'success');
    });
  }

  // Trigger after first export
  const origExport = window.exportVideo;
  if (typeof origExport === 'function') {
    window.exportVideo = function() {
      origExport.apply(this, arguments);
      setTimeout(showEmailModal, 2000);
    };
  }

  // Fallback: show after 45s if no export
  setTimeout(() => {
    try { if (!localStorage.getItem(KEY) && document.getElementById('emailModal')) showEmailModal(); } catch(e) {}
  }, 45000);
})();

/* ============================================
   MARKETING: SHARE / REFERRAL MODAL
   ============================================ */
(function() {
  const modal = document.getElementById('shareModal');
  if (!modal) return;

  const shareBtn = document.getElementById('btnShare');
  function openShareModal() { modal.style.display = 'flex'; updateReferralLink(); }
  function closeShareModal() { modal.style.display = 'none'; }

  if (shareBtn) { shareBtn.addEventListener('click', openShareModal); shareBtn.style.display = 'flex'; }
  document.getElementById('shareClose')?.addEventListener('click', closeShareModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeShareModal(); });

  const shareCopy   = document.getElementById('shareCopyBtn');
  const referralInput = document.getElementById('shareRefLink');

  const shareText = 'Check out MangaFlow — AI-powered manga panel splitter with voice narration!';
  const shareUrl  = 'https://mangaflow.app';

  document.querySelector('.share-twitter')?.addEventListener('click', () => {
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(shareUrl), '_blank', 'width=600,height=400');
  });
  document.querySelector('.share-reddit')?.addEventListener('click', () => {
    window.open('https://reddit.com/submit?url=' + encodeURIComponent(shareUrl) + '&title=' + encodeURIComponent(shareText), '_blank', 'width=600,height=500');
  });

  if (shareCopy) shareCopy.addEventListener('click', () => {
    const url = referralInput?.value || shareUrl;
    navigator.clipboard?.writeText(url).then(() => toast('Link copied!', 'success')).catch(() => {});
  });

  function updateReferralLink() {
    if (!referralInput) return;
    let id;
    try {
      id = localStorage.getItem('pf_referral_id');
      if (!id) { id = 'pf' + Math.random().toString(36).slice(2, 10); localStorage.setItem('pf_referral_id', id); }
    } catch(e) { id = 'pf' + Math.random().toString(36).slice(2, 10); }
    referralInput.value = shareUrl + '?ref=' + id;
  }
})();

/* ===================== MOBILE NAVIGATION ===================== */

// Tab switching
function switchTab(tabName) {
  // Hide all tab contents
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.remove('active');
    el.style.display = 'none';
  });
  
  // Deactivate all nav items
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.remove('active');
  });
  
  // Activate selected tab
  const tabContent = document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
  if (tabContent) {
    tabContent.classList.add('active');
    tabContent.style.display = 'flex';
  }
  
  // Activate nav item
  const navItem = document.querySelector('.nav-item[data-tab="' + tabName + '"]');
  if (navItem) navItem.classList.add('active');
  
  // Close drawer if open
  closeDrawer();
}

// Drawer functions


function toggleDrawer() {
  if (drawerOpen) {
    closeDrawer();
  } else {
    openDrawer();
  }
}

function openDrawer() {
  const drawer = document.getElementById('drawer');
  if (!drawer) return;
  drawer.classList.add('open');
  drawerOpen = true;
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  const drawer = document.getElementById('drawer');
  if (!drawer) return;
  drawer.classList.remove('open');
  drawerOpen = false;
  document.body.style.overflow = '';
}

// Swipe gesture for drawer
function initDrawerGestures() {
  const drawer = document.getElementById('drawer');
  const drawerPanel = document.getElementById('drawerPanel');
  if (!drawer || !drawerPanel) return;
  
  // Touch start
  drawerPanel.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });
  
  // Touch move
  drawerPanel.addEventListener('touchmove', function(e) {
    if (!isDragging) return;
    touchCurrentX = e.touches[0].clientX;
    const diff = touchCurrentX - touchStartX;
    
    // Only allow swipe left to close
    if (diff < 0 && drawerOpen) {
      const translateX = Math.max(diff, -280);
      drawerPanel.style.transform = 'translateX(' + translateX + 'px)';
    }
  }, { passive: true });
  
  // Touch end
  drawerPanel.addEventListener('touchend', function(e) {
    if (!isDragging) return;
    isDragging = false;
    
    const diff = touchCurrentX - touchStartX;
    if (diff < -80 && drawerOpen) {
      closeDrawer();
    } else {
      drawerPanel.style.transform = '';
    }
    touchStartX = 0;
    touchCurrentX = 0;
  }, { passive: true });
}

// Bottom sheet functions
function showBottomSheet(sheetId) {
  const sheet = document.getElementById(sheetId);
  if (!sheet) return;
  sheet.classList.add('show');
  document.body.style.overflow = 'hidden';
  
  // Add backdrop click to close
  const backdrop = sheet.querySelector('.drawer-backdrop');
  if (backdrop) {
    backdrop.onclick = function() { hideBottomSheet(sheetId); };
  }
}

function hideBottomSheet(sheetId) {
  const sheet = document.getElementById(sheetId);
  if (!sheet) return;
  sheet.classList.remove('show');
  document.body.style.overflow = '';
}

// Show payment modal (for Me tab)
function showPaymentModal() {
  // Try to find and open payment modal
  const modal = document.getElementById('paymentModal');
  if (modal) {
    modal.style.display = 'flex';
  }
}

// Show share modal (for Me tab)
function showShareModal() {
  const modal = document.getElementById('shareModal');
  if (modal) {
    modal.style.display = 'flex';
  }
}

// Initialize mobile features
document.addEventListener('DOMContentLoaded', function() {
  initDrawerGestures();
  
  // Set default tab
  switchTab('work');
  
  // Register service worker for PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function() {});
  }
});