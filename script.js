/* =========================================================
   ABHISHEK M. — PORTFOLIO JAVASCRIPT
   Original interactive behavior + tap-to-reveal photo + FormSubmit
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Render Lucide vector icons
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  // Enable scroll reveal animations
  document.documentElement.classList.add("js-ready");

  // 2. Interactive Pull-Cord Switch (pull/drag down or click for Light / Dark Mode)
  const themeToggle = document.getElementById("themeToggle");
  const cordString = document.getElementById("cordString");
  const cordLabel = document.getElementById("cordLabel");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(isLight));
      themeToggle.setAttribute(
        "aria-label",
        isLight
          ? "Pull cord to turn on dark mode"
          : "Pull cord to turn on light mode"
      );
    }
    if (cordLabel) {
      cordLabel.textContent = isLight ? "Pull for Dark" : "Pull for Light";
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isLight ? "#f5f7ff" : "#0B1120");
    }
  }

  function toggleThemeWithSave() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {}
  }

  let savedTheme = "dark";
  try {
    if (localStorage.getItem("portfolio-theme") === "light") {
      savedTheme = "light";
    }
  } catch {}
  applyTheme(savedTheme);

  if (themeToggle && cordString) {
    const getBaseHeight = () => (window.innerWidth <= 820 ? 70 : 92);
    let dragging = false;
    let startY = 0;
    let pullDistance = 0;
    let toggledByDrag = false;
    let suppressNextClick = false;
    const PULL_THRESHOLD = 32;
    const MAX_PULL = 86;

    function tugAndToggle() {
      const base = getBaseHeight();
      cordString.style.height = `${base + 42}px`;
      setTimeout(() => {
        toggleThemeWithSave();
        cordString.style.height = "";
      }, 150);
    }

    themeToggle.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      dragging = true;
      toggledByDrag = false;
      startY = event.clientY;
      pullDistance = 0;
      themeToggle.classList.add("is-dragging");
      if (themeToggle.setPointerCapture) {
        try {
          themeToggle.setPointerCapture(event.pointerId);
        } catch {}
      }
    });

    themeToggle.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const delta = Math.max(0, Math.min(MAX_PULL, event.clientY - startY));
      pullDistance = delta;
      cordString.style.height = `${getBaseHeight() + delta}px`;

      // Toggle instantly the moment the cord clicks past threshold
      if (delta >= PULL_THRESHOLD && !toggledByDrag) {
        toggledByDrag = true;
        toggleThemeWithSave();
        if (cordLabel) cordLabel.textContent = "Click!";
      }
    });

    function releaseCord() {
      if (!dragging) return;
      dragging = false;
      themeToggle.classList.remove("is-dragging");
      cordString.style.height = "";

      if (toggledByDrag) {
        suppressNextClick = true;
        // Restore label text after spring-back
        setTimeout(() => {
          const isLight = document.documentElement.getAttribute("data-theme") === "light";
          if (cordLabel) {
            cordLabel.textContent = isLight ? "Pull for Dark" : "Pull for Light";
          }
        }, 320);
      } else if (pullDistance > 8) {
        // Short pull that didn't hit threshold — snap back cleanly
        suppressNextClick = true;
      }
    }

    themeToggle.addEventListener("pointerup", releaseCord);
    themeToggle.addEventListener("pointercancel", releaseCord);

    // Simple click/tap or keyboard Enter/Space still tugs the cord & toggles!
    themeToggle.addEventListener("click", () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      tugAndToggle();
    });

    window.addEventListener("resize", () => {
      if (!dragging) cordString.style.height = "";
    });
  }

  // 3. Automatic copyright year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 3. Header scroll state + mobile navigation
  const header = document.getElementById("header");
  const scrollProgress = document.getElementById("scrollProgress");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  function updateHeaderState() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 20);
    }
    if (scrollProgress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress)).toFixed(2)}%`;
    }
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 4. Active navigation link highlight while scrolling
  const sections = document.querySelectorAll("main section[id]");
  if (sections.length > 0 && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const currentId = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 5. Scroll reveal animations
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // 6. Tap/click to reveal or hide profile photo
  const profileRevealBtn = document.getElementById("profileRevealBtn");
  if (profileRevealBtn) {
    profileRevealBtn.addEventListener("click", () => {
      const revealed = profileRevealBtn.classList.toggle("is-revealed");
      profileRevealBtn.setAttribute("aria-pressed", String(revealed));
      profileRevealBtn.setAttribute(
        "aria-label",
        revealed
          ? "Tap to hide Abhishek M.'s profile photo"
          : "Tap to reveal Abhishek M.'s profile photo"
      );
    });
  }

  // 7. Toast helper
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  // Copy email button
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const value = copyEmailBtn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast("Email address copied to clipboard!");
      } catch {
        showToast(`Email: ${value}`);
      }
    });
  }

  // Placeholder project links
  document.querySelectorAll(".is-placeholder").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.getAttribute("href") === "#") {
        event.preventDefault();
        showToast(link.dataset.placeholderMsg || "Update this placeholder link in index.html when ready.");
      }
    });
  });

  // 8. Certificate preview modal
  const certModal = document.getElementById("certModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalTitle = document.getElementById("certModalTitle");
  const modalClose = document.getElementById("modalClose");
  const modalBackdrop = document.getElementById("modalBackdrop");
  let lastFocusedElement = null;

  function openModal(src, title) {
    if (!certModal || !certModalImg || !certModalTitle) return;
    lastFocusedElement = document.activeElement;
    certModalImg.src = src;
    certModalImg.alt = title;
    certModalTitle.textContent = title;
    certModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!certModal) return;
    certModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll(".cert-image-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.dataset.certSrc, btn.dataset.certTitle);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && certModal && !certModal.hidden) {
      closeModal();
    }
  });

  // 9. Contact form validation + FormSubmit email delivery
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/abhishekmathapati21@gmail.com";

  if (contactForm && formStatus) {
    const fields = {
      name: {
        input: document.getElementById("name"),
        error: document.getElementById("nameError"),
        validate(value) {
          if (!value.trim()) return "Please enter your name.";
          if (value.trim().length < 2) return "Name should be at least 2 characters.";
          return "";
        },
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("emailError"),
        validate(value) {
          if (!value.trim()) return "Please enter your email address.";
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(value.trim())) return "Please enter a valid email address.";
          return "";
        },
      },
      subject: {
        input: document.getElementById("subject"),
        error: document.getElementById("subjectError"),
        validate(value) {
          if (!value.trim()) return "Please enter a subject.";
          if (value.trim().length < 3) return "Subject should be at least 3 characters.";
          return "";
        },
      },
      message: {
        input: document.getElementById("message"),
        error: document.getElementById("messageError"),
        validate(value) {
          if (!value.trim()) return "Please write a message.";
          if (value.trim().length < 10) return "Message should be at least 10 characters.";
          return "";
        },
      },
    };

    function setFieldError(field, message) {
      const group = field.input.closest(".form-group");
      field.error.textContent = message;
      if (group) group.classList.toggle("invalid", Boolean(message));
      field.input.setAttribute("aria-invalid", String(Boolean(message)));
    }

    function showStatus(type, messageText, mailtoHref = "") {
      formStatus.className = `form-status ${type}`;
      formStatus.replaceChildren();

      const summary = document.createElement("p");
      summary.textContent = messageText;
      formStatus.append(summary);

      if (mailtoHref) {
        const mailLink = document.createElement("a");
        mailLink.href = mailtoHref;
        mailLink.className = "status-mailto";
        mailLink.textContent = "Open in Email App →";
        formStatus.append(mailLink);
      }

      formStatus.hidden = false;
    }

    Object.values(fields).forEach((field) => {
      field.input.addEventListener("input", () => {
        if (field.error.textContent) {
          setFieldError(field, field.validate(field.input.value));
        }
      });
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      let isValid = true;
      let firstInvalidInput = null;

      Object.values(fields).forEach((field) => {
        const message = field.validate(field.input.value);
        setFieldError(field, message);
        if (message) {
          isValid = false;
          if (!firstInvalidInput) firstInvalidInput = field.input;
        }
      });

      if (!isValid) {
        showStatus("error", "Please fix the highlighted fields before submitting.");
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const senderName = fields.name.input.value.trim();
      const senderEmail = fields.email.input.value.trim();
      const subjectText = fields.subject.input.value.trim();
      const messageText = fields.message.input.value.trim();
      const honeyInput = contactForm.querySelector('input[name="_honey"]');
      const honeyValue = honeyInput ? honeyInput.value : "";

      const mailtoBody = `Hi Abhishek,\n\n${messageText}\n\nBest regards,\n${senderName}\n${senderEmail}`;
      const mailtoHref = `mailto:abhishekmathapati21@gmail.com?subject=${encodeURIComponent(
        subjectText
      )}&body=${encodeURIComponent(mailtoBody)}`;

      if (window.location.protocol === "file:") {
        showStatus(
          "error",
          "Automatic email delivery works once the site is hosted online (for example, GitHub Pages) or run via VS Code Live Server. Until then, click below to send via your email app.",
          mailtoHref
        );
        return;
      }

      const btnLabel = submitBtn ? submitBtn.querySelector("span") : null;
      const originalLabel = btnLabel ? btnLabel.textContent : "Send Message";
      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "Sending...";

      try {
        const response = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: senderName,
            email: senderEmail,
            subject: subjectText,
            message: messageText,
            _subject: `Portfolio Contact: ${subjectText}`,
            _template: "table",
            _replyto: senderEmail,
            _honey: honeyValue,
          }),
        });

        const data = await response.json().catch(() => ({}));
        const succeeded = response.ok && data.success !== false && data.success !== "false";

        if (!succeeded) {
          throw new Error(data.message || "Could not send message.");
        }

        const needsActivation =
          typeof data.message === "string" &&
          data.message.toLowerCase().includes("activation");

        if (needsActivation) {
          showStatus(
            "success",
            `Thanks, ${senderName}! Please check abhishekmathapati21@gmail.com (including Spam) to click FormSubmit's one-time "Activate Form" link so future messages arrive automatically.`
          );
        } else {
          showStatus(
            "success",
            `Thanks, ${senderName}! Your message has been sent directly to Abhishek's email.`
          );
        }

        contactForm.reset();
      } catch {
        showStatus(
          "error",
          "Sorry, the message could not be sent automatically right now. Please try again or send it directly via your email app below.",
          mailtoHref
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = originalLabel;
      }
    });
  }

  // 10. Interactive 3D tilt & blue spotlight glare (desktop mouse pointers only)
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !prefersReducedMotion) {
    function attachTilt(element, maxTilt, isHero = false) {
      if (!element) return;
      if (!isHero) element.classList.add("tilt-card");

      let rafId = null;

      element.addEventListener("pointermove", (event) => {
        if (rafId) cancelAnimationFrame(rafId);

        rafId = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const percentX = x / rect.width;
          const percentY = y / rect.height;

          const rotateY = (percentX - 0.5) * maxTilt * 2;
          const rotateX = (0.5 - percentY) * maxTilt * 2;

          if (!isHero) {
            element.classList.add("is-tilting");
            element.style.setProperty("--glare-x", `${(percentX * 100).toFixed(1)}%`);
            element.style.setProperty("--glare-y", `${(percentY * 100).toFixed(1)}%`);
            element.style.setProperty("--glare-opacity", "1");
            element.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
              2
            )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
          } else {
            element.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(
              2
            )}deg) rotateY(${rotateY.toFixed(2)}deg)`;
          }
        });
      });

      element.addEventListener("pointerleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        element.classList.remove("is-tilting");
        element.style.transform = "";
        if (!isHero) {
          element.style.setProperty("--glare-opacity", "0");
        }
      });
    }

    attachTilt(document.getElementById("profileTilt"), 10, true);

    // Apply 3D tilt + dynamic glare across the entire website
    document
      .querySelectorAll(
        ".skill-card, .project-card, .upcoming-card, .timeline-card, .cert-card, .info-card, .contact-item, .social-card"
      )
      .forEach((card) => attachTilt(card, 6, false));

    // Gentle tilt on the contact form card so typing stays comfortable
    document.querySelectorAll(".form-card").forEach((card) => attachTilt(card, 2.5, false));

    // Subtle mouse parallax depth on background glows & 3D cubes
    const bgEffects = document.getElementById("bgEffects");
    if (bgEffects) {
      const parallaxItems = bgEffects.querySelectorAll(".glow, .cube-3d");
      let bgRaf = null;
      document.addEventListener(
        "pointermove",
        (event) => {
          if (bgRaf) cancelAnimationFrame(bgRaf);
          bgRaf = requestAnimationFrame(() => {
            const offsetX = (event.clientX / window.innerWidth - 0.5) * 28;
            const offsetY = (event.clientY / window.innerHeight - 0.5) * 22;
            parallaxItems.forEach((item, index) => {
              const depth = (index % 3) + 1;
              item.style.marginLeft = `${(offsetX * depth * 0.35).toFixed(1)}px`;
              item.style.marginTop = `${(offsetY * depth * 0.35).toFixed(1)}px`;
            });
          });
        },
        { passive: true }
      );
    }
  }
});
