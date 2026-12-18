"use strict";

function calculateCashFlow(opening, entries) {
  let balance = opening;
  return entries.map(({ incoming, outgoing }) => (balance += incoming - outgoing));
}

const cashPlanner = document.getElementById("cash-planner");
if (cashPlanner) {
  const opening = document.getElementById("cash-opening");
  const weeks = document.getElementById("cash-weeks");
  const end = document.getElementById("cash-end");
  const low = document.getElementById("cash-low");
  const first = document.getElementById("cash-first");
  const status = document.getElementById("cash-status");
  const mode = document.getElementById("cash-mode");
  const exportButton = document.getElementById("cash-export");
  const format = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  const sample = [[1600,1900],[1200,1600],[900,1200],[2300,2200],[400,2800],[2600,1100],[1600,1500],[1350,1700],[1800,1100],[2000,1300],[2200,1400],[1900,1500],[2400,1800]];
  const rows = sample.map((_, index) => {
    const row = weeks.insertRow();
    const header = document.createElement("th");
    header.scope = "row";
    header.textContent = index + 1;
    row.append(header);
    const inputs = ["cash in", "cash out"].map((label) => {
      const input = document.createElement("input");
      Object.assign(input, { type: "number", step: "0.01", min: "0", max: "1000000000", inputMode: "decimal", placeholder: "0" });
      input.setAttribute("aria-label", `Week ${index + 1} ${label} in pounds`);
      row.insertCell().append(input);
      return input;
    });
    return { incoming: inputs[0], outgoing: inputs[1], closing: row.insertCell() };
  });
  const toPence = (input) => input.value === "" ? 0 : Math.round(input.valueAsNumber * 100);
  const display = (value) => format.format(value / 100);
  let forecast;

  function render() {
    const valid = opening.validity.valid && rows.every(({ incoming, outgoing }) => incoming.validity.valid && outgoing.validity.valid);
    const entries = valid ? rows.map(({ incoming, outgoing }) => ({ incoming: toPence(incoming), outgoing: toPence(outgoing) })) : [];
    const balances = valid ? calculateCashFlow(toPence(opening), entries) : [];
    forecast = valid ? { entries, balances } : null;
    rows.forEach(({ closing }, index) => {
      closing.textContent = valid ? display(balances[index]) : "—";
      closing.classList.toggle("cash-negative", valid && balances[index] < 0);
    });
    end.textContent = valid ? display(balances.at(-1)) : "—";
    low.textContent = valid ? display(Math.min(...balances)) : "—";
    const firstNegative = balances.findIndex((value) => value < 0);
    first.textContent = !valid ? "—" : firstNegative === -1 ? "None" : `Week ${firstNegative + 1}`;
    first.classList.toggle("cash-negative", firstNegative !== -1);
    exportButton.disabled = !valid;
  }

  function showStatus(message) {
    status.textContent = message;
    if (status.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      status.getAnimations().forEach((animation) => animation.cancel());
      status.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    }
  }

  function load(example) {
    cashPlanner.dataset.forecastMode = example ? "example" : "personal";
    mode.textContent = example ? "Example forecast. Choose Clear forecast to start with a blank sheet." : "Your forecast.";
    opening.value = example ? "2500" : "0";
    rows.forEach(({ incoming, outgoing }, index) => {
      incoming.value = example ? sample[index][0] : "";
      outgoing.value = example ? sample[index][1] : "";
    });
    render();
  }

  cashPlanner.addEventListener("submit", (event) => event.preventDefault());
  cashPlanner.addEventListener("input", () => {
    if (cashPlanner.dataset.forecastMode === "example") {
      mode.textContent = "Edited example. Some rows may still contain example figures.";
    }
    render();
    status.textContent = forecast ? "" : "Enter valid pound amounts with up to two decimal places to calculate the forecast.";
  });
  cashPlanner.querySelector("[data-cash-sample]").addEventListener("click", () => {
    load(true);
    showStatus("Example loaded.");
  });
  cashPlanner.querySelector("[data-cash-clear]").addEventListener("click", () => {
    load(false);
    showStatus("Forecast cleared.");
  });
  exportButton.addEventListener("click", () => {
    if (!forecast) return;
    const pounds = (value) => (value / 100).toFixed(2);
    const lines = ["Week,Opening balance (GBP),Cash in (GBP),Cash out (GBP),Closing balance (GBP)"];
    forecast.balances.forEach((balance, index) => {
      const entry = forecast.entries[index];
      const starting = index ? forecast.balances[index - 1] : toPence(opening);
      lines.push([index + 1, pounds(starting), pounds(entry.incoming), pounds(entry.outgoing), pounds(balance)].join(","));
    });
    const url = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/csv;charset=utf-8" }));
    const download = document.createElement("a");
    download.href = url;
    download.download = "clariworth-13-week-cash-flow.csv";
    document.body.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus("CSV export ready.");
  });
  load(true);
  cashPlanner.hidden = false;
}
