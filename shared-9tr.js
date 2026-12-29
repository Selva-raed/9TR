(function () {
    const ADMIN_CODE = "9TR-SELVA-RAED-1000";
    const STATE_KEY = "9TR_MULTI_STATE_V4";
    const DEV_KEY = "9TR_DEV_ID_V1";

    let deviceId = localStorage.getItem(DEV_KEY);
    if (!deviceId) {
        deviceId = "DEV-" + Math.random().toString(36).slice(2, 6).toUpperCase() + "-" + Date.now().toString(36).slice(-4).toUpperCase();
        localStorage.setItem(DEV_KEY, deviceId);
    }

    const defaults = {
        nextTicketNumber: 500,
        usage: { "Username Tool": 0, "Nuke Tool": 0, "Copy Tool": 0 },
        tickets: [],
        announcements: [{ id: "ANN-1", title: "9TR Hub", body: "النسخ واليوزر نيم بتوكن حساب، والنيوك بتوكن بوت.", at: "9TR" }],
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
        } catch (e) {
            return JSON.parse(JSON.stringify(defaults));
        }
    }

    function save(st) { localStorage.setItem(STATE_KEY, JSON.stringify(st)); }
    function esc(s) { return String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
    function isBanned(st) { const s = st || load(); return s.bans.some(b => b.id === deviceId); }
    function isAdmin(st) { const s = st || load(); return s.admins.some(a => a.id === deviceId && a.active !== false); }

    async function log(type, detail) {
        const st = load();
        st.logs.unshift({ time: new Date().toISOString(), type: type, device: deviceId, detail: detail });
        st.logs = st.logs.slice(0, 500);
        save(st);
        if (st.webhook) {
            try {
                await fetch(st.webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: "**[9TR | " + type + "]** " + detail + " (`" + deviceId + "`)" }) });
            } catch (e) {}
        }
    }

    function loginAdmin(code) {
        if (code !== ADMIN_CODE) { log("AUTH_FAIL", "Bad code"); return false; }
        const st = load();
        const ex = st.admins.find(a => a.id === deviceId);
        if (ex) ex.active = true;
        else st.admins.unshift({ id: deviceId, addedAt: new Date().toLocaleString("ar-JO"), active: true });
        save(st);
        log("AUTH_OK", "Admin saved");
        return true;
    }

    function logoutAdminDevice() {
        const st = load();
        const ex = st.admins.find(a => a.id === deviceId);
        if (ex) ex.active = false;
        save(st);
    }

    function guardAccess(requireAdmin) {
        const onBan = location.pathname.endsWith("banned.html");
        if (isBanned() && !onBan) { location.replace("banned.html"); return; }
        if (requireAdmin && !isAdmin()) { location.replace("index.html"); }
    }

    window.S9TR = { DEVICE_ID: deviceId, load: load, save: save, esc: esc, isBanned: isBanned, isAdmin: isAdmin, log: log, loginAdmin: loginAdmin, logoutAdminDevice: logoutAdminDevice, guardAccess: guardAccess };
})();
