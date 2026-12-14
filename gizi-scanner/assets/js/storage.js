/* Penyimpanan lokal dengan batas ukuran dan jumlah item. Foto tidak disimpan. */
(() => {
  const PREFIX = "giziscanner.";
  const MAX_HISTORY = 80;
  const MAX_STORAGE_BYTES = 2 * 1024 * 1024; // batas aplikasi konservatif: 2 MB
  const safeParse = (value, fallback) => { try { return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const bytes = value => new Blob([value]).size;
  const get = (key, fallback = null) => safeParse(localStorage.getItem(PREFIX + key), fallback);
  const set = (key, value) => {
    const serialized = JSON.stringify(value);
    try {
      localStorage.setItem(PREFIX + key, serialized);
      enforceLimit();
      return true;
    } catch (err) {
      if (err && (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED")) {
        pruneHistory(10);
        try { localStorage.setItem(PREFIX + key, serialized); enforceLimit(); return true; } catch {}
      }
      return false;
    }
  };
  const pruneHistory = (removeCount = 10) => {
    const history = get("history", []);
    history.splice(Math.max(0, history.length - removeCount), removeCount);
    localStorage.setItem(PREFIX + "history", JSON.stringify(history));
  };
  const enforceLimit = () => {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) total += bytes(k) + bytes(localStorage.getItem(k) || "");
    }
    while (total > MAX_STORAGE_BYTES) {
      const before = get("history", []);
      if (!before.length) break;
      before.pop();
      localStorage.setItem(PREFIX + "history", JSON.stringify(before));
      total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) total += bytes(k) + bytes(localStorage.getItem(k) || "");
      }
    }
  };
  const saveAnalysis = item => {
    const history = get("history", []);
    history.unshift(item);
    history.splice(MAX_HISTORY);
    return set("history", history);
  };
  const clearHistory = () => set("history", []);
  const defaults = {
    profile: { name: "Pengguna", goal: 2000 },
    history: [],
    foodCatalog: [
      {name:"Nasi putih",calories:130,protein:2.7,carbs:28.2,fat:0.3,fiber:0.4},
      {name:"Telur rebus",calories:155,protein:13,carbs:1.1,fat:11,fiber:0},
      {name:"Dada ayam matang",calories:165,protein:31,carbs:0,fat:3.6,fiber:0},
      {name:"Tempe",calories:193,protein:20.3,carbs:7.6,fat:10.8,fiber:1.4},
      {name:"Tahu",calories:76,protein:8.1,carbs:1.9,fat:4.8,fiber:0.3},
      {name:"Pisang",calories:89,protein:1.1,carbs:22.8,fat:0.3,fiber:2.6},
      {name:"Apel",calories:52,protein:0.3,carbs:13.8,fat:0.2,fiber:2.4},
      {name:"Roti tawar",calories:265,protein:9,carbs:49,fat:3.2,fiber:2.7},
      {name:"Ikan salmon matang",calories:206,protein:22,carbs:0,fat:12,fiber:0},
      {name:"Kentang rebus",calories:87,protein:1.9,carbs:20.1,fat:0.1,fiber:1.8}
    ]
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (localStorage.getItem(PREFIX + key) === null) set(key, value);
  }
  window.GiziStore = { get, set, saveAnalysis, clearHistory, enforceLimit, prefix:PREFIX };
})();