
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LB={urgent:"Belum Dikirim · Urgent",segera:"Belum Dikirim · Segera",terkirim:"Terkirim",belum:"Belum Kembali",selesai:"Selesai",dari_lokasi:"Kiriman dari Lokasi"};
const BI={urgent:"warn",segera:"clock",terkirim:"truck",belum:"undo",selesai:"ok",dari_lokasi:"inbox"};
const KAT=[["Rutan","Rumah Tahanan Negara"],["Lapas","Lembaga Pemasyarakatan"],["LPN","Lapas Narkotika"],["LPP","Lapas Perempuan"],["LPKA","Pembinaan Khusus Anak"],["RTP","Rumah Tahanan Pusat"],["Ponpes","Pondok Pesantren"],["Sekolah","Sekolah"],["Lainnya","Teknisi, hardware, admin, lainnya"]];
const BL=["Semua bulan","Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const S={paket:[],lokasi:[],alat:[]};
let store=null,me=null,view="dash",mtype="lokasi",eP=null,eM=null;
const fd=s=>s?s.split("-").reverse().join("/"):"";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toISOString().slice(0,10);
const BD=x=>x.status==="urgent"||x.status==="segera";
const SENT=x=>["terkirim","belum","selesai"].includes(x.status);

/* ---- tema ---- */
function setTheme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem("dp_th",t)}catch(e){}$("th").innerHTML=IC(t==="dark"?"sun":"moon")+'<span id="thl">'+(t==="dark"?"Tema Terang":"Tema Gelap")+"</span>"}
(function(){let t=null;try{t=localStorage.getItem("dp_th")}catch(e){}setTheme(t||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"))})();
$("th").onclick=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");

/* ---- API & login (sesi di server) ---- */
const api=async(url,opt)=>{const r=await fetch(url,{credentials:"same-origin",headers:{"Content-Type":"application/json"},...opt});let d=null;try{d=await r.json()}catch(e){}if(!r.ok){if(r.status===401&&me){location.reload()}throw new Error(d&&d.error||"Terjadi kesalahan ("+r.status+")")}return d};
const setMe=d=>{me={n:d.nama,r:d.role};document.body.classList.toggle("ro",!!d.ro);enter()};
$("lf").onsubmit=async e=>{e.preventDefault();$("err").textContent="";try{setMe(await api("/api/login",{method:"POST",body:JSON.stringify({username:$("lu").value.trim(),password:$("lp").value})}))}catch(x){$("err").textContent=x.message}};
$("lo").onclick=async()=>{try{await api("/api/logout",{method:"POST"})}catch(e){}location.reload()};
function enter(){$("login").hidden=true;$("app").hidden=false;$("av").textContent=me.r[0];$("un").textContent=me.n;$("ur").textContent=me.r;loadAll();go("dash")}
api("/api/me").then(setMe).catch(()=>{$("login").hidden=false});

/* ---- data dari MySQL lewat API ---- */
const COL={paket:"/api/paket",lokasi:"/api/lokasi",alat:"/api/alat"};
async function load(c){try{S[c]=await api(COL[c])}catch(e){}render()}
const loadAll=()=>Promise.all(["lokasi","alat","paket"].map(load));
store={
  async set(c,id,o){const ada=S[c].some(x=>x.id===id);await api(ada?COL[c]+"/"+id:COL[c],{method:ada?"PUT":"POST",body:JSON.stringify(o)});await load(c)},
  async del(c,id){await api(COL[c]+"/"+id,{method:"DELETE"});await load(c)}
};

/* ---- navigasi ---- */
const TT={dash:"Dashboard",all:"Semua Data Paket",lok:"Daftar Lokasi",alat:"Daftar Alat"};
const closeSb=()=>{$("sb").classList.remove("o");$("bk").classList.remove("o")};
function go(v){
  view=v;$("v-dash").hidden=v!=="dash";$("v-all").hidden=v!=="all";$("v-m").hidden=v!=="lok"&&v!=="alat";
  if(v==="lok"||v==="alat"){mtype=v==="lok"?"lokasi":"alat";$("mf").hidden=v!=="lok"}
  $("ti").textContent=TT[v];
  document.querySelectorAll("aside [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===v));
  closeSb();render();
}
document.addEventListener("click",e=>{
  const g=e.target.closest("[data-g]");if(g){$(g.dataset.g).classList.toggle("c");return}
  const b=e.target.closest("[data-v]");if(b)go(b.dataset.v);
  const x=e.target.closest("[data-e]");if(x)openP(S.paket.find(p=>p.id===x.dataset.e));
  const y=e.target.closest("[data-m]");if(y)openM(mtype,S[mtype].find(p=>p.id===y.dataset.m));
});
$("mb").onclick=()=>{$("sb").classList.add("o");$("bk").classList.add("o")};
$("bk").onclick=closeSb;
$("aP").onclick=$("aP2").onclick=()=>{closeSb();openP()};
$("aL").onclick=()=>{closeSb();openM("lokasi")};
$("aA").onclick=()=>{closeSb();openM("alat")};
$("am").onclick=()=>openM(mtype);
["q","fb","fy","fs","mq","mc"].forEach(i=>$(i).addEventListener("input",render));
$("mc").innerHTML='<option value="">Semua kategori</option>'+KAT.map(k=>`<option value="${k[0]}">${k[0]} - ${k[1]}</option>`).join("");
$("mkat").innerHTML=KAT.map(k=>`<option value="${k[0]}">${k[0]} - ${k[1]}</option>`).join("");
function clock(){$("clk").textContent=new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}
clock();setInterval(clock,30000);

/* ---- render ---- */
const HEAD="<tr><th>Tgl</th><th>Dikirim ke</th><th>Kendala</th><th>Keterangan</th><th>Resi</th><th>Barang belum kembali</th><th>Status</th><th></th></tr>";
const badge=s=>`<span class="bd ${esc(s)}">${IC(BI[s]||"pkg")}${esc(LB[s]||s)}</span>`;
function rows(a,m){return a.length?a.map(x=>`<tr><td>${esc(fd(x.tgl))}</td><td><b>${esc(x.lokasi)}</b></td><td>${esc(x.kendala)}</td><td>${esc(x.keterangan)}</td><td>${esc(x.ekspedisi)}<div class="mut">${esc(x.resi)}</div></td><td>${esc(x.barang)}</td><td>${badge(x.status)}</td><td><button class="s" data-e="${esc(x.id)}">${IC("edit")}Edit</button></td></tr>`).join(""):`<tr><td colspan="8" class="em">${m||"Belum ada data."}</td></tr>`}
const byDate=(a,b)=>(b.tgl||"").localeCompare(a.tgl||"")||(b.dibuat||"").localeCompare(a.dibuat||"");
function filt(){
  const q=$("q").value.toLowerCase(),b=+$("fb").value,y=$("fy").value,s=$("fs").value;
  return S.paket.filter(x=>(!s||(s==="bd"?BD(x):x.status===s))&&(!y||(x.tgl||"").slice(0,4)===y)&&(!b||+(x.tgl||"").slice(5,7)===b)&&(!q||[x.lokasi,x.kendala,x.keterangan,x.resi,x.ekspedisi,x.barang].join(" ").toLowerCase().includes(q))).sort(byDate);
}
function render(){
  if(!me)return;
  const P=S.paket,u=P.filter(x=>x.status==="urgent").length,sg=P.filter(x=>x.status==="segera").length;
  $("c1").textContent=u+sg;$("c1s").textContent=u+" urgent · "+sg+" segera";
  $("c2").textContent=P.filter(SENT).length;$("c5").textContent=P.filter(x=>x.status==="dari_lokasi").length;$("c3").textContent=P.filter(x=>x.status==="belum").length;$("c4").textContent=P.filter(x=>x.status==="selesai").length;
  if(view==="dash"){
    $("h1").innerHTML=HEAD;$("t1").innerHTML=rows(P.slice().sort(byDate).slice(0,5));
    const ms=P.map(x=>(x.tgl||"").slice(0,7)).filter(Boolean).sort(),end=ms.length?ms[ms.length-1]:today().slice(0,7);
    let y=+end.slice(0,4),m=+end.slice(5),L=[];for(let i=0;i<6;i++){L.unshift(y+"-"+String(m).padStart(2,"0"));if(--m<1){m=12;y--}}
    const D=L.map(k=>{const a=P.filter(x=>(x.tgl||"").slice(0,7)===k);return[k,a.length,a.filter(x=>x.status==="belum").length]});
    const mx=Math.max(1,...D.map(d=>d[1]));
    $("ch").innerHTML=D.map(d=>`<div class="cc"><div class="cb"><i title="${d[1]}" style="height:${d[1]/mx*100}%;background:var(--g)"></i><i title="${d[2]}" style="height:${d[2]/mx*100}%;background:#f59e0b"></i></div>${BL[+d[0].slice(5)].slice(0,3)} ${d[0].slice(2,4)}<br><b style="color:var(--tx)">${d[1]}/${d[2]}</b></div>`).join("");
  }
  if(view==="all"){
    const ys=[...new Set(P.map(x=>(x.tgl||"").slice(0,4)).filter(Boolean).concat(String(new Date().getFullYear())))].sort().reverse();
    const cb=$("fb").value,cy=$("fy").value;
    if(!$("fb").options.length)$("fb").innerHTML=BL.map((n,i)=>`<option value="${i||""}">${n}</option>`).join("");
    $("fy").innerHTML='<option value="">Semua tahun</option>'+ys.map(v=>`<option>${v}</option>`).join("");$("fb").value=cb;$("fy").value=cy;
    const F=filt();$("h2").innerHTML=HEAD;$("t2").innerHTML=rows(F,"Tidak ada data yang cocok.");$("cnt").textContent=F.length+" paket";
  }
  if(view==="lok"||view==="alat"){
    const lk=mtype==="lokasi";$("mt").innerHTML=IC(lk?"pin":"tool")+(lk?"Daftar Lokasi":"Daftar Alat");
    $("h3").innerHTML=lk?"<tr><th>Nama lokasi</th><th>Kategori</th><th></th></tr>":"<tr><th>Nama alat</th><th></th></tr>";
    const q=$("mq").value.toLowerCase(),c=$("mc").value;
    const L=S[mtype].filter(x=>!lk||((!c||x.kat===c)&&(!q||(x.nama||"").toLowerCase().includes(q)))).sort((a,b)=>(a.nama||"").localeCompare(b.nama||""));
    $("t3").innerHTML=L.length?L.map(x=>`<tr><td><b>${esc(x.nama)}</b></td>${lk?`<td>${esc(x.kat)}</td>`:""}<td><button class="s" data-m="${esc(x.id)}">${IC("edit")}Edit</button></td></tr>`).join(""):`<tr><td colspan="3" class="em">Belum ada data.</td></tr>`;
  }
}

/* ---- form paket ---- */
function openP(x){
  eP=x||null;$("dpt").innerHTML=IC("pkg")+(x?"Edit paket":"Tambah paket");
  $("lkl").innerHTML=S.lokasi.slice().sort((a,b)=>(a.nama||"").localeCompare(b.nama||"")).map(l=>`<option value="${esc(l.nama)}">${esc(l.kat)}</option>`).join("");
  $("al").innerHTML=S.alat.map(a=>a.nama).sort().map(v=>`<option>${esc(v)}</option>`).join("")||'<option value="">(belum ada alat)</option>';
  const v=x||{tgl:today(),status:"urgent"};
  $("lk").value=v.lokasi||"";$("tg").value=v.tgl||"";$("ex").value=v.ekspedisi||"";$("kd").value=v.kendala||"";$("kt").value=v.keterangan||"";$("rs").value=v.resi||"";$("br").value=v.barang||"";$("st").value=v.status||"urgent";
  $("ph").hidden=!x;$("dp").showModal();
}
$("px").onclick=()=>$("dp").close();
$("ab").onclick=()=>{const a=$("al").value;if(!a)return;const t=($("aq").value||1)+" "+a;$("br").value=$("br").value?$("br").value+", "+t:t};
$("fp").onsubmit=async e=>{
  e.preventDefault();const lk=$("lk").value.trim();
  if(!S.lokasi.some(l=>l.nama===lk)&&!(eP&&eP.lokasi===lk)){alert("Pilih lokasi dari daftar, atau tambahkan lokasi baru lewat menu Tambah Lokasi.");return}
  const id=eP?eP.id:uid();
  const o={lokasi:lk,tgl:$("tg").value,ekspedisi:$("ex").value.trim(),kendala:$("kd").value.trim(),keterangan:$("kt").value.trim(),resi:$("rs").value.trim(),barang:$("br").value.trim(),status:$("st").value,dibuat:eP&&eP.dibuat||new Date().toISOString(),oleh:eP&&eP.oleh||me.r,diubahOleh:me.r};
  try{await store.set("paket",id,o);$("dp").close()}catch(x){alert(x.message||"Gagal menyimpan.")}
};
$("ph").onclick=async()=>{if(eP&&confirm("Hapus paket ini?")){try{await store.del("paket",eP.id);$("dp").close()}catch(x){alert(x.message||"Gagal menghapus.")}}};

/* ---- form lokasi / alat ---- */
function openM(t,x){
  mtype=t;eM=x||null;const lk=t==="lokasi";
  $("dmt").innerHTML=IC(lk?"pin":"tool")+(x?"Edit ":"Tambah ")+(lk?"lokasi":"alat");$("mkw").hidden=!lk;
  $("mn").value=x?x.nama:"";$("mkat").value=x&&x.kat||"Lainnya";$("mh").hidden=!x;$("dm").showModal();
}
$("mx").onclick=()=>$("dm").close();
$("fm").onsubmit=async e=>{
  e.preventDefault();const nama=$("mn").value.trim(),lk=mtype==="lokasi",id=eM?eM.id:uid();
  if(lk&&S.lokasi.some(l=>l.nama.toLowerCase()===nama.toLowerCase()&&(!eM||l.id!==eM.id))){alert("Nama lokasi sudah ada.");return}
  try{
    await store.set(mtype,id,lk?{nama,kat:$("mkat").value}:{nama});
    if(lk&&eM&&eM.nama!==nama)await load("paket");
    $("dm").close();
  }catch(x){alert(x.message||"Gagal menyimpan.")}
};
$("mh").onclick=async()=>{
  if(!eM)return;if(mtype==="lokasi"&&S.paket.some(p=>p.lokasi===eM.nama)){alert("Lokasi masih dipakai paket, tidak bisa dihapus.");return}
  if(confirm("Hapus data ini?")){try{await store.del(mtype,eM.id);$("dm").close()}catch(x){alert(x.message)}}
};

/* ---- export Excel (dibuat oleh server, mengikuti bulan dan tahun terpilih) ---- */
const per=()=>{const p=new URLSearchParams();if($("fb").value)p.set("bulan",$("fb").value);if($("fy").value)p.set("tahun",$("fy").value);return p.toString()};
async function unduh(jenis){
  try{
    const r=await fetch("/api/export/"+jenis+"?"+per(),{credentials:"same-origin"});
    if(!r.ok){const d=await r.json().catch(()=>({}));alert(d.error||"Export gagal");return}
    const cd=r.headers.get("Content-Disposition")||"",m=/filename="?([^";]+)/.exec(cd),b=await r.blob(),a=document.createElement("a");
    a.href=URL.createObjectURL(b);a.download=m?m[1]:"laporan.xlsx";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  }catch(e){alert("Export gagal")}
}
$("x1").onclick=()=>unduh("terkirim");
$("x2").onclick=()=>unduh("belum-kembali");
