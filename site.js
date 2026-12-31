"use strict";

document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const navigation = document.getElementById("site-nav");
const serviceNav = document.getElementById("service-navigation");
const serviceMenus = [...(serviceNav?.querySelectorAll("[data-service-menu]") ?? [])];
const compactNavigation = matchMedia("(max-width: 880px)");
const hoverServiceNavigation = matchMedia("(min-width: 781px) and (hover: hover) and (pointer: fine)");
const hoverMenus = new Set();
const closeTimers = new Map();
function cancelServiceClose(item) {
  clearTimeout(closeTimers.get(item));
  closeTimers.delete(item);
}
function closeServiceMenu(item) {
  for (const branch of serviceMenus.filter((branch) => item.contains(branch))) {
    cancelServiceClose(branch);
    hoverMenus.delete(branch);
    branch.open = false;
  }
}
function closeMenu() {
  navigation?.classList.remove("is-open");
  menu?.setAttribute("aria-expanded", "false");
}
if (navigation) menu?.addEventListener("click", () => {
  if (navigation.classList.contains("is-open")) closeMenu();
  else {
    navigation.classList.add("is-open");
    menu.setAttribute("aria-expanded", "true");
  }
});
navigation?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
compactNavigation.addEventListener("change", closeMenu);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const branch = event.target.closest?.("[data-service-menu][open]");
  if (branch) {
    closeServiceMenu(branch);
    branch.querySelector("summary").focus();
    event.preventDefault();
    return;
  }
  if (serviceMenus.some((item) => item.open)) {
    serviceMenus.forEach(closeServiceMenu);
  } else if (menu?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (serviceNav && !serviceNav.contains(event.target)) serviceMenus.forEach(closeServiceMenu);
});
serviceMenus.forEach((item) => {
  item.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !hoverServiceNavigation.matches) return;
    cancelServiceClose(item);
    if (item.open) return;
    item.open = true;
    hoverMenus.add(item);
  });
  item.addEventListener("pointerleave", () => {
    if (!hoverMenus.has(item)) return;
    closeTimers.set(item, setTimeout(() => {
      closeTimers.delete(item);
      if (!item.contains(document.activeElement)) closeServiceMenu(item);
    }, 180));
  });
  item.querySelector("summary").addEventListener("click", (event) => {
    if (hoverMenus.has(item) && event.detail > 0 && item.open) event.preventDefault();
    hoverMenus.delete(item);
    cancelServiceClose(item);
  });
  item.addEventListener("toggle", () => {
    if (!item.open) {
      closeServiceMenu(item);
      return;
    }
    for (const sibling of item.parentElement.children) {
      if (sibling !== item && sibling.matches("[data-service-menu][open]") && !sibling.contains(document.activeElement)) {
        closeServiceMenu(sibling);
      }
    }
  });
});

const sectorSearch = document.getElementById("sector-search-input");
if (sectorSearch) {
  const searchControls = sectorSearch.closest(".sector-search");
  const searchStatus = document.getElementById("sector-search-status");
  const emptyMessage = document.getElementById("sector-search-empty");
  const clearSearch = searchControls.querySelector("[data-clear-sector-search]");
  const searchWords = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(/ +/).filter(Boolean);
  const sectors = [...document.getElementById("sector-search-list").children].map((item) => ({
    item,
    searchOnly: item.hasAttribute("data-search-only"),
    words: searchWords(`${item.querySelector("h3").textContent} ${item.querySelector("p").textContent} ${item.dataset.searchAliases ?? ""}`)
  }));
  const industryCount = sectors.filter((sector) => !sector.searchOnly).length;
  const updateSectors = () => {
    const terms = searchWords(sectorSearch.value);
    let count = 0;
    for (const sector of sectors) {
      const matches = (!sector.searchOnly || terms.length > 0) && terms.every((term) => sector.words.some((word) => word.startsWith(term)));
      sector.item.hidden = !matches;
      if (matches) count++;
    }
    clearSearch.disabled = sectorSearch.value === "";
    emptyMessage.hidden = count !== 0;
    searchStatus.textContent = terms.length
      ? count === 0 ? "No guides found." : `${count} ${count === 1 ? "guide" : "guides"} found.`
      : `Showing all ${industryCount} industries.`;
  };
  sectorSearch.addEventListener("input", updateSectors);
  clearSearch.addEventListener("click", () => {
    sectorSearch.value = "";
    updateSectors();
    sectorSearch.focus();
  });
  searchControls.hidden = false;
  sectorSearch.value = (new URLSearchParams(location.search).get("q") || "").slice(0, 100);
  updateSectors();
}

const calculator = document.getElementById("vat-form");
const amount = document.getElementById("amount");
const rate = document.getElementById("rate");
const mode = document.getElementById("mode");
const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
function updateVat() {
  const pence = Math.round(amount.valueAsNumber * 100);
  const percentage = Number(rate.value);
  const removing = mode.value === "remove";
  const valid = amount.validity.valid && Number.isFinite(pence);
  const net = removing ? Math.round(pence * 100 / (100 + percentage)) : pence;
  const vat = removing ? pence - net : Math.round(net * percentage / 100);
  for (const [id, value] of Object.entries({net, vat, gross: net + vat})) {
    document.getElementById(id).textContent = valid ? money.format(value / 100) : "—";
  }
}
if (calculator) {
  calculator.addEventListener("input", updateVat);
  calculator.addEventListener("change", updateVat);
  calculator.addEventListener("submit", (event) => event.preventDefault());
  updateVat();
}

const enquiry = document.getElementById("enquiry");
if (enquiry) {
  const landing = new URLSearchParams(location.search);
  const service = document.getElementById("service");
  const auditDetails = document.getElementById("audit-enquiry-details");
  const auditSector = document.getElementById("audit-sector");
  const message = document.getElementById("message");
  const enquiryName = document.getElementById("enquiry-name");
  const replyField = document.getElementById("enquiry-reply-field");
  const reply = document.getElementById("enquiry-reply");
  const enquiryStatus = document.getElementById("enquiry-status");
  const sendButton = enquiry.querySelector('button[value="email"]');
  const formId = enquiry.dataset.formspreeId?.trim();
  const endpoint = location.protocol === "https:" && /^[a-z0-9]{8}$/i.test(formId || "")
    ? `https://formspree.io/f/${formId}`
    : "";
  let sending = false;
  const primaryWhatsApp = document.getElementById("contact-whatsapp");
  const whatsappLinks = {
    "whatsapp": primaryWhatsApp,
    "whatsapp-one": primaryWhatsApp,
    "whatsapp-two": document.getElementById("contact-whatsapp-two")
  };
  const email = document.querySelector('#contact-email a[href^="mailto:"]');
  const deadline = document.getElementById("enquiry-deadline");
  if (endpoint) {
    replyField.hidden = false;
    reply.disabled = false;
    sendButton.firstChild.textContent = "Send enquiry ";
    document.getElementById("enquiry-note").textContent = "Enter your email so we can reply. Please leave out tax references, bank details and documents.";
  }
  const setEnquiryStatus = (text) => {
    enquiryStatus.textContent = text;
    enquiryStatus.hidden = !text;
    if (text) enquiryStatus.focus();
  };
  const syncAuditDetails = () => {
    const isAudit = service.value === "audit";
    auditDetails.hidden = !isAudit;
    auditSector.disabled = !isAudit;
  };
  const requestedService = landing.get("service");
  if (Array.from(service.options).some((option) => option.value === requestedService)) service.value = requestedService;
  const sector = landing.get("sector");
  if (service.value === "audit" && Array.from(auditSector.options).some((option) => option.value === sector)) auditSector.value = sector;
  const industry = document.getElementById("enquiry-industry");
  if (industry) industry.value = (landing.get("industry") || "").trim().slice(0, 100);
  syncAuditDetails();
  service.addEventListener("change", syncAuditDetails);
  message.addEventListener("input", () => message.setCustomValidity(""));
  enquiry.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const channel = event.submitter?.value;
    const whatsapp = Object.hasOwn(whatsappLinks, channel) ? whatsappLinks[channel] : null;
    const useWhatsApp = Boolean(whatsapp);
    if (!enquiry.reportValidity()) return;
    if (endpoint && !useWhatsApp && !reply.value.trim()) {
      reply.required = true;
      reply.reportValidity();
      reply.required = false;
      return;
    }
    const note = message.value.trim();
    if (!note) {
      message.setCustomValidity("Please tell us briefly what you need.");
      message.reportValidity();
      return;
    }
    const draft = ["Hello Clariworth,"];
    if (enquiryName?.value.trim()) draft.push("Name: " + enquiryName.value.trim());
    if (service.value) draft.push("Service: " + service.selectedOptions[0].textContent);
    if (industry?.value.trim()) draft.push("Industry: " + industry.value.trim());
    if (!auditSector.disabled && auditSector.value) draft.push("Organisation: " + auditSector.selectedOptions[0].textContent);
    if (deadline?.valueAsDate) {
      const formatted = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(deadline.valueAsDate);
      draft.push("Deadline: " + formatted);
    }
    draft.push("", note);
    if (!useWhatsApp && endpoint) {
      sending = true;
      sendButton.disabled = true;
      setEnquiryStatus("Sending your enquiry…");
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new URLSearchParams({
            email: reply.value.trim(),
            message: draft.join("\n")
          }),
          signal: AbortSignal.timeout(12000)
        });
        if (!response.ok) throw new Error("Could not send enquiry");
        enquiry.reset();
        syncAuditDetails();
        setEnquiryStatus("Thank you. We received your enquiry and will reply by email.");
        document.dispatchEvent(new Event("clariworth:enquiry-accepted"));
      } catch {
        setEnquiryStatus("We couldn't confirm delivery. You can try again, use WhatsApp or email info@clariworth.co.uk directly.");
      } finally {
        sending = false;
        sendButton.disabled = false;
      }
      return;
    }
    if (!useWhatsApp && email) {
      const subject = service.value ? "ClariWorth enquiry: " + service.selectedOptions[0].textContent : "Enquiry for ClariWorth";
      const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft.join("\r\n"))}`;
      location.assign(`${email.href}?${query}`);
      return;
    }
    if (!whatsapp) return;
    const target = new URL(whatsapp.href);
    target.searchParams.set("text", draft.join("\n"));
    document.dispatchEvent(new Event("clariworth:whatsapp-handoff"));
    location.assign(target.href);
  });
  enquiry.hidden = false;
  if (location.hash === "#enquiry") enquiry.scrollIntoView();
}
;
(() => {
  'use strict';
  if (location.protocol !== 'https:' || location.hostname !== 'clariworth.co.uk') return;
  const preferenceKey = 'clariworth.analytics.v1';
  const measurementId = 'G-PMNXWNVF2W';
  let started = false;
  let preference;
  function tag() {
    window.dataLayer.push(arguments);
  }

  function trackContact(name) {
    if (!started || preference !== 'allowed' || window['ga-disable-' + measurementId]) return;
    tag('event', name, {
      send_to: measurementId,
      page_location: location.origin + location.pathname,
      page_title: document.title,
      page_referrer: '',
    });
  }

  document.addEventListener('clariworth:enquiry-accepted', () => trackContact('generate_lead'));
  document.addEventListener('clariworth:whatsapp-handoff', () => trackContact('whatsapp_click'));
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented) return;
    const target = new URL(link.href);
    if (target.protocol === 'tel:') trackContact('phone_click');
    else if (target.protocol === 'https:' && target.hostname === 'wa.me') trackContact('whatsapp_click');
  });
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey));
    if (saved?.expires > Date.now()) preference = saved.choice;
  } catch {}

  function startAnalytics() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag('js', new Date());
    tag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 15552000,
      cookie_update: false
    });
    tag('event', 'page_view', {
      send_to: measurementId,
      page_location: location.origin + location.pathname,
      page_title: document.title,
      page_referrer: '',
    });
    const loader = document.createElement('script');
    loader.async = true;
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    loader.referrerPolicy = 'no-referrer';
    document.head.append(loader);
  }

  const footer = document.querySelector('footer');
  const hasChoice = preference === 'allowed' || preference === 'declined';
  const overlay = document.createElement('div');
  overlay.className = 'cw-analytics-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;padding:1rem;box-sizing:border-box;background:rgba(13,35,45,.55);z-index:2147483000';
  const panel = document.createElement('section');
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','cw-analytics-title');
  panel.innerHTML = '<h2 id="cw-analytics-title">Website analytics</h2><p>With your permission, we use Google Analytics to see which pages people visit and improve the site. You can change your choice anytime. <a href="/privacy.html#analytics">Privacy notice</a></p>';
  panel.style.cssText = 'width:min(28rem,100%);max-height:85vh;overflow:auto;box-sizing:border-box;padding:1.25rem 1.25rem 1.125rem;border:1px solid #b5c7c8;border-radius:1rem;background:#fffdf6;color:#102f3b;box-shadow:0 18px 60px #0f2c3a55';
  panel.querySelector('h2').style.cssText = 'margin:0 0 .5rem;font-size:1.2rem;color:inherit';
  panel.querySelector('p').style.cssText = 'margin:0 0 1rem;font-size:.92rem;line-height:1.55;color:inherit';
  panel.querySelector('a').style.cssText = 'color:inherit;text-decoration:underline';
  const decline = makeButton('Decline analytics');
  const accept = makeButton('Allow analytics');
  decline.addEventListener('click', () => save('declined'));
  accept.addEventListener('click', () => save('allowed'));
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
  for (const button of [decline, accept]) button.style.cssText = 'flex:1 1 auto;min-height:44px;padding:.45rem .75rem;border:1px solid #174550;border-radius:.5rem;background:#f5f8f6;color:#13353e;font:inherit;font-weight:600;cursor:pointer';
  actions.append(decline, accept);
  panel.append(actions);
  overlay.append(panel);
  document.body.append(overlay);

  let lastFocus = null;
  function openPanel() {
    overlay.style.display = 'flex';
    document.documentElement.style.overflow = 'hidden';
    lastFocus = document.activeElement;
    accept.focus();
  }
  function closePanel() {
    overlay.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  }
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePanel();
  });

  const settings = makeButton('Analytics preferences');
  settings.className = 'cw-analytics-link';
  settings.style.cssText = 'display:block;margin:0 auto 1rem;padding:.25rem .5rem;border:0;background:none;color:inherit;font:inherit;font-size:.78rem;text-decoration:underline;cursor:pointer;opacity:.75';
  settings.addEventListener('click', openPanel);
  if (footer) footer.append(settings);

  if (hasChoice) closePanel(); else openPanel();
  if (preference === 'allowed') startAnalytics();

  function makeButton(text) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    return button;
  }

  function save(choice) {
    preference = choice;
    try { localStorage.setItem(preferenceKey, JSON.stringify({choice, expires:Date.now()+15552000000})); } catch {}
    closePanel();
    if (choice === 'allowed') {
      startAnalytics();
    } else {
      window['ga-disable-' + measurementId] = true;
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=clariworth.co.uk; Secure; SameSite=Lax';
      }
      if (started) location.reload();
    }
  }
})();
