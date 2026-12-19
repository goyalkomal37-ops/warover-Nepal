(function () {
  "use strict";
  const CFG = window.WAROVER_CONFIG || {};

  // ---------- Helpers ----------
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  window.WO = { $, $$, esc };

  // ---------- WhatsApp deep-link builder ----------
  window.woWhatsAppLink = function (message) {
    const num = String(CFG.whatsappNumber || "").replace(/\D/g, "");
    const text = encodeURIComponent(message || "Hi WarOver Nepal, I'd like to know more about wholesale.");
    return "https://wa.me/" + num + "?text=" + text;
  };

  // ---------- Footer year ----------
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Mobile nav toggle ----------
  const navToggle = $("#nav-toggle");
  const navMenu = $("#nav-menu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    // Close on link click
    $$("a", navMenu).forEach((a) =>
      a.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // ---------- Active section highlight in nav ----------
  const navLinks = $$('a[data-nav]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map();
    navLinks.forEach((a) => {
      const id = a.getAttribute("href");
      if (id && id.startsWith("#")) {
        const el = document.getElementById(id.slice(1));
        if (el) map.set(el, a);
      }
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navLinks.forEach((a) => a.classList.remove("nav-active"));
            const a = map.get(e.target);
            if (a) a.classList.add("nav-active");
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    map.forEach((_, el) => io.observe(el));
  }

  // ---------- Floating WhatsApp button (injected site-wide) ----------
  function injectFloatingWhatsApp() {
    if (document.getElementById("wo-floating-wa")) return;
    const a = document.createElement("a");
    a.id = "wo-floating-wa";
    a.href = window.woWhatsAppLink("Hi WarOver Nepal, I'm a retailer and want to inquire about wholesale.");
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Chat with WarOver Nepal on WhatsApp");
    a.className = "wo-floating-wa";
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.116-.199.058-.371-.029-.52-.087-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
    document.body.appendChild(a);
  }

  // ---------- Catalog (used only on catalog.html) ----------
  async function initCatalog() {
    const grid = $("#catalog-grid");
    if (!grid) return;

    let products = [];
    try {
      const res = await fetch(CFG.catalogJson || "assets/js/catalog.json", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      products = (await res.json()).products || [];
    } catch (err) {
      grid.innerHTML = '<p class="col-span-full text-center text-ink/60 py-16">Could not load catalog. Please refresh the page or contact us on WhatsApp.</p>';
      console.error("[catalog] load failed:", err);
      return;
    }

    // Category tabs
    const tabsWrap = $("#category-tabs");
    let activeCat = "all";
    const categories = CFG.categories || [];
    if (tabsWrap) {
      tabsWrap.innerHTML = categories.map((c, i) => `
        <button type="button" class="cat-tab ${i === 0 ? "is-active" : ""}" data-cat="${esc(c.id)}" role="tab" aria-selected="${i === 0}">
          ${esc(c.label)}
        </button>
      `).join("");
      tabsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".cat-tab");
        if (!btn) return;
        activeCat = btn.dataset.cat;
        $$(".cat-tab", tabsWrap).forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        render();
      });
    }

    function productCard(p) {
      const waMsg = `Hi WarOver Nepal, please share the wholesale rate sheet for Article #${p.code} (${p.name}).`;
      const waHref = window.woWhatsAppLink(waMsg);
      const badge = p.badge ? `<span class="product-badge">${esc(p.badge)}</span>` : "";
      const colors = (p.colorways || []).map((c) => `<span class="color-pill">${esc(c)}</span>`).join("");
      return `
        <article class="product-card" data-code="${esc(p.code)}">
          <div class="product-media">
            ${badge}
            <img src="${esc(p.image)}" alt="${esc(p.name)} — ${esc(p.fabric)}, ${p.gsm} GSM" loading="lazy" decoding="async" width="600" height="750" />
          </div>
          <div class="product-body">
            <div class="product-meta">
              <span class="product-code">${esc(p.code)}</span>
              <span class="product-moq">MOQ: ${esc(p.moq)}</span>
            </div>
            <h3 class="product-name">${esc(p.name)}</h3>
            <p class="product-fabric">${esc(p.fabric)} · <strong>${p.gsm} GSM</strong></p>
            <div class="product-colors">${colors}</div>
            <a class="btn-wa product-cta" href="${waHref}" target="_blank" rel="noopener">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.116-.199.058-.371-.029-.52-.087-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              Request Rate Card
            </a>
          </div>
        </article>`;
    }

    function render() {
      const list = activeCat === "all" ? products : products.filter((p) => p.category === activeCat);
      grid.innerHTML = list.length
        ? list.map(productCard).join("")
        : '<p class="col-span-full text-center text-ink/60 py-16">No products in this category yet.</p>';
      const count = $("#catalog-count");
      if (count) count.textContent = list.length + " article" + (list.length === 1 ? "" : "s");
    }

    render();
  }

  // ---------- Boot ----------
  function boot() {
    injectFloatingWhatsApp();
    initCatalog();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
