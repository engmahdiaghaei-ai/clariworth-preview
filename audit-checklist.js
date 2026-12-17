"use strict";

const auditChecklist = document.getElementById("audit-checklist-form");
const auditItems = [...auditChecklist.querySelectorAll('input[type="checkbox"]')];
const auditStatus = document.getElementById("audit-checklist-status");

function updateAuditChecklist() {
  const gathered = auditItems.filter(item => item.checked).length;
  auditStatus.textContent = `${gathered} of ${auditItems.length} items marked ready.`;
}

auditChecklist.addEventListener("change", updateAuditChecklist);
auditChecklist.addEventListener("submit", event => {
  event.preventDefault();
  const lines = auditItems.map(item => `[${item.checked ? "x" : " "}] ${item.labels[0].textContent.trim()}`);
  const content = [
    "ClariWorth | Audit readiness checklist",
    auditStatus.textContent,
    "",
    ...lines,
    "",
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

updateAuditChecklist();
auditChecklist.querySelector(".resource-tool-actions").hidden = false;
