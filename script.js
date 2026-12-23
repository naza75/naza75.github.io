(function () {
  "use strict";

  // Header elevation on scroll
  const header = document.querySelector(".site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Mobile menu toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      mobileMenu.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780) closeMenu();
    });
  }

  // Programme category filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const progCards = document.querySelectorAll(".prog-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      progCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // Microsoft Excel level switcher (Beginner / Intermediate / Advanced)
  const tierTabs = document.querySelectorAll(".tier-tab");
  const tierPanels = document.querySelectorAll(".tier-panel");

  tierTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = `tier-${tab.dataset.tier}`;
      tierTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      tierPanels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    });
  });

  // Prefill programme dropdown when clicking "Inquire about..." links
  const programmeSelect = document.getElementById("inq-programme");
  document.querySelectorAll("[data-prefill]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!programmeSelect) return;
      const value = link.dataset.prefill;
      if (Array.from(programmeSelect.options).some((opt) => opt.value === value)) {
        programmeSelect.value = value;
      }
    });
  });

  // Copy email to clipboard
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied";
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
        btn.textContent = "Copied";
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  // Inquiry composer -> WhatsApp or Email
  const inquiryForm = document.getElementById("inquiry-form");
  const sendEmailBtn = document.getElementById("send-email-btn");
  const feedback = document.getElementById("form-feedback");

  const buildInquiry = () => {
    const name = document.getElementById("inq-name")?.value.trim() || "";
    const org = document.getElementById("inq-org")?.value.trim() || "";
    const programme = document.getElementById("inq-programme")?.value || "";
    const message = document.getElementById("inq-message")?.value.trim() || "";

    if (!name) {
      if (feedback) {
        feedback.textContent = "Please enter your name before continuing.";
        feedback.classList.add("is-error");
      }
      document.getElementById("inq-name")?.focus();
      return null;
    }

    if (feedback) {
      feedback.classList.remove("is-error");
      feedback.textContent = "";
    }

    const lines = [
      "Hello Nazarin / First Point Training,",
      "",
      `Name: ${name}`,
    ];
    if (org) lines.push(`Organisation: ${org}`);
    lines.push(`Programme of Interest: ${programme}`);
    if (message) {
      lines.push("", `Details: ${message}`);
    }
    return {
      subject: `Training Inquiry: ${programme}${org ? ` (${org})` : ""}`,
      body: lines.join("\n"),
    };
  };

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const inquiry = buildInquiry();
      if (!inquiry) return;
      const encodedText = encodeURIComponent(inquiry.body).replace(/'/g, "%27");
      const url = `https://api.whatsapp.com/send?phone=60192854346&text=${encodedText}`;
      window.open(url, "_blank", "noopener,noreferrer");
      if (feedback) {
        feedback.textContent = "Opening WhatsApp with your pre-filled inquiry...";
      }
    });
  }

  if (sendEmailBtn) {
    sendEmailBtn.addEventListener("click", () => {
      const inquiry = buildInquiry();
      if (!inquiry) return;
      const url = `mailto:nazabiz123@gmail.com?subject=${encodeURIComponent(inquiry.subject)}&body=${encodeURIComponent(inquiry.body)}`;
      window.location.href = url;
      if (feedback) {
        feedback.textContent = "Opening your email app with your pre-filled inquiry...";
      }
    });
  }

  // Gentle scroll reveal (respects reduced motion)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  if (!prefersReducedMotion && "IntersectionObserver" in window && reveals.length) {
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  }
})();
