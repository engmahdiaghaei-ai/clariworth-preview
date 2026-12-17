"use strict";

const nexusSamples = {
  "2026": [
    ["Close", "Trial balance and nominal ledger", "Ready"],
    ["Close", "Bank reconciliations", "Ready"],
    ["Close", "Year-end journals", "In review"],
    ["Working capital", "Aged receivables report", "Ready"],
    ["Working capital", "Stocktake evidence", "To prepare"],
    ["Governance", "Board minutes", "Ready"],
    ["Governance", "Signed loan agreement", "To prepare"]
  ],
  "2025": [
    ["Close", "Trial balance and nominal ledger", "Ready"],
    ["Close", "Bank reconciliations", "Ready"],
    ["Working capital", "Aged receivables report", "Ready"],
    ["Working capital", "Stocktake evidence", "Ready"],
    ["Governance", "Board minutes", "Ready"],
    ["Governance", "Signed loan agreement", "In review"]
  ]
};

const nexusPeriod = document.getElementById("nexus-period");
const nexusFilter = document.getElementById("nexus-filter");
const nexusMetrics = document.getElementById("nexus-metrics");
const nexusStreams = document.getElementById("nexus-streams");
const nexusRequests = document.getElementById("nexus-requests");

function nexusElement(tag, value, className) {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function renderNexusDemo() {
  const records = nexusSamples[nexusPeriod.value];
  const ready = records.filter(([, , state]) => state === "Ready").length;
  const open = records.length - ready;
  const percentage = Math.round(ready / records.length * 100);
  nexusMetrics.replaceChildren(...[
    ["Records ready", `${ready} / ${records.length}`],
    ["Open requests", String(open)],
    ["Overall readiness", `${percentage}%`]
  ].map(([label, number]) => {
    const metric = nexusElement("div");
    metric.append(nexusElement("small", label), nexusElement("strong", number));
    return metric;
  }));

  const streams = [...new Set(records.map(([stream]) => stream))];
  nexusStreams.replaceChildren(...streams.map(stream => {
    const tasks = records.filter(([category]) => category === stream);
    const done = tasks.filter(([, , state]) => state === "Ready").length;
    const row = nexusElement("div", "", "nexus-stream");
    const caption = nexusElement("p");
    caption.append(nexusElement("span", stream), nexusElement("span", `${done} of ${tasks.length} ready`));
    const bar = nexusElement("progress");
    bar.max = tasks.length;
    bar.value = done;
    bar.setAttribute("aria-label", stream);
    row.append(caption, bar);
    return row;
  }));

  const visible = records.filter(([, , state]) =>
    nexusFilter.value === "all" || (nexusFilter.value === "ready" ? state === "Ready" : state !== "Ready")
  );
  nexusRequests.replaceChildren(...visible.map(([, title, state]) => {
    const item = nexusElement("li");
    item.append(nexusElement("span", title), nexusElement("span", state, state === "Ready" ? "nexus-ready" : "nexus-open"));
    return item;
  }));
}

nexusPeriod.addEventListener("change", renderNexusDemo);
nexusFilter.addEventListener("change", renderNexusDemo);
renderNexusDemo();
