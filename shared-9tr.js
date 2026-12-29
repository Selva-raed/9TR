(function () {
    const ADMIN_CODE = "9TR-SELVA-RAED-1000";
    const STATE_KEY = "9TR_MULTI_STATE_V3";
    const DEV_KEY = "9TR_DEV_ID_V1";

    function getDeviceId() {
        let id = localStorage.getItem(DEV_KEY);
        if (!id) {
            id = "DEV-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Date.now().toString(36).slice(-4).toUpperCase();
            localStorage.setItem(DEV_KEY, id);
        }
        return id;
    }

    const DEVICE_ID = getDeviceId();
    const defaults = {
        nextTicketNumber: 500,
        usage: { "Username Tool": 0, "Nuke Tool": 0, "Copy Tool": 0 },
        tickets: [],
        announcements: [
            { id: "ANN-1", title: "تحديث نظام التذاكر 9TR", body: "تم تفعيل الترقيم من #500 مع إرفاق الصور وإعادة فتح التذكرة.", at: "9TR" }
        ],
        admins: [],
        bans: [],
        logs: [],
        webhook: ""
    };

    function load() {
        try {
            const p = JSON.parse(localStorage.getItem(STATE_KEY) || "null") || {};
            const n = Number(p.nextTicketNumber);
            return {
                nextTicketNumber: Number.isFinite(n) && n >= 500 ? n : 500,
                usage: Object.assign({}, defaults.usage, p.usage || {}),
                tickets: Array.isArray(p.tickets) ? p.tickets : [],
                announcements: Array.isArray(p.announcements) ? p.announcements : defaults.announcements.slice(),
                admins: Array.isArray(p.admins) ? p.admins : [],
                bans: Array.isArray(p.bans) ? p.bans : [],
                logs: Array.isArray(p.logs) ? p.logs : [],
                webhook: p.webhook || ""
            };
        } catch {
            return JSON.parse(JSON.stringify(defaults));
        }
    }

    function save(st) { localStorage.setItem(STATE_KEY, JSON.stringify(st)); }
    function esc(s) { return String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
    function isBanned(st = load()) { return st.bans.some(b => b.id === DEVICE_ID); }
    function isAdmin(st = load()) { return st.admins.some(a => a.id === DEVICE_ID && a.active !== false); }

    async function log(type, detail) {
        const st = load();
        st.logs.unshift({ time: new Date().toISOString(), type, device: DEVICE_ID, detail });
        st.logs = st.logs.slice(0, 500);
        save(st);
        if (st.webhook) {
            try {
                await fetch(st.webhook, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: `**[9TR | ${type}]** ${detail} (\`${DEVICE_ID}\`)` })
                });
            } catch {}
        }
    }

    function loginAdmin(code) {
        if (code !== ADMIN_CODE) { log("AUTH_FAIL", "Bad code"); return false; }
        const st = load();
        const ex = st.admins.find(a => a.id === DEVICE_ID);
        if (ex) ex.active = true;
        else st.admins.unshift({ id: DEVICE_ID, addedAt: new Date().toLocaleString("ar-JO"), active: true });
        save(st);
        log("AUTH_OK", "Admin device saved");
        return true;
    }

    function logoutAdminDevice() {
        const st = load();
        const ex = st.admins.find(a => a.id === DEVICE_ID);
        if (ex) ex.active = false;
        save(st);
        log("AUTH_OUT", "Admin session deactivated on device");
    }

    function guardAccess(requireAdmin) {
        const onBan = location.pathname.endsWith("banned.html");
        if (isBanned() && !onBan) { location.replace("banned.html"); return; }
        if (requireAdmin && !isAdmin()) { location.replace("index.html"); }
    }

    window.S9TR = { DEVICE_ID, load, save, esc, isBanned, isAdmin, log, loginAdmin, logoutAdminDevice, guardAccess };
})();
