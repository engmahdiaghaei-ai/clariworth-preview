"use strict";

(() => {
  const websiteToken = "";
  const baseUrl = "https://app.chatwoot.com";

  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = new URL("team-chat.css", document.currentScript.src).href;
  document.head.append(styles);

  const launcher = document.createElement("details");
  launcher.className = "team-chat";
  launcher.hidden = true;
  launcher.innerHTML = `
    <summary>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 8.4 8.4 0 0 1-3.7-.8L4 20l1.3-4.3a8.4 8.4 0 0 1-.8-3.7 8 8 0 0 1 8-8 8 8 0 0 1 7.5 7.5Z"/><path d="M9 11h6m-6 3h4"/></svg>
      Chat with our team
    </summary>
    <div class="team-chat-panel">
      <p><strong>How can we help?</strong></p>
      <p>For now, send your enquiry on WhatsApp. Please keep financial details and documents out of your first message.</p>
      <a href="https://wa.me/447523740001">Continue to WhatsApp <span aria-hidden="true">↗</span></a>
    </div>`;
  styles.addEventListener("load", () => { launcher.hidden = false; }, { once: true });
  launcher.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !launcher.open) return;
    launcher.open = false;
    launcher.querySelector("summary").focus();
  });
  document.body.append(launcher);

  if (!websiteToken) return;

  window.chatwootSettings = {
    hideMessageBubble: false,
    position: "right",
    locale: "en",
    type: "expanded_bubble",
    launcherTitle: "Chat with our team"
  };

  const sdk = document.createElement("script");
  window.addEventListener("chatwoot:ready", () => {
    launcher.remove();
    styles.remove();
  }, { once: true });
  sdk.async = true;
  sdk.src = `${baseUrl}/packs/js/sdk.js`;
  sdk.addEventListener("load", () => {
    window.chatwootSDK?.run({ websiteToken, baseUrl });
  }, { once: true });
  document.head.append(sdk);
})();
