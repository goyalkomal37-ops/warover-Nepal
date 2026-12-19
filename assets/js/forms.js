(function () {
  "use strict";
  const CFG = window.WAROVER_CONFIG || {};
  const esc = (window.WO && window.WO.esc) || ((s) => String(s));

  const KEY_PLACEHOLDER = "YOUR_WEB3FORMS_ACCESS_KEY";
  function isConfigured() {
    return CFG.web3formsKey && CFG.web3formsKey !== KEY_PLACEHOLDER;
  }

  function setStatus(form, type, message) {
    const box = form.querySelector("[data-status]");
    if (!box) return;
    box.textContent = message;
    box.dataset.state = type; // "success" | "error" | "info"
    box.hidden = false;
  }

  function setLoading(form, loading) {
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;
    btn.disabled = loading;
    btn.classList.toggle("is-loading", loading);
    const label = btn.querySelector("[data-btn-label]");
    if (label) {
      if (loading) {
        btn.dataset.originalLabel = label.textContent;
        label.textContent = "Sending…";
      } else if (btn.dataset.originalLabel) {
        label.textContent = btn.dataset.originalLabel;
      }
    }
  }

  async function submitToWeb3Forms(payload) {
    const body = Object.assign(
      { access_key: CFG.web3formsKey, subject: "WarOver Nepal — New Lead" },
      payload
    );
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok || !data.success) {
      throw new Error((data && data.message) || ("Request failed (" + res.status + ")"));
    }
    return data;
  }

  function formToObject(form) {
    const obj = {};
    new FormData(form).forEach((v, k) => { obj[k] = v; });
    return obj;
  }

  // ---------- Line-sheet gate ----------
  function initLineSheetForm() {
    const form = document.getElementById("linesheet-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isConfigured()) {
        setStatus(form, "error", "Form not yet configured. (Admin: add your Web3Forms key in assets/js/config.js.)");
        return;
      }
      setLoading(form, true);
      setStatus(form, "info", "Sending…");

      const payload = formToObject(form);
      payload.lead_type = "line_sheet_download";
      payload.page = "index";

      try {
        await submitToWeb3Forms(payload);
        setStatus(form, "success", "Got it! Your download is starting below.");

        const gate = document.getElementById("linesheet-success");
        if (gate) gate.hidden = false;

        // Trigger PDF download
        const pdfUrl = CFG.lineSheetPdf || "assets/pdf/warover-wholesale-linesheet.pdf";
        const a = document.createElement("a");
        a.href = pdfUrl;
        a.download = "WarOver-Nepal-Wholesale-Line-Sheet.pdf";
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        a.remove();

        form.reset();
      } catch (err) {
        console.error("[line-sheet] submit failed:", err);
        setStatus(form, "error", "Could not submit right now. Please message us on WhatsApp instead.");
      } finally {
        setLoading(form, false);
      }
    });
  }

  // ---------- Dealership / general inquiry form ----------
  function initDealershipForm() {
    const form = document.getElementById("dealership-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isConfigured()) {
        setStatus(form, "error", "Form not yet configured. (Admin: add your Web3Forms key in assets/js/config.js.)");
        return;
      }
      setLoading(form, true);
      setStatus(form, "info", "Sending…");

      const payload = formToObject(form);
      payload.lead_type = "dealership_inquiry";
      payload.page = document.body.dataset.page || "site";

      try {
        await submitToWeb3Forms(payload);
        setStatus(form, "success", "Thank you! Our team will contact you on WhatsApp within 24 hours.");
        form.reset();
      } catch (err) {
        console.error("[dealership] submit failed:", err);
        setStatus(form, "error", "Could not submit right now. Please message us on WhatsApp instead.");
      } finally {
        setLoading(form, false);
      }
    });
  }

  function boot() {
    initLineSheetForm();
    initDealershipForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
