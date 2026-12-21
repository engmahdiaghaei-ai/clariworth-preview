"use strict";

const showcase = document.querySelector("[data-showcase]");
if (showcase) {
  const slides = [...showcase.querySelectorAll("[data-slide]")];
  const dots = [...showcase.querySelectorAll("[data-to]")];
  const slideStatus = showcase.querySelector("[data-slide-status]");
  const displayTime = 6000;
  const transitionTime = 1050;
  let currentSlide = 0;
  let timer;
  let transitionTimer;
  const sectors = [
    ["Company & group audit", "clariworth-audit-banner.jpg", "statutory-audit-manchester.html", "Ready for the", "year-end audit?", "Map out the group reporting, deadlines and records your audit team will need."],
    ["Charities & not-for-profits", "industry-charity.jpg", "charity-audit-manchester.html", "Keep track of", "restricted funds.", "Bring together grant records, spending and the reports your trustees need."],
    ["Education & academy trusts", "industry-education-classroom.jpg", "education-audit-manchester.html", "Prepare for", "trust reporting.", "Organise grant records and the evidence behind your academy trust's reporting."],
    ["Property & construction", "industry-construction.jpg", "property-construction-audit-manchester.html", "Know where", "each job stands.", "Bring project costs, valuations and retentions together before year end."],
    ["Manufacturing & distribution", "industry-manufacturing.jpg", "manufacturing-audit-manchester.html", "See what your", "stock is costing.", "Connect inventory counts, production costs and dispatch records before year end."],
    ["Technology & software", "industry-technology-software-team.jpg", "technology-audit-manchester.html", "Get your software", "records in order.", "Prepare the records behind subscriptions, development costs and funding."],
    ["Hair & beauty", "industry-salon.jpg", "hair-and-beauty.html", "Know what your", "salon takes home.", "Track appointment takings, product sales and chair rental in one place."],
    ["Hospitality, leisure & tourism", "industry-hospitality-restaurant.jpg", "hospitality-accountants-manchester.html", "Keep on top of", "changing takings.", "Compare sales, rota costs and cash flow through busy and quiet periods."],
    ["Retail & e-commerce", "industry-ecommerce-fulfilment.jpg", "ecommerce-accountants-manchester.html", "Follow the money", "behind each order.", "Reconcile marketplace payouts, fees and returns and see what is tied up in stock."],
    ["Professional services", "industry-professional-consultancy.jpg", "professional-services-accountants-manchester.html", "See which work", "is paying off.", "Keep project fees, unbilled work and cash collection in view."]
  ];
  slides.forEach((slide, slideIndex) => {
    const choice = slideIndex + Math.floor(Math.random() * (sectors.length - slideIndex));
    [sectors[slideIndex], sectors[choice]] = [sectors[choice], sectors[slideIndex]];
    const [sector, image, href, heading, emphasis, description] = sectors[slideIndex];
    slide.querySelector(".showcase-photo").src = image;
    slide.querySelector(".intro").textContent = description;
    const link = slide.querySelector(".button");
    link.setAttribute("href", href);
    link.replaceChildren(document.createTextNode(`Explore ${sector.toLowerCase()} `), link.querySelector("span"));
    if (slideIndex > 0) {
      const eyebrow = slide.querySelector(".eyebrow");
      eyebrow.replaceChildren(eyebrow.querySelector("i"), document.createTextNode(` ${sector.toUpperCase()}`));
      const title = slide.querySelector("h2");
      const highlight = title.querySelector("em");
      highlight.textContent = emphasis;
      title.replaceChildren(document.createTextNode(heading), document.createElement("br"), highlight);
    }
    dots[slideIndex].setAttribute("aria-label", sector);
  });
  showcase.style.setProperty("--showcase-transition", `${transitionTime}ms`);
  showcase.style.setProperty("--showcase-dwell", `${displayTime}ms`);

  function scheduleSlide() {
    clearTimeout(timer);
    const readingSlide = showcase.querySelector(".showcase-copy :focus-visible");
    if (!document.hidden && !readingSlide) {
      timer = setTimeout(() => showSlide(currentSlide + 1), displayTime);
    }
  }

  function settleSlides() {
    clearTimeout(transitionTimer);
    slides.forEach((slide, slideIndex) => {
      slide.classList.remove("is-entering", "is-leaving");
      slide.hidden = slideIndex !== currentSlide;
      slide.inert = slide.hidden;
      slide.classList.toggle("is-active", !slide.hidden);
    });
  }

  function showSlide(index, announce = false) {
    const next = (index + slides.length) % slides.length;
    if (next !== currentSlide) {
      settleSlides();
      const outgoing = slides[currentSlide];
      dots[currentSlide].removeAttribute("aria-current");
      currentSlide = next;
      const incoming = slides[currentSlide];
      outgoing.inert = true;
      incoming.hidden = false;
      incoming.inert = false;
      incoming.classList.add("is-active");
      outgoing.classList.add("is-leaving");
      incoming.classList.add("is-entering");
      transitionTimer = setTimeout(settleSlides, transitionTime);
      dots[currentSlide].setAttribute("aria-current", "true");
      if (announce) slideStatus.textContent = `Slide ${currentSlide + 1} of ${slides.length}: ${dots[currentSlide].getAttribute("aria-label")}`;
    }
    scheduleSlide();
  }

  showcase.querySelector(".showcase-controls").hidden = false;
  showcase.addEventListener("focusin", scheduleSlide);
  showcase.addEventListener("focusout", () => setTimeout(scheduleSlide, 0));
  document.addEventListener("visibilitychange", scheduleSlide);
  for (const control of showcase.querySelectorAll("[data-step]")) {
    control.addEventListener("click", () => {
      showSlide(currentSlide + Number(control.dataset.step), true);
    });
  }
  for (const dot of dots) {
    dot.addEventListener("click", () => {
      showSlide(Number(dot.dataset.to), true);
    });
  }
  settleSlides();
  slides[0].classList.add("is-entering");
  transitionTimer = setTimeout(settleSlides, transitionTime);
  scheduleSlide();
}

const featuredSectors = document.querySelector("[data-featured-sectors]");
const sectorOptions = document.getElementById("sector-card-options");
if (featuredSectors && sectorOptions) {
  const defaults = [...featuredSectors.children];
  const alternatives = [...sectorOptions.content.children];
  featuredSectors.replaceChildren(...defaults.map((card) => {
    const options = [
      card,
      ...alternatives.filter((option) => option.dataset.sectorFamily === card.dataset.sectorFamily)
    ];
    return options[Math.floor(Math.random() * options.length)].cloneNode(true);
  }));
}
