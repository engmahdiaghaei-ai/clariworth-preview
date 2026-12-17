"use strict";

document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const navigation = document.getElementById("site-nav");
const directory = navigation.querySelector(".site-directory");
const branches = [...directory.querySelectorAll(".directory-branch")];
function closeDirectory() {
  directory.open = false;
  branches.forEach((branch) => { branch.open = false; });
}
function closeMenu() {
  navigation.classList.remove("is-open");
  menu.setAttribute("aria-expanded", "false");
  closeDirectory();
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
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const branch = branches.find((item) => item.open && item.contains(event.target));
  if (directory.open && branch) {
    branch.open = false;
    branch.querySelector("summary").focus();
    return;
  }
  if (directory.open) {
    closeDirectory();
    directory.querySelector("summary").focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (directory.open && !directory.contains(event.target)) closeDirectory();
});
directory.addEventListener("toggle", () => {
  if (!directory.open) branches.forEach((branch) => { branch.open = false; });
});
branches.forEach((branch) => {
  let openedByHover = false;
  branch.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || branch.open) return;
    branch.open = true;
    openedByHover = true;
  });
  branch.addEventListener("pointerleave", () => {
    if (openedByHover && !branch.contains(document.activeElement)) branch.open = false;
    openedByHover = false;
  });
  branch.querySelector("summary").addEventListener("click", (event) => {
    if (openedByHover && event.detail > 0 && branch.open) event.preventDefault();
    openedByHover = false;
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
const enquiryStatus = document.getElementById("enquiry-status");
const service = document.getElementById("service");
if (enquiry) {
  const landing = new URLSearchParams(location.search);
  const landingService = landing.get("service");
  const auditDetails = document.getElementById("audit-enquiry-details");
  const auditSector = document.getElementById("audit-sector");
  const syncAuditDetails = () => {
    const isAudit = service.value === "Audit & assurance";
    auditDetails.hidden = !isAudit;
    auditSector.disabled = !isAudit;
  };
  const requestedService = landingService === "audit" ? "Audit & assurance"
    : landingService === "accounts" ? "Accounts & bookkeeping"
    : landingService === "advisory" ? "Business advisory" : landingService;
  if (Array.from(service.options).some((option) => option.value === requestedService)) service.value = requestedService;
  const sector = landing.get("sector");
  if (service.value === "Audit & assurance" && Array.from(auditSector.options).some((option) => option.value === sector)) auditSector.value = sector;
  syncAuditDetails();
  service.addEventListener("change", syncAuditDetails);
  enquiry.addEventListener("input", () => { enquiryStatus.textContent = ""; });
  enquiry.addEventListener("submit", (event) => {
    event.preventDefault();
    enquiryStatus.textContent = "Your sample enquiry is complete. This preview has not sent or saved it.";
  });
  enquiry.querySelector("button[type=submit]").disabled = false;
}
