"use strict";

const showcase = document.querySelector("[data-showcase]");
if (showcase) {
  const slides = [...showcase.querySelectorAll("[data-slide]")];
  const dots = [...showcase.querySelectorAll("[data-to]")];
  const slideStatus = showcase.querySelector("[data-slide-status]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const displayTime = 6000;
  const transitionTime = 1050;
  let currentSlide = 0;
  let timer;
  let transitionTimer;
  showcase.style.setProperty("--showcase-transition", `${transitionTime}ms`);
  showcase.style.setProperty("--showcase-dwell", `${displayTime}ms`);

  function scheduleSlide() {
    clearTimeout(timer);
    const readingSlide = showcase.querySelector(".showcase-copy :focus-visible");
    if (!document.hidden && !reducedMotion.matches && !readingSlide) {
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
      if (reducedMotion.matches) {
        settleSlides();
      } else {
        outgoing.classList.add("is-leaving");
        incoming.classList.add("is-entering");
        transitionTimer = setTimeout(settleSlides, transitionTime);
      }
      dots[currentSlide].setAttribute("aria-current", "true");
      if (announce) slideStatus.textContent = `Slide ${currentSlide + 1} of ${slides.length}: ${dots[currentSlide].getAttribute("aria-label")}`;
    }
    scheduleSlide();
  }

  showcase.querySelector(".showcase-controls").hidden = false;
  showcase.addEventListener("focusin", scheduleSlide);
  showcase.addEventListener("focusout", () => setTimeout(scheduleSlide, 0));
  document.addEventListener("visibilitychange", scheduleSlide);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      settleSlides();
    }
    scheduleSlide();
  });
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
  if (!reducedMotion.matches) {
    slides[0].classList.add("is-entering");
    transitionTimer = setTimeout(settleSlides, transitionTime);
  }
  scheduleSlide();
}
