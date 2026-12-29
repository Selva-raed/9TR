<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>9TR | التذاكر</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
    <style>
        :root { --bg:#050508; --panel:#0d1017; --panel-2:#141923; --border:#232b3b; --text:#f3f4f6; --muted:#9ca3af; --cyan:#22d3ee; --blue:#3b82f6; --purple:#a855f7; }
        * { margin:0; padding:0; box-sizing:border-box; font-family:'Cairo',sans-serif; }
        body { background:var(--bg); color:var(--text); min-height:100vh; }
        .nav { position:sticky; top:0; z-index:40; backdrop-filter:blur(12px); background:rgba(7,9,14,.86); border-bottom:1px solid var(--border); }
        .nav-inner { max-width:1200px; margin:0 auto; padding:14px 20px; display:flex; align-items:center; justify-content:space-between; }
        .brand { display:flex; align-items:center; gap:10px; color:#fff; text-decoration:none; font-weight:900; }
        .brand img { width:38px; height:38px; border-radius:50%; object-fit:cover; }
        .nav-links { display:flex; gap:18px; }
        .nav-links a { color:var(--muted); text-decoration:none; font-weight:700; }
        .nav-links a.active, .nav-links a:hover { color:#fff; }
        .btn { border:none; border-radius:10px; padding:10px 16px; font-weight:700; cursor:pointer; }
        .btn-cyan { background:var(--cyan); color:#041018; }
        .btn-blue { background:#60a5fa; color:#061224; display:inline-flex; align-items:center; gap:8px; }
        .btn-dark { background:var(--panel-2); color:#fff; border:1px solid var(--border); }
        .container { max-width:1200px; margin:0 auto; padding:28px 20px 60px; }
        .top-bar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; background:var(--panel); border:1px solid var(--border); border-radius:18px; padding:20px; margin-bottom:22px; }
        .layout { display:grid; grid-template-columns:340px 1fr; gap:20px; align-items:start; }
        .list { display:flex; flex-direction:column; gap:10px; }
        .t-item { background:var(--panel); border:1px solid var(--border); border-radius:14px; padding:14px; cursor:pointer; text-align:right; color:var(--text); }
        .t-item.active { border-color:var(--cyan); background:var(--panel-2); }
        .chat-shell { background:var(--panel); border:1px solid var(--border); border-radius:20px; overflow:hidden; display:flex; flex-direction:column; min-height:520px; }
        .chat-head { padding:14px 18px; background:var(--panel-2); border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
        .messages { padding:18px; display:flex; flex-direction:column; gap:12px; flex:1; max-height:420px; overflow-y:auto; }
        .msg { max-width:78%; padding:11px 14px; border-radius:14px; font-size:.9rem; line-height:1.55; }
        .msg.user { background:var(--blue); color:#fff; align-self:flex-start; border-bottom-right-radius:4px; }
        .msg.admin { background:var(--panel-2); border:1px solid var(--border); color:#e5e7eb; align-self:flex-end; border-bottom-left-radius:4px; }
        .msg img { display:block; max-width:240px; border-radius:10px; margin-top:8px; }
        .meta { font-size:.74rem; opacity:.8; margin-bottom:3px; }
        .closed-bar { padding:14px 18px; background:rgba(15,23,42,.92); border-top:1px solid var(--border); text-align:center; color:var(--muted); font-size:.9rem; }
        .reply-form { display:flex; gap:8px; padding:12px 16px; border-top:1px solid var(--border); background:#090c14; }
        input, select, textarea { width:100%; background:#090c14; border:1px solid var(--border); color:#fff; border-radius:10px; padding:10px 12px; margin:6px 0 12px; outline:none; }
        .reply-form input { margin:0; }
        .backdrop { position:fixed; inset:0; background:rgba(0,0,0,.82); display:none; align-items:center; justify-content:center; padding:16px; z-index:90; }
        .backdrop.show { display:flex; }
        .modal { width:100%; max-width:520px; background:var(--panel); border:1px solid var(--border); border-radius:18px; padding:22px; }
        @media (max-width:900px) { .layout { grid-template-columns:1fr; } }
    </style>
</head>
<body>
<nav class="nav">
    <div class="nav-inner">
        <a href="index.html" class="brand"><img src="9TR.png" alt="9TR"><span>9TR</span></a>
        <div class="nav-links">
            <a href="index.html">الأدوات</a>
            <a href="tickets.html" class="active">التذاكر</a>
            <a href="admin.html" id="navAdmin" style="display:none;">صفحة الأدمن</a>
        </div>
    </div>
</nav>

<main class="container">
    <div class="top-bar">
        <div><h1>تذاكر 9TR</h1><p style="color:var(--muted); font-size:.9rem;">الترقيم يبدأ من #500 — تظهر تذاكرك فقط.</p></div>
        <button class="btn btn-cyan" id="openNew">+ تذكرة جديدة</button>
    </div>

    <div class="layout">
        <aside class="list" id="ticketList"></aside>

        <section class="chat-shell">
            <div class="chat-head">
                <div>
                    <strong id="activeTitle">اختر تذكرة</strong>
                    <div style="color:var(--muted); font-size:.82rem;" id="activeMeta"></div>
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <button class="btn btn-blue" id="reopenBtn" style="display:none;">🔓 إعادة فتح التذكرة</button>
                    <button class="btn btn-dark" id="closeBtn" style="display:none;">إغلاق التذكرة</button>
                </div>
            </div>
            <div class="messages" id="msgBox"><div style="color:var(--muted);">لا توجد تذكرة محددة.</div></div>
            <div class="closed-bar" id="closedBar" style="display:none;">🔒 هذه التذكرة مغلقة يمكنك إعادة فتحها من الزر بالأعلى</div>
            <form class="reply-form" id="replyForm" style="display:none;">
                <input id="replyText" placeholder="اكتب رسالتك..." required>
                <label class="btn btn-dark" style="cursor:pointer;">📎<input type="file" id="replyImg" accept="image/*" style="display:none;"></label>
                <button class="btn btn-cyan">إرسال</button>
            </form>
        </section>
    </div>
</main>

<div class="backdrop" id="newModal">
    <div class="modal">
        <div style="display:flex; justify-content:space-between; margin-bottom:10px;"><h3>فتح تذكرة جديدة</h3><button class="btn btn-dark" id="closeNew">✕</button></div>
        <form id="newForm">
            <label>الأداة</label>
            <select id="tTool"><option>Username Tool</option><option>Nuke Tool</option><option>Copy Tool</option></select>
            <label>عنوان التذكرة</label>
            <input id="tTitle" placeholder="مثال: المفتاح لم يتفعل في الأداة" required>
            <label>وصف المشكلة</label>
            <textarea id="tDesc" placeholder="اشرح المشكلة بالتفصيل..." required></textarea>
            <label>مرفق صورة (اختياري)</label>
            <input type="file" id="tImg" accept="image/*">
            <button class="btn btn-cyan" style="width:100%;">إنشاء التذكرة</button>
        </form>
    </div>
</div>

<script src="shared-9tr.js"></script>
<script>
    const S9 = window.S9TR;
    S9.guardAccess(false);
    if (S9.isAdmin()) document.getElementById("navAdmin").style.display = "inline";

    let selectedId = null;

    function readImg(file) {
        if (!file) return Promise.resolve("");
        if (file.size > 700 * 1024) { alert("حجم الصورة أكبر من 700KB."); return Promise.resolve(null); }
        return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
    }

    function renderList() {
        const st = S9.load();
        const mine = st.tickets.filter(t => t.owner === S9.DEVICE_ID);
        if (!selectedId && mine.length) selectedId = mine[0].id;
        ticketList.innerHTML = mine.length ? mine.map(t => `
            <button class="t-item ${t.id === selectedId ? "active" : ""}" data-id="${t.id}">
                <div style="display:flex; justify-content:space-between;"><strong>#${t.num}</strong><span>${t.closed ? "مغلقة" : "مفتوحة"}</span></div>
                <div style="font-weight:800; margin-top:4px;">${S9.esc(t.title)}</div>
                <div style="color:var(--muted); font-size:.82rem;">${S9.esc(t.tool)}</div>
            </button>
        `).join("") : `<div style="color:var(--muted);">لا توجد تذاكر بعد.</div>`;
        renderChat();
    }

    function renderChat() {
        const st = S9.load();
        const t = st.tickets.find(x => x.id === selectedId && x.owner === S9.DEVICE_ID);
        if (!t) {
            activeTitle.textContent = "اختر تذكرة";
            activeMeta.textContent = "";
            msgBox.innerHTML = `<div style="color:var(--muted);">افتح تذكرة جديدة للبدء.</div>`;
            reopenBtn.style.display = closeBtn.style.display = replyForm.style.display = closedBar.style.display = "none";
            return;
        }
        activeTitle.textContent = `#${t.num} — ${t.title}`;
        activeMeta.textContent = `${t.tool} • ${t.createdAt}`;
        reopenBtn.style.display = t.closed ? "inline-flex" : "none";
        closeBtn.style.display = t.closed ? "none" : "inline-flex";
        closedBar.style.display = t.closed ? "block" : "none";
        replyForm.style.display = t.closed ? "none" : "flex";

        msgBox.innerHTML = t.messages.map(m => `
            <div class="msg ${m.role}">
                <div class="meta">${m.role === "admin" ? "الدعم • 9TR" : "أنت"} • ${S9.esc(m.time)}</div>
                <div>${S9.esc(m.text)}</div>
                ${m.img ? `<img src="${m.img}" alt="attachment">` : ""}
            </div>
        `).join("");
        msgBox.scrollTop = msgBox.scrollHeight;
    }

    openNew.addEventListener("click", () => newModal.classList.add("show"));
    closeNew.addEventListener("click", () => newModal.classList.remove("show"));
    ticketList.addEventListener("click", e => {
        const btn = e.target.closest("[data-id]");
        if (!btn) return;
        selectedId = btn.dataset.id;
        renderList();
    });

    newForm.addEventListener("submit", async e => {
        e.preventDefault();
        const img = await readImg(tImg.files[0]);
        if (img === null) return;
        const st = S9.load();
        const num = st.nextTicketNumber;
        st.nextTicketNumber = num + 1;
        const id = "T-" + num;
        const now = new Date().toLocaleTimeString("ar-JO", { hour: "2-digit", minute: "2-digit" });
        st.tickets.unshift({
            id, num, owner: S9.DEVICE_ID, tool: tTool.value, title: tTitle.value.trim(),
            closed: false, createdAt: new Date().toLocaleDateString("ar-JO"),
            messages: [{ role: "user", text: tDesc.value.trim(), img, time: now }]
        });
        S9.save(st);
        S9.log("TICKET_OPEN", `#${num} (${tTool.value})`);
        selectedId = id;
        e.target.reset();
        newModal.classList.remove("show");
        renderList();
    });

    replyForm.addEventListener("submit", async e => {
        e.preventDefault();
        const img = await readImg(replyImg.files[0]);
        if (img === null) return;
        const st = S9.load();
        const t = st.tickets.find(x => x.id === selectedId);
        if (!t || t.closed) return;
        const now = new Date().toLocaleTimeString("ar-JO", { hour: "2-digit", minute: "2-digit" });
        t.messages.push({ role: S9.isAdmin() ? "admin" : "user", text: replyText.value.trim(), img, time: now });
        S9.save(st);
        replyText.value = "";
        replyImg.value = "";
        renderChat();
    });

    closeBtn.addEventListener("click", () => {
        const st = S9.load(); const t = st.tickets.find(x => x.id === selectedId);
        if (!t) return; t.closed = true; S9.save(st); S9.log("TICKET_CLOSE", `Closed #${t.num}`); renderList();
    });

    reopenBtn.addEventListener("click", () => {
        const st = S9.load(); const t = st.tickets.find(x => x.id === selectedId);
        if (!t) return; t.closed = false; S9.save(st); S9.log("TICKET_REOPEN", `Reopened #${t.num}`); renderList();
    });

    renderList();
</script>
</body>
</html>
