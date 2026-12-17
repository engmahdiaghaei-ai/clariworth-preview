"use strict";

const auditChecklist = document.getElementById("audit-checklist-form");
const auditStatus = document.getElementById("audit-checklist-status");
const sectorSelect = document.getElementById("checklist-sector");
const yearEnd = document.getElementById("checklist-year-end");
const sectorRecords = document.getElementById("audit-sector-records");
const sectorChoices = new Map();
const profiles = {
  charity: [["Restricted funds: movements and balances by fund", true], ["Grant agreements and evidence of eligible expenditure", true], ["Trustee minutes, conflicts register and related-party records"]],
  education: [["Pupil funding statements and income reconciliation", true], ["Payroll reconciliation and pension schedules", true], ["Trustee approvals, procurement and contract evidence"]],
  manufacturing: [["Stocktake instructions, count sheets and movement cut-off", true], ["Inventory valuation, costing and slow-moving stock review", true], ["Work-in-progress schedules by production job"]],
  property: [["Contract schedules, valuations and revenue cut-off", true], ["Work-in-progress, retention and variation schedules", true], ["Project cost breakdowns and subcontractor reconciliations"]],
  technology: [["Subscription contracts and deferred revenue reconciliation", true], ["Development cost records and capitalisation support", true], ["Billing exports matched to the ledger"]],
  ecommerce: [["Payment processor settlements matched to orders and bank receipts", true], ["Refunds, disputes and marketplace fees reconciled", true], ["Inventory held by fulfilment partners and year-end dispatch cut-off"]]
};

const getRecords = () => [...auditChecklist.querySelectorAll('input[type="checkbox"]')];

function showSectorRecords() {
  for (const label of sectorRecords.querySelectorAll("label")) label.remove();
  const sector = sectorSelect.value;
  const records = profiles[sector] ?? [];
  const selected = sectorChoices.get(sector) ?? new Set();
  sectorChoices.set(sector, selected);
  records.forEach(([name, priority], index) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = selected.has(index);
    if (priority) checkbox.dataset.priority = "";
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selected.add(index);
      else selected.delete(index);
    });
    label.append(checkbox, " ", name);
    sectorRecords.append(label);
  });
  sectorRecords.hidden = records.length === 0;
}

function updateAuditChecklist() {
  const records = getRecords();
  const gathered = records.filter(item => item.checked).length;
  const priorities = records.filter(item => !item.checked && item.hasAttribute("data-priority")).length;
  auditStatus.textContent = `${gathered} of ${records.length} records marked ready. ${priorities} outstanding ${priorities === 1 ? "priority" : "priorities"}.`;
}

auditChecklist.addEventListener("change", event => {
  if (event.target === sectorSelect) showSectorRecords();
  updateAuditChecklist();
});
auditChecklist.addEventListener("submit", event => {
  event.preventDefault();
  const records = getRecords();
  const section = (title, items) => [title, ...(items.length ? items.map(item => `- ${item.labels[0].textContent.trim()}`) : ["None"]), ""];
  const formattedYearEnd = yearEnd.valueAsDate
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(yearEnd.valueAsDate)
    : "Not specified";
  const content = [
    "ClariWorth | Audit readiness checklist",
    `Sector: ${sectorSelect.selectedOptions[0].textContent}`,
    `Financial year end: ${formattedYearEnd}`,
    auditStatus.textContent,
    "",
    ...section("Prepare first", records.filter(item => !item.checked && item.hasAttribute("data-priority"))),
    ...section("Other records to gather", records.filter(item => !item.checked && !item.hasAttribute("data-priority"))),
    ...section("Already gathered", records.filter(item => item.checked)),
    "Use alongside the request list provided by your auditor."
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const download = document.createElement("a");
  download.href = url;
  download.download = "clariworth-audit-checklist.txt";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

showSectorRecords();
updateAuditChecklist();
auditChecklist.querySelector(".audit-checklist-setup").hidden = false;
auditChecklist.querySelector(".resource-tool-actions").hidden = false;
