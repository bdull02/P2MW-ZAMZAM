/* ==========================================
   JB GARAGE - Widget AI Asisten Pembeli (Mas JB)
   Hanya tampil untuk akun dengan peran pembeli
========================================== */

(() => {
  const KEY = "jb_ai_hist";
  const CHIPS = [
    "Budget 15 jutaan, motor apa ya yang cocok buat harian?",
    "Bingung pilih Beat atau Scoopy, enakan mana?",
    "Ada motor apa aja yang tersedia sekarang?",
  ];
  const WELCOME =
    "Halo, aku Mas JB 👋 Lagi bingung mau pilih motor apa? Ceritain aja budget, daerah pemakaian, atau kebutuhan kamu — kita diskusi bareng! Nanti aku carikan dari stok motor yang tersedia, bantu bandingin pilihannya, terus arahin langsung ke penjualnya.";

  let hist = [];
  let busy = false;

  const $ = (id) => document.getElementById(id);
  const esc = JB.esc;

  try {
    hist = JSON.parse(sessionStorage.getItem(KEY) || "[]");
  } catch {
    hist = [];
  }

  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-30)));
    } catch {}
  };

  // Format aman: escape dulu, baru **tebal** dan baris baru
  const fmt = (t) =>
    esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\n/g, "<br>");

  function cardHTML(c) {
    const img = c.image
      ? `<img src="${esc(c.image)}" alt="">`
      : `<div class="ph">${c.type === "mobil" ? "🚗" : "🏍"}</div>`;

    return `<div class="ai-card">${img}<div class="info"><b>${esc(c.title)} ${esc(c.year)}</b>${JB.rupiah(c.price)} · 📍 ${esc(c.city)}<br><button type="button" class="btn btn-primary btn-sm mt-1 py-0" data-open="${esc(c.id)}">Lihat &amp; chat penjual</button></div></div>`;
  }

  function addBubble(kind, html) {
    const box = $("aiMsgs");
    box.insertAdjacentHTML("beforeend", `<div class="ai-b ${kind}">${html}</div>`);
    box.scrollTop = box.scrollHeight;
  }

  function addCards(cards) {
    const box = $("aiMsgs");
    box.insertAdjacentHTML("beforeend", cards.map(cardHTML).join(""));
    box.scrollTop = box.scrollHeight;
  }

  function renderAll() {
    $("aiMsgs").innerHTML = "";
    addBubble("bot", fmt(WELCOME));

    if (!hist.length) {
      $("aiMsgs").insertAdjacentHTML(
        "beforeend",
        `<div class="ai-chips">${CHIPS.map((c) => `<button type="button" class="ai-chip">${esc(c)}</button>`).join("")}</div>`,
      );
    }

    hist.forEach((m) => {
      if (m.role === "user") addBubble("me", fmt(m.content));
      else {
        addBubble("bot", fmt(m.display || m.content));
        if (m.cards?.length) addCards(m.cards);
      }
    });
  }

  async function send(text) {
    text = text.trim();
    if (!text || busy) return;

    busy = true;
    $("aiSend").disabled = true;
    $("aiMsgs").querySelector(".ai-chips")?.remove();

    hist.push({ role: "user", content: text });
    addBubble("me", fmt(text));
    $("aiInput").value = "";

    addBubble("bot ai-typing", "<span></span><span></span><span></span>");

    try {
      const d = await JB.request("api/ai.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: hist.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      $("aiMsgs").querySelector(".ai-typing")?.remove();

      hist.push({
        role: "assistant",
        content: d.raw,
        display: d.reply,
        cards: d.listings,
      });

      addBubble("bot", fmt(d.reply));
      if (d.listings.length) addCards(d.listings);
    } catch (e) {
      $("aiMsgs").querySelector(".ai-typing")?.remove();
      hist.pop(); // pesan gagal tidak dimasukkan ke riwayat
      addBubble("err", esc(e.message));
    } finally {
      busy = false;
      $("aiSend").disabled = false;
      save();
      $("aiInput").focus();
    }
  }

  function mount() {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <button type="button" class="ai-fab" id="aiFab" aria-label="Buka asisten AI">🤖 Tanya Mas JB</button>
      <section class="ai-panel" id="aiPanel" aria-label="Asisten AI Mas JB">
        <div class="ai-head">
          <span class="fs-4">🤖</span>
          <div><div class="t">Mas JB</div><small>Asisten AI · rekomendasi &amp; bandingin unit</small></div>
          <button type="button" class="x" id="aiClose" aria-label="Tutup">&times;</button>
        </div>
        <div class="ai-msgs" id="aiMsgs"></div>
        <form class="ai-foot" id="aiForm">
          <div class="input-group">
            <input type="text" class="form-control" id="aiInput" maxlength="1000" placeholder="Tanya apa aja soal motor…" autocomplete="off">
            <button class="btn btn-primary" id="aiSend" type="submit">Kirim</button>
          </div>
        </form>
      </section>`,
    );

    const panel = $("aiPanel");
    const toggle = (open) => {
      panel.classList.toggle("open", open);
      $("aiFab").style.display = open ? "none" : "";
      if (open) {
        renderAll();
        $("aiInput").focus();
      }
    };

    $("aiFab").addEventListener("click", () => toggle(true));
    $("aiClose").addEventListener("click", () => toggle(false));
    $("aiForm").addEventListener("submit", (e) => {
      e.preventDefault();
      send($("aiInput").value);
    });

    $("aiMsgs").addEventListener("click", (e) => {
      const chip = e.target.closest(".ai-chip");
      if (chip) return send(chip.textContent);

      const btn = e.target.closest("[data-open]");
      if (!btn) return;

      toggle(false);

      if (window.JBOpenListing) window.JBOpenListing(btn.dataset.open);
      else location.href = "index.php#listing";
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const u = await JB.currentUser();
    if (u && u.role === "pembeli") mount();
  });
})();
