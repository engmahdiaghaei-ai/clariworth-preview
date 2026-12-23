"use strict";

(() => {
  const websiteToken = "DqCC44mt5U6YvuEci8uxe9zT";
  const baseUrl = "https://app.chatwoot.com";
  const scriptUrl = document.currentScript.src;

  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  styles.href = new URL("team-chat.css?v=3", scriptUrl).href;
  const launcher = document.createElement("details");
  launcher.className = "team-chat";
  launcher.hidden = true;
  launcher.innerHTML = `
    <summary>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8 8.4 8.4 0 0 1-3.7-.8L4 20l1.3-4.3a8.4 8.4 0 0 1-.8-3.7 8 8 0 0 1 8-8 8 8 0 0 1 7.5 7.5Z"/><path d="M9 11h6m-6 3h4"/></svg>
      ${websiteToken ? "Chat with our team" : "Message our team"}
    </summary>
    <div class="team-chat-panel">
      <p class="team-chat-kicker">CLARIWORTH</p>
      <p class="team-chat-heading"><strong>Speak to our team</strong></p>
      ${websiteToken ? `<p>Send a message here. A member of our team will reply when available.</p>
      <button class="team-chat-start" type="button">Start a conversation <span aria-hidden="true">↗</span></button>
      <p class="team-chat-status" role="status"></p>` : ""}
      <p class="team-chat-options">${websiteToken ? "Other ways to reach us" : "Choose how to reach us"}</p>
      <div class="team-chat-lines">
        <a href="https://wa.me/447523740001" target="_blank" rel="noopener">WhatsApp · 07523 740 001</a>
        <a href="https://wa.me/447523740002" target="_blank" rel="noopener">WhatsApp · 07523 740 002</a>
      </div>
      <a class="team-chat-email" href="${new URL("contact.html#enquiry", scriptUrl).href}">Send an email enquiry</a>
      <p class="team-chat-note">Please keep financial details and documents out of your first message.</p>
    </div>`;
  const reveal = () => { launcher.hidden = false; };
  styles.addEventListener("load", reveal, { once: true });
  styles.addEventListener("error", reveal, { once: true });
  document.head.append(styles);
  launcher.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !launcher.open) return;
    launcher.open = false;
    launcher.querySelector("summary").focus();
  });
  document.body.append(launcher);

  if (!websiteToken) return;

  window.chatwootSettings = {
    hideMessageBubble: true,
    position: "right",
    locale: "en",
    type: "standard"
  };

  const start = launcher.querySelector(".team-chat-start");
  const status = launcher.querySelector(".team-chat-status");
  let requested = false;
  let ready = false;
  let timer;

  function openConversation() {
    window.$chatwoot.toggle("open");
    status.textContent = "";
    launcher.open = false;
  }

  function showUnavailable() {
    window.clearTimeout(timer);
    status.textContent = "Chat could not connect. Please use WhatsApp or send an email enquiry.";
  }

  window.addEventListener("chatwoot:ready", () => {
    if (typeof window.$chatwoot?.toggle !== "function") {
      showUnavailable();
      return;
    }
    window.clearTimeout(timer);
    ready = true;
    start.disabled = false;
    status.textContent = "";
    if (launcher.open && requested) openConversation();
  }, { once: true });

  start.addEventListener("click", () => {
    if (ready) {
      openConversation();
      return;
    }
    if (requested) return;
    requested = true;
    start.disabled = true;
    launcher.querySelector("summary").focus();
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
