const CSV_PATH = "data/sabangau_sample.csv";
const columns = ["Temperature","Water Table","Soil Moisture","Rainfall"];
const labels = {"Temperature":"Suhu","Water Table":"Muka air tanah","Soil Moisture":"Kelembapan tanah","Rainfall":"Curah hujan"};
let rows = [];

function parseCSV(text){
  // Parser CSV sederhana yang menghormati tanda kutip, termasuk desimal berkoma.
  const lines=text.trim().split(/\r?\n/);
  const splitLine=(line)=>{
    const cells=[]; let value="", quoted=false;
    for(let i=0;i<line.length;i++){
      const ch=line[i];
      if(ch==='"'){
        if(quoted && line[i+1]==='"'){value+='"';i++;}
        else quoted=!quoted;
      } else if(ch==="," && !quoted){cells.push(value);value="";}
      else value+=ch;
    }
    cells.push(value); return cells;
  };
  const headers=splitLine(lines.shift()).map(h=>h.trim());
  return lines.map(line=>{
    const cells=splitLine(line), obj={};
    headers.forEach((h,i)=>{
      const raw=(cells[i]??"").trim();
      if(h==="day-") obj.day=Number(raw);
      else obj[h]=raw===""?null:Number(raw.replace(",","."));
    });
    return obj;
  });
}
const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString("id-ID",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
function interpolate(values){
  const out=values.slice(), known=values.map((v,i)=>v==null?null:i).filter(v=>v!==null);
  if(!known.length)return out;
  for(let i=0;i<out.length;i++) if(out[i]==null){
    let left=known.filter(k=>k<i).pop(), right=known.find(k=>k>i);
    if(left!==undefined&&right!==undefined) out[i]=values[left]+(values[right]-values[left])*(i-left)/(right-left);
    else if(left!==undefined) out[i]=values[left];
    else out[i]=values[right];
  }
  return out;
}
function movingAverage(values,window=5){
  return values.map((v,i)=>{
    if(v!=null)return v;
    const half=Math.floor(window/2), a=Math.max(0,i-half), b=Math.min(values.length,i+half+1);
    const near=values.slice(a,b).filter(x=>x!=null);
    return near.length?near.reduce((s,x)=>s+x,0)/near.length:null;
  });
}
function seededRandom(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function evaluate(values,method){
  const valid=values.map((v,i)=>v==null?null:i).filter(x=>x!==null);
  if(valid.length<3)return {rmse:NaN,mape:NaN};
  const rnd=seededRandom(90210), hidden=new Set(valid.filter(()=>rnd()<.10));
  if(!hidden.size)hidden.add(valid[Math.floor(valid.length/2)]);
  const masked=values.map((v,i)=>hidden.has(i)?null:v);
  const filled=method(masked);
  let sq=0,n=0,ape=0,an=0;
  hidden.forEach(i=>{const actual=values[i],pred=filled[i];if(Number.isFinite(pred)){sq+=(actual-pred)**2;n++;if(Math.abs(actual)>1e-8){ape+=Math.abs((actual-pred)/actual);an++;}}});
  return {rmse:n?Math.sqrt(sq/n):NaN,mape:an?100*ape/an:NaN};
}
function classify(wt,sm,rain){
  let score=0, reasons=[];
  if(wt<=-.4){score+=2;reasons.push("WT ≤ −0,4 m (+2)");}
  if(wt<=-.6){score++;reasons.push("WT ≤ −0,6 m (+1)");}
  if(wt<=-.8){score++;reasons.push("WT ≤ −0,8 m (+1)");}
  if(sm<=40){score++;reasons.push("SM ≤ 40% (+1)");}
  if(sm<=25){score++;reasons.push("SM ≤ 25% (+1)");}
  if(rain<=.01){score++;reasons.push("Rf ≤ 0,01 (+1)");}
  if(rain<=.002){score++;reasons.push("Rf ≤ 0,002 (+1)");}
  let level,action,cls;
  if(score<=1){level="RENDAH";cls="low";action="Lanjutkan pemantauan rutin dan pastikan kanal komunikasi petugas berfungsi.";}
  else if(score<=3){level="SEDANG";cls="moderate";action="Tingkatkan frekuensi patroli dan periksa kondisi sekat kanal serta titik rawan.";}
  else if(score<=5){level="TINGGI";cls="high";action="Prioritaskan patroli pada area rawan, verifikasi kondisi lapangan, dan siapkan sarana pemadaman awal.";}
  else{level="EKSTREM";cls="extreme";action="Lakukan pemantauan intensif, segera koordinasikan dengan pihak berwenang, dan siagakan tim serta peralatan.";}
  return {score,level,cls,action,reasons};
}
function updateSimulator(){
  const wt=+document.getElementById("wt").value,sm=+document.getElementById("sm").value,rain=+document.getElementById("rain").value;
  document.getElementById("wtOut").textContent=fmt(wt,2)+" m";
  document.getElementById("smOut").textContent=fmt(sm,0)+"%";
  document.getElementById("rainOut").textContent=fmt(rain,3);
  const r=classify(wt,sm,rain);
  const badge=document.getElementById("riskBadge");badge.textContent=r.level;badge.className="risk-badge "+r.cls;
  document.getElementById("riskScore").textContent=r.score;
  document.getElementById("riskExplanation").textContent=r.reasons.length?"Faktor yang aktif: "+r.reasons.join("; ")+".":"Tidak ada faktor penambah skor yang aktif.";
  document.getElementById("actionText").textContent=r.action;
  document.getElementById("meterFill").style.width=Math.min(100,r.score/7*100)+"%";
  document.getElementById("meterFill").style.background=r.cls==="low"?"#2d8a65":r.cls==="moderate"?"#c28a35":r.cls==="high"?"#c46b39":"#b64c43";
}
function drawChart(){
  const canvas=document.getElementById("timeChart"),ctx=canvas.getContext("2d"),key=document.getElementById("variableSelect").value;
  const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=rect.width*dpr;canvas.height=270*dpr;ctx.scale(dpr,dpr);
  const w=rect.width,h=270,p={l:48,r:15,t:15,b:30},vals=rows.map(r=>r[key]),filled=interpolate(vals);
  const all=filled.filter(Number.isFinite),min=Math.min(...all),max=Math.max(...all),span=(max-min)||1;
  const x=i=>p.l+i/(rows.length-1)*(w-p.l-p.r),y=v=>p.t+(max-v)/span*(h-p.t-p.b);
  ctx.clearRect(0,0,w,h);ctx.font="10px DM Sans";ctx.fillStyle="#7a8b82";ctx.strokeStyle="#e7ede7";ctx.lineWidth=1;
  for(let j=0;j<=4;j++){let yy=p.t+j*(h-p.t-p.b)/4;ctx.beginPath();ctx.moveTo(p.l,yy);ctx.lineTo(w-p.r,yy);ctx.stroke();ctx.fillText(fmt(max-j*span/4,2),3,yy+3);}
  ctx.fillStyle="#7a8b82";ctx.fillText("Hari 1",p.l,h-7);ctx.fillText("Hari "+rows.length,w-48,h-7);
  function line(data,color,width,dash=[]){ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;let started=false;data.forEach((v,i)=>{if(!Number.isFinite(v))return;if(!started){ctx.moveTo(x(i),y(v));started=true;}else ctx.lineTo(x(i),y(v));});ctx.stroke();ctx.setLineDash([]);}
  line(filled,"#d39a43",1.8,[5,4]);line(vals,"#1d604a",1.8);
  vals.forEach((v,i)=>{if(v==null){ctx.beginPath();ctx.fillStyle="#c45b50";ctx.arc(x(i),y(filled[i]),4,0,Math.PI*2);ctx.fill();}else{ctx.beginPath();ctx.fillStyle="#1d604a";ctx.arc(x(i),y(v),2.1,0,Math.PI*2);ctx.fill();}});
}
function renderStats(){
  const el=document.getElementById("statsGrid");el.innerHTML="";
  columns.forEach(k=>{const vals=rows.map(r=>r[k]).filter(Number.isFinite),missing=rows.length-vals.length,avg=vals.reduce((a,b)=>a+b,0)/vals.length;
    el.insertAdjacentHTML("beforeend",`<div class="mini-stat"><small>${labels[k]}</small><strong>${fmt(avg,k==="Rainfall"?4:2)}</strong><small>Rata-rata • ${missing} nilai kosong</small></div>`);
  });
}
function renderEvaluation(){
  const body=document.getElementById("evaluationBody");body.innerHTML="";
  columns.forEach(k=>{const v=rows.map(r=>r[k]);[["Interpolasi linear",interpolate],["Rata-rata bergerak",movingAverage]].forEach(([name,fn])=>{
    const e=evaluate(v,fn);body.insertAdjacentHTML("beforeend",`<tr><td>${labels[k]}</td><td>${name}</td><td>${fmt(e.rmse,4)}</td><td>${Number.isFinite(e.mape)?fmt(e.mape,2)+"%":"Tidak tersedia"}</td></tr>`);
  });});
}
function renderForecast(){
  const vals=interpolate(rows.map(r=>r["Water Table"])),last=vals.slice(-20),n=last.length;
  const xs=last.map((_,i)=>i),mx=xs.reduce((a,b)=>a+b,0)/n,my=last.reduce((a,b)=>a+b,0)/n;
  const slope=xs.reduce((s,x,i)=>s+(x-mx)*(last[i]-my),0)/xs.reduce((s,x)=>s+(x-mx)**2,0),intercept=my-slope*mx;
  const box=document.getElementById("forecastCards");box.innerHTML="";
  for(let h=1;h<=4;h++){const pred=intercept+slope*(n-1+h);box.insertAdjacentHTML("beforeend",`<div class="forecast-card"><small>Langkah +${h} • Hari ${rows.length+h}</small><strong>${fmt(pred,4)} m</strong><small>${pred<=-.4?"Di bawah ambang −0,4 m":"Di atas ambang −0,4 m"}</small></div>`);}
}
function renderTable(query=""){
  const body=document.getElementById("dataBody");body.innerHTML="";
  const filtered=rows.filter(r=>String(r.day).includes(query));
  filtered.forEach(r=>{const cell=k=>r[k]==null?'<td class="missing-cell">—</td>':`<td>${fmt(r[k],k==="Rainfall"?4:3)}</td>`;
    body.insertAdjacentHTML("beforeend",`<tr><td>${r.day}</td>${columns.map(cell).join("")}</tr>`);
  });
  document.getElementById("tableCount").textContent=`Menampilkan ${filtered.length} dari ${rows.length} pengamatan.`;
}
function initLatest(){
  const last=[...rows].reverse().find(r=>r["Water Table"]!=null&&r["Soil Moisture"]!=null&&r.Rainfall!=null);
  document.getElementById("latestDay").textContent="Hari "+last.day;
  const r=classify(last["Water Table"],last["Soil Moisture"],last.Rainfall);
  document.getElementById("latestRisk").textContent=r.level;
  document.getElementById("latestRiskNote").textContent="Berdasarkan nilai sensor terakhir yang lengkap";
  document.getElementById("wt").value=last["Water Table"];
  document.getElementById("sm").value=last["Soil Moisture"];
  document.getElementById("rain").value=last.Rainfall;
}
async function init(){
  try{
    const response=await fetch(CSV_PATH);if(!response.ok)throw new Error("CSV tidak dapat dimuat");
    rows=parseCSV(await response.text());
    if(rows.length!==192)console.warn("Jumlah baris dataset berbeda dari 192:",rows.length);
    initLatest();updateSimulator();renderStats();renderEvaluation();renderForecast();renderTable();drawChart();
    ["wt","sm","rain"].forEach(id=>document.getElementById(id).addEventListener("input",updateSimulator));
    document.getElementById("resetBtn").addEventListener("click",initLatest);
    document.getElementById("variableSelect").addEventListener("change",drawChart);
    document.getElementById("tableSearch").addEventListener("input",e=>renderTable(e.target.value.trim()));
    window.addEventListener("resize",drawChart);
  }catch(err){document.querySelector("main").insertAdjacentHTML("afterbegin",`<p class="action">Gagal memuat dataset. Jalankan aplikasi melalui server lokal (misalnya Live Server), bukan membuka file HTML langsung. Detail: ${err.message}</p>`);}
}
init();
