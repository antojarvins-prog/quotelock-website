document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  const menuToggle = document.getElementById("mobile-menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const simButton = document.getElementById("sim-btn");
  const simMessages = ["sim-1", "sim-2", "sim-3"].map((id) => document.getElementById(id));
  if (simButton && simMessages.every(Boolean)) {
    simMessages.forEach((message) => message.classList.add("is-hidden"));
    simButton.addEventListener("click", () => {
      simButton.disabled = true;
      simButton.textContent = "Playing Example...";
      simMessages.forEach((message) => message.classList.add("is-hidden"));

      [900, 1900, 2900].forEach((delay, index) => {
        window.setTimeout(() => {
          simMessages[index].classList.remove("is-hidden");
          if (index === simMessages.length - 1) {
            simButton.disabled = false;
            simButton.textContent = "Replay 10-Sec Text";
          }
        }, delay);
      });
    });
  }

  const tabButtons = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll("[data-tab-panel]");
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.getAttribute("data-tab-target");
      const panel = document.querySelector(`[data-tab-panel="${target}"]`);
      if (!panel) return;

      tabButtons.forEach((tab) => tab.classList.remove("is-active"));
      tabPanels.forEach((tabPanel) => tabPanel.classList.remove("is-active"));
      button.classList.add("is-active");
      panel.classList.add("is-active");
    });
  });

  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    if (!button) return;

    button.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      faqItems.forEach((faqItem) => {
        faqItem.classList.remove("is-open");
        const faqButton = faqItem.querySelector(".faq-question");
        if (faqButton) faqButton.setAttribute("aria-expanded", "false");
      });
      if (open) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  const planSelect = document.getElementById("lead-plan");
  if (planSelect) {
    const planParam = new URLSearchParams(window.location.search).get("plan");
    if (planParam) {
      const matchingOption = Array.from(planSelect.options).find((option) =>
        option.value.toLowerCase().includes(planParam.toLowerCase())
      );
      if (matchingOption) planSelect.value = matchingOption.value;
    }
  }

  const bookingForm = document.getElementById("booking-form");
  if (!bookingForm) return;

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("booking-error");
    const submitButton = document.getElementById("booking-submit-btn");
    if (!error || !submitButton) return;

    error.hidden = true;
    if (!bookingForm.checkValidity()) {
      error.textContent = "Please complete the required fields with valid contact details.";
      error.hidden = false;
      bookingForm.reportValidity();
      return;
    }

    const webhookUrl = "";
    if (!webhookUrl) {
      error.textContent = "Online demo booking is not connected yet. Please contact TradeLoop directly.";
      error.hidden = false;
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending Your Request...";
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(bookingForm).entries()))
      });
      if (!response.ok) throw new Error(`Booking request failed with status ${response.status}`);

      const payload = Object.fromEntries(new FormData(bookingForm).entries());
      const name = document.getElementById("confirm-name");
      const business = document.getElementById("confirm-business");
      const formWrap = document.getElementById("booking-form-wrap");
      const successWrap = document.getElementById("booking-success-wrap");
      if (name) name.textContent = String(payload.name || "").trim().split(/\s+/)[0];
      if (business) business.textContent = String(payload.business || "").trim();
      if (formWrap) formWrap.hidden = true;
      if (successWrap) successWrap.hidden = false;
    } catch (requestError) {
      console.error("Could not submit the demo booking request.", requestError);
      error.textContent = "Could not send your request. Please try again or contact TradeLoop directly.";
      error.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Book a Free 10-Min Demo";
    }
  });
});
