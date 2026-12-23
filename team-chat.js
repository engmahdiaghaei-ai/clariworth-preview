"use strict";

(() => {
  const websiteToken = "DqCC44mt5U6YvuEci8uxe9zT";
  if (!websiteToken) return;
  const baseUrl = "https://app.chatwoot.com";
  const scriptUrl = document.currentScript.src;

  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = new URL("team-chat.css?v=5", scriptUrl).href;
  const launcher = document.createElement("div");
  launcher.className = "team-chat";
  launcher.hidden = true;
  launcher.innerHTML = `
    <button class="team-chat-trigger" type="button">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 8.4 8.4 0 0 1-3.7-.8L4 20l1.3-4.3a8.4 8.4 0 0 1-.8-3.7 8 8 0 0 1 8-8 8 8 0 0 1 7.5 7.5Z"/><path d="M9 11h6m-6 3h4"/></svg>
      Chat with our team
    </button>
    <p class="team-chat-status" role="status"></p>`;
  const reveal = () => { launcher.hidden = false; };
  styles.addEventListener("load", reveal, { once: true });
  styles.addEventListener("error", reveal, { once: true });
  document.head.append(styles);
  document.body.append(launcher);

  window.chatwootSettings = {
    hideMessageBubble: true,
    position: "right",
    locale: "en",
    type: "standard"
  };

  const start = launcher.querySelector(".team-chat-trigger");
  const status = launcher.querySelector(".team-chat-status");
  let requested = false;
  let ready = false;
  let timer;

  function openConversation() {
    window.$chatwoot.toggle("open");
    status.textContent = "";
  }

  function showUnavailable() {
    window.clearTimeout(timer);
    status.textContent = "Chat could not connect. Please reload this page to try again.";
  }

  window.addEventListener("chatwoot:ready", () => {
    if (typeof window.$chatwoot?.toggle !== "function") {
      showUnavailable();
      return;
    }
    window.clearTimeout(timer);
    ready = true;
    status.textContent = "";
    if (requested) openConversation();
  }, { once: true });

  start.addEventListener("click", () => {
    if (ready) {
      openConversation();
      return;
    }
    if (requested) return;
    requested = true;
    status.textContent = "Connecting to ClariWorth chat…";
    const sdk = document.createElement("script");
    sdk.async = true;
    sdk.src = `${baseUrl}/packs/js/sdk.js`;
    sdk.addEventListener("load", () => {
      try {
        window.chatwootSDK.run({ websiteToken, baseUrl });
      } catch {
        showUnavailable();
      }
    }, { once: true });
    sdk.addEventListener("error", showUnavailable, { once: true });
    timer = window.setTimeout(showUnavailable, 10000);
    document.head.append(sdk);
  });
})();
