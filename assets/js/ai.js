/* Gemini API dipanggil langsung dari browser. API key hanya hidup di memori halaman. */
(() => {
  let sessionApiKey = "";
  const setKey = key => { sessionApiKey = key.trim(); };
  const hasKey = () => Boolean(sessionApiKey);
  const analyzeImage = async (file) => {
    if (!sessionApiKey) throw new Error("Masukkan API Key Gemini terlebih dahulu.");
    if (!file || !file.type.startsWith("image/")) throw new Error("Pilih file gambar yang valid.");
    if (file.size > 8 * 1024 * 1024) throw new Error("Ukuran foto maksimal 8 MB.");
    const base64 = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () => reject(new Error("Gagal membaca gambar."));
      reader.readAsDataURL(file);
    });
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(sessionApiKey);
    const prompt = `Identifikasi makanan pada gambar. Berikan perkiraan komposisi makanan dan nutrisi secara hati-hati. Jawab HANYA JSON valid dengan bentuk:
{"foods":[{"name":"nama makanan","portion_grams":150,"calories":200,"protein":8,"carbs":30,"fat":5,"fiber":3}],"notes":"catatan ketidakpastian"}
Nilai nutrisi adalah perkiraan untuk seluruh porsi yang terlihat, bukan per 100 gram. Jika tidak yakin, jelaskan dalam notes. Jangan mengarang kepastian.`;
    const response = await fetch(endpoint, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:file.type,data:base64}}]}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}})
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload?.error?.message || `Permintaan AI gagal (${response.status}).`;
      throw new Error(message);
    }
    const text = payload?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("") || "";
    let parsed;
    try { parsed = JSON.parse(text.replace(/^```json\s*/i,"").replace(/```$/,"").trim()); }
    catch { throw new Error("AI mengembalikan format yang tidak dapat dibaca. Coba foto lain."); }
    if (!Array.isArray(parsed.foods) || !parsed.foods.length) throw new Error("AI tidak menemukan makanan yang dapat dikenali.");
    parsed.foods = parsed.foods.map(f => ({
      name:String(f.name || "Makanan").slice(0,100),
      portion_grams:num(f.portion_grams), calories:num(f.calories), protein:num(f.protein),
      carbs:num(f.carbs), fat:num(f.fat), fiber:num(f.fiber)
    }));
    return parsed;
  };
  const num = value => Number.isFinite(Number(value)) ? Math.max(0,Number(value)) : 0;
  window.GiziAI = {setKey,hasKey,analyzeImage};
})();