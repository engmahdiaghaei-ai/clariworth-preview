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
  navigation.classList.remove("is-open");
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  if (navigation.classList.contains("is-open")) closeMenu();
  else {
    navigation.classList.add("is-open");
    menu.setAttribute("aria-expanded", "true");
  }
});
navigation.addEventListener("click", (event) => {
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
  } else if (menu.getAttribute("aria-expanded") === "true") {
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
  const whatsapp = document.getElementById("contact-whatsapp");
  const syncAuditDetails = () => {
    const isAudit = service.value === "audit";
    auditDetails.hidden = !isAudit;
    auditSector.disabled = !isAudit;
  };
  const requestedService = landing.get("service");
  if (Array.from(service.options).some((option) => option.value === requestedService)) service.value = requestedService;
  const sector = landing.get("sector");
  if (service.value === "audit" && Array.from(auditSector.options).some((option) => option.value === sector)) auditSector.value = sector;
  syncAuditDetails();
  service.addEventListener("change", syncAuditDetails);
  message.addEventListener("input", () => message.setCustomValidity(""));
  enquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = message.value.trim();
    if (!note) {
      message.setCustomValidity("Please tell us briefly what you need.");
      message.reportValidity();
      return;
    }
    const draft = ["Hello Clariworth,"];
    if (service.value) draft.push("Service: " + service.selectedOptions[0].textContent);
    if (!auditSector.disabled && auditSector.value) draft.push("Organisation: " + auditSector.selectedOptions[0].textContent);
    draft.push("", note);
    const target = new URL(whatsapp.href);
    target.searchParams.set("text", draft.join("\n"));
    location.assign(target.href);
  });
  enquiry.hidden = false;
}
