(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt = n => new Intl.NumberFormat("id-ID",{maximumFractionDigits:1}).format(Number(n)||0);
  const path = location.pathname.toLowerCase();
  const page = path.endsWith("scanner.html") ? "scanner" : path.endsWith("history.html") ? "history" : path.endsWith("profile.html") ? "profile" : "dashboard";
  const store = window.GiziStore;
  const profile = () => store.get("profile",{name:"Pengguna",goal:2000});
  const history = () => store.get("history",[]);
  const todayKey = new Date().toDateString();
  const todayItems = history().filter(x => new Date(x.createdAt).toDateString() === todayKey);
  const sum = (items,key) => items.reduce((a,x)=>a+(Number(x[key])||0),0);
  const nav = [
    ["dashboard","index.html","▦","Dashboard"],["scanner","scanner.html","⌕","Analisis makanan"],["history","history.html","◷","Riwayat"],["profile","profile.html","◎","Profil & data"]
  ];
  const shell = (content,title,sub,action="") => `
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="index.html"><span class="brand-mark">✳</span> Gizi Scanner</a>
      <div class="side-label">MENU UTAMA</div>
      ${nav.map(([id,url,icon,label])=>`<a class="side-link ${page===id?"active":""}" href="${url}"><span class="side-icon">${icon}</span>${label}</a>`).join("")}
      <div class="sidebar-note"><strong>Data pribadi di perangkat</strong><p>Riwayat tersimpan di browser ini. Foto dan API Key tidak disimpan.</p></div>
    </aside>
    <main class="main">
      <header class="main-head">
        <div class="row"><button class="btn btn-light mobile-toggle" id="mobileToggle" aria-label="Buka menu">☰</button><div><h1>${title}</h1><div class="muted">${sub}</div></div></div>
        ${action}
      </header>${content}<div class="footer">Gizi Scanner · Estimasi nutrisi, bukan diagnosis medis.</div>
    </main>`;
  const stat = (label,value,unit) => `<div class="stat"><small>${label}</small><strong>${fmt(value)} <span class="unit">${unit}</span></strong></div>`;
  const renderDashboard = () => {
    const all = history();
    const cals=sum(todayItems,"calories"), goal=Number(profile().goal)||2000;
    const recent=all.slice(0,6);
    return shell(`
      <section class="stats">
        ${stat("Analisis hari ini",todayItems.length,"kali")}
        ${stat("Kalori hari ini",cals,"kkal")}
        ${stat("Protein hari ini",sum(todayItems,"protein"),"g")}
        ${stat("Karbohidrat hari ini",sum(todayItems,"carbs"),"g")}
      </section>
      <section class="content-grid">
        <div class="card"><h2>Aktivitas terbaru</h2>
          ${recent.length?`<div class="table-wrap"><table class="table"><thead><tr><th>Makanan</th><th>Tanggal</th><th>Kalori</th><th>Metode</th></tr></thead><tbody>${recent.map(x=>`<tr><td><strong>${esc((x.foods||[]).map(f=>f.name).join(", ")||x.name)}</strong></td><td>${new Date(x.createdAt).toLocaleDateString("id-ID")}</td><td>${fmt(x.calories)} kkal</td><td><span class="pill">${esc(x.method||"Manual")}</span></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><div class="emoji">🥗</div><strong>Belum ada analisis</strong><p>Mulai catat makanan untuk melihat ringkasan nutrisi.</p><a class="btn" href="scanner.html">Analisis makanan</a></div>`}
        </div>
        <div class="card"><h2>Target kalori harian</h2><div style="font:800 32px Manrope">${fmt(cals)} <span class="muted" style="font:500 14px 'DM Sans'">/ ${fmt(goal)} kkal</span></div><div class="progress" style="margin:16px 0 9px"><span style="width:${Math.min(100,goal?cals/goal*100:0)}%"></span></div><p class="muted small">${goal?fmt(cals/goal*100)+"% dari target harian":"Atur target di halaman profil."}</p><a class="btn btn-light" href="profile.html">Atur target</a><div class="notice warn">Angka nutrisi dari AI bersifat perkiraan. Periksa ulang porsi dan hasilnya.</div></div>
      </section>`, "Dashboard",`Ringkasan asupan hari ini, ${esc(profile().name)}.`,`<a class="btn" href="scanner.html">＋ Analisis makanan</a>`);
  };
  const renderScanner = () => shell(`
    <div class="content-grid">
      <section class="card">
        <h2>Kenali makanan dari foto</h2>
        <p class="muted">Unggah foto makanan untuk mendapatkan perkiraan jenis makanan dan kandungan nutrisinya.</p>
        <div class="field"><label for="apiKey">Gemini API Key</label><input id="apiKey" class="api-input" type="password" autocomplete="off" placeholder="Tempel API Key Gemini di sini"><div class="row"><button class="btn btn-light" id="toggleKey" type="button">Tampilkan</button><span id="keyStatus" class="muted small">Belum dimasukkan · hanya di memori halaman</span></div></div>
        <div class="notice warn">API Key tidak disimpan ke database, localStorage, maupun cache. Kunci hanya berada di memori halaman dan hilang saat halaman dimuat ulang. Pemanggilan API dari browser tetap dapat terlihat melalui Developer Tools.</div>
        <div class="upload-box" id="dropZone"><div style="font-size:38px">📷</div><strong>Pilih foto makanan</strong><p class="muted small">JPG, PNG, atau WebP · maksimal 8 MB</p><input type="file" id="foodImage" accept="image/*"><img id="preview" class="preview" alt="Pratinjau foto"><div><button class="btn" id="analyzeBtn" type="button" disabled>Analisis dengan AI</button></div></div>
        <div id="scanMessage" aria-live="polite"></div>
      </section>
      <section class="card"><h2>Input manual</h2><p class="muted">Jika tidak ingin menggunakan AI, masukkan nilai nutrisi berdasarkan label atau sumber tepercaya.</p>
        <form id="manualForm">
          <div class="field"><label>Nama makanan</label><input id="manualName" required maxlength="100" placeholder="Contoh: Nasi goreng"></div>
          <div class="field"><label>Berat porsi (gram)</label><input id="manualGrams" type="number" min="1" max="5000" value="100" required></div>
          <div class="stats-mini">
            <div class="field"><label>Kalori (kkal)</label><input id="manualCalories" type="number" min="0" step=".1" required></div>
            <div class="field"><label>Protein (g)</label><input id="manualProtein" type="number" min="0" step=".1" value="0"></div>
            <div class="field"><label>Karbo (g)</label><input id="manualCarbs" type="number" min="0" step=".1" value="0"></div>
            <div class="field"><label>Lemak (g)</label><input id="manualFat" type="number" min="0" step=".1" value="0"></div>
            <div class="field"><label>Serat (g)</label><input id="manualFiber" type="number" min="0" step=".1" value="0"></div>
          </div><button class="btn" type="submit">Simpan ke riwayat</button>
        </form>
      </section>
    </div>
    <section class="card" id="resultCard" style="margin-top:18px;display:none"><h2>Hasil analisis</h2><div id="resultContent"></div></section>
  `,"Analisis makanan","Unggah foto atau masukkan data nutrisi secara manual.");
  const renderHistory = () => {
    const all=history();
    return shell(`<section class="card"><div class="row" style="justify-content:space-between"><div><h2>Semua analisis</h2><p class="muted small">${all.length} dari maksimal 80 catatan terakhir</p></div><button class="btn btn-danger" id="clearHistory" ${all.length?"":"disabled"}>Hapus semua</button></div>
      ${all.length?`<div class="table-wrap"><table class="table"><thead><tr><th>Makanan</th><th>Tanggal</th><th>Kalori</th><th>Protein</th><th>Metode</th><th></th></tr></thead><tbody>${all.map(x=>`<tr><td><strong>${esc((x.foods||[]).map(f=>f.name).join(", ")||x.name)}</strong></td><td>${new Date(x.createdAt).toLocaleString("id-ID")}</td><td>${fmt(x.calories)} kkal</td><td>${fmt(x.protein)} g</td><td><span class="pill">${esc(x.method||"Manual")}</span></td><td><button class="btn btn-light small" data-detail="${esc(x.id)}">Detail</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><div class="emoji">◷</div><strong>Riwayat masih kosong</strong><p>Hasil analisis yang disimpan akan muncul di sini.</p><a class="btn" href="scanner.html">Mulai analisis</a></div>`}
    </section><div id="historyDetail" class="card hidden" style="margin-top:16px"></div>`,`Riwayat analisis`,"Catatan tersimpan secara lokal di browser ini.");
  };
  const renderProfile = () => {
    const p=profile();
    return shell(`<section class="card" style="max-width:720px"><h2>Profil pengguna</h2><form id="profileForm"><div class="field"><label for="profileName">Nama tampilan</label><input id="profileName" maxlength="50" value="${esc(p.name)}" required></div><div class="field"><label for="dailyGoal">Target kalori harian (kkal)</label><input id="dailyGoal" type="number" min="500" max="10000" value="${Number(p.goal)||2000}" required></div><button class="btn">Simpan profil</button></form></section>
    <section class="card danger-zone" style="max-width:720px;margin-top:18px"><h2>Pengelolaan data</h2><p class="muted">Data Gizi Scanner disimpan di localStorage browser. Menghapus data browser dapat menghilangkan riwayat. Tidak ada akun atau sinkronisasi cloud.</p><button class="btn btn-danger" id="deleteAllData">Hapus seluruh data aplikasi</button></section>
    <section class="card" style="max-width:720px;margin-top:18px"><h2>Informasi penyimpanan</h2><p class="muted small">Aplikasi membatasi riwayat hingga 80 catatan dan menjaga pemakaian data aplikasi sekitar 2 MB. Foto tidak disimpan. API Key tidak disimpan.</p><div id="storageInfo" class="pill">Menghitung penyimpanan…</div></section>`,`Profil & data`,"Atur nama, target, dan data lokal.");
  };
  const app=$("#app");
  app.innerHTML=page==="scanner"?renderScanner():page==="history"?renderHistory():page==="profile"?renderProfile():renderDashboard();
  $("#mobileToggle")?.addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  const saveItem = (item) => {
    item.id=crypto.randomUUID?crypto.randomUUID():String(Date.now());
    item.createdAt=new Date().toISOString();
    const ok=store.saveAnalysis(item);
    if(!ok) alert("Penyimpanan browser penuh. Hapus sebagian riwayat lalu coba lagi.");
    else { alert("Analisis disimpan ke riwayat."); location.href="history.html"; }
  };
  if(page==="scanner"){
    const key=$("#apiKey"), keyStatus=$("#keyStatus"), fileInput=$("#foodImage"), preview=$("#preview"), analyze=$("#analyzeBtn"), msg=$("#scanMessage");
    key?.addEventListener("input",()=>{GiziAI.setKey(key.value);keyStatus.textContent=GiziAI.hasKey()?"API Key tersedia di memori halaman":"Belum dimasukkan · hanya di memori halaman";analyze.disabled=!GiziAI.hasKey()||!fileInput.files.length;});
    $("#toggleKey")?.addEventListener("click",()=>{key.type=key.type==="password"?"text":"password";});
    fileInput?.addEventListener("change",()=>{const f=fileInput.files[0];if(!f){preview.style.display="none";analyze.disabled=!GiziAI.hasKey();return;}if(!f.type.startsWith("image/")||f.size>8*1024*1024){msg.innerHTML='<div class="notice error">File harus berupa gambar dan maksimal 8 MB.</div>';fileInput.value="";return;}preview.src=URL.createObjectURL(f);preview.style.display="block";analyze.disabled=!GiziAI.hasKey();msg.innerHTML="";});
    analyze?.addEventListener("click",async()=>{const f=fileInput.files[0];if(!f)return;analyze.disabled=true;analyze.textContent="Menganalisis…";msg.innerHTML='<div class="notice">Mengirim foto ke Gemini. Jangan tutup halaman.</div>';try{const result=await GiziAI.analyzeImage(f);const foods=result.foods;const totals={calories:sum(foods,"calories"),protein:sum(foods,"protein"),carbs:sum(foods,"carbs"),fat:sum(foods,"fat"),fiber:sum(foods,"fiber")};$("#resultCard").style.display="block";$("#resultContent").innerHTML=`<div class="notice warn">${esc(result.notes||"Hasil AI merupakan perkiraan. Periksa kembali sebelum disimpan.")}</div><div class="table-wrap"><table class="table"><thead><tr><th>Makanan</th><th>Porsi</th><th>Kalori</th><th>Protein</th><th>Karbo</th><th>Lemak</th></tr></thead><tbody>${foods.map(f=>`<tr><td>${esc(f.name)}</td><td>${fmt(f.portion_grams)} g</td><td>${fmt(f.calories)}</td><td>${fmt(f.protein)} g</td><td>${fmt(f.carbs)} g</td><td>${fmt(f.fat)} g</td></tr>`).join("")}</tbody></table></div><div class="stats-mini" style="margin:16px 0">${stat("Total kalori",totals.calories,"kkal")}${stat("Protein",totals.protein,"g")}${stat("Karbohidrat",totals.carbs,"g")}</div><button class="btn" id="saveAiResult">Simpan hasil</button>`;$("#saveAiResult").addEventListener("click",()=>saveItem({method:"AI Gemini",foods, ...totals}));msg.innerHTML="";}catch(e){msg.innerHTML=`<div class="notice error">${esc(e.message)}</div>`;}finally{analyze.disabled=!GiziAI.hasKey();analyze.textContent="Analisis dengan AI";}});
    $("#manualForm")?.addEventListener("submit",e=>{e.preventDefault();const food={name:$("#manualName").value.trim(),portion_grams:Number($("#manualGrams").value),calories:Number($("#manualCalories").value),protein:Number($("#manualProtein").value),carbs:Number($("#manualCarbs").value),fat:Number($("#manualFat").value),fiber:Number($("#manualFiber").value)};saveItem({method:"Manual",foods:[food],calories:food.calories,protein:food.protein,carbs:food.carbs,fat:food.fat,fiber:food.fiber});});
  }
  if(page==="history"){
    $("#clearHistory")?.addEventListener("click",()=>{if(confirm("Hapus seluruh riwayat analisis? Tindakan ini tidak dapat dibatalkan.")){store.clearHistory();location.reload();}});
    document.querySelectorAll("[data-detail]").forEach(btn=>btn.addEventListener("click",()=>{const item=history().find(x=>x.id===btn.dataset.detail);const box=$("#historyDetail");if(!item)return;box.classList.remove("hidden");box.innerHTML=`<h2>Detail analisis</h2><p class="muted small">${new Date(item.createdAt).toLocaleString("id-ID")} · ${esc(item.method)}</p>${(item.foods||[]).map(f=>`<div class="food-result"><div><strong>${esc(f.name)}</strong><span class="muted small">${fmt(f.portion_grams)} gram</span></div><strong>${fmt(f.calories)} kkal</strong></div>`).join("")}<div class="stats-mini" style="margin-top:14px">${stat("Protein",item.protein,"g")}${stat("Karbohidrat",item.carbs,"g")}${stat("Lemak",item.fat,"g")}</div>`;box.scrollIntoView({behavior:"smooth",block:"start"});}));
  }
  if(page==="profile"){
    $("#profileForm")?.addEventListener("submit",e=>{e.preventDefault();const ok=store.set("profile",{name:$("#profileName").value.trim(),goal:Number($("#dailyGoal").value)});alert(ok?"Profil tersimpan di browser ini.":"Gagal menyimpan. Penyimpanan browser mungkin penuh.");});
    $("#deleteAllData")?.addEventListener("click",()=>{if(confirm("Hapus profil dan seluruh riwayat Gizi Scanner dari browser ini?")){Object.keys(localStorage).filter(k=>k.startsWith(store.prefix)).forEach(k=>localStorage.removeItem(k));location.href="index.html";}});
    let used=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(store.prefix))used+=new Blob([k,localStorage.getItem(k)||""]).size;}$("#storageInfo").textContent=`Perkiraan pemakaian: ${fmt(used/1024)} KB dari batas aplikasi 2.048 KB`;
  }
})();