/* ========================================
   AND BEYOND Marketing - Main JavaScript
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initHamburger();
  initScrollAnimations();
  initCounters();
  initFAQ();
  initBackToTop();
  initContactForm();
  initWorksFilter();
});

/* --- Header scroll effect --- */
function initHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  function onScroll() {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* --- Hamburger menu --- */
function initHamburger() {
  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("nav");
  if (!hamburger || !nav) return;

  // Create overlay
  const overlay = document.createElement("div");
  overlay.className = "nav-overlay";
  document.body.appendChild(overlay);

  function toggle() {
    hamburger.classList.toggle("active");
    nav.classList.toggle("open");
    overlay.classList.toggle("active");
    document.body.style.overflow = nav.classList.contains("open")
      ? "hidden"
      : "";
  }

  function close() {
    hamburger.classList.remove("active");
    nav.classList.remove("open");
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  hamburger.addEventListener("click", toggle);
  overlay.addEventListener("click", close);

  // Close on nav link click
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", close);
  });
}

/* --- Scroll Animations (Intersection Observer) --- */
function initScrollAnimations() {
  const elements = document.querySelectorAll(".fade-in");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  elements.forEach((el, index) => {
    el.style.transitionDelay = `${(index % 6) * 0.1}s`;
    observer.observe(el);
  });
}

/* --- Counter Animation --- */
function initCounters() {
  const counters = document.querySelectorAll(
    ".counter, .stat-number[data-target]"
  );
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function animateCounter(element) {
  const target = parseInt(element.getAttribute("data-target"), 10);
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);

    element.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* --- FAQ Accordion --- */
function initFAQ() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector(".faq-item__question");
    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      // Close all others
      items.forEach((other) => {
        other.classList.remove("active");
        other
          .querySelector(".faq-item__question")
          .setAttribute("aria-expanded", "false");
      });

      // Toggle current
      if (!isActive) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* --- Back to Top --- */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 600) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* --- Contact Form Validation --- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let isValid = true;

    // Clear previous errors
    form.querySelectorAll(".error").forEach((el) => el.classList.remove("error"));
    form
      .querySelectorAll(".error-message")
      .forEach((el) => el.classList.remove("show"));

    // Validate required fields
    const requiredFields = form.querySelectorAll("[required]");
    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        showError(field, "この項目は必須です");
        isValid = false;
      }
    });

    // Email validation
    const email = form.querySelector('[name="email"]');
    if (email && email.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.value)) {
        showError(email, "有効なメールアドレスを入力してください");
        isValid = false;
      }
    }

    // Phone validation
    const phone = form.querySelector('[name="phone"]');
    if (phone && phone.value.trim()) {
      const phoneRegex = /^[\d\-+() ]{10,}$/;
      if (!phoneRegex.test(phone.value)) {
        showError(phone, "有効な電話番号を入力してください");
        isValid = false;
      }
    }

    // Privacy agreement
    const privacy = form.querySelector('[name="privacy"]');
    if (privacy && !privacy.checked) {
      const wrapper = privacy.closest(".form-checkbox");
      if (wrapper) {
        wrapper.style.color = "#e74c3c";
        isValid = false;
      }
    }

    if (isValid) {
      // Show success message
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = "送信しました！";
      btn.disabled = true;
      btn.style.background = "#27ae60";
      btn.style.borderColor = "#27ae60";

      setTimeout(() => {
        form.reset();
        btn.textContent = originalText;
        btn.disabled = false;
        btn.style.background = "";
        btn.style.borderColor = "";
      }, 3000);
    }
  });

  // Real-time validation on blur
  form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("blur", () => {
      if (field.hasAttribute("required") && !field.value.trim()) {
        showError(field, "この項目は必須です");
      } else {
        clearError(field);
      }
    });

    field.addEventListener("input", () => {
      clearError(field);
    });
  });
}

function showError(field, message) {
  field.classList.add("error");
  let errorEl = field.parentElement.querySelector(".error-message");
  if (!errorEl) {
    errorEl = document.createElement("p");
    errorEl.className = "error-message";
    field.parentElement.appendChild(errorEl);
  }
  errorEl.textContent = message;
  errorEl.classList.add("show");
}

function clearError(field) {
  field.classList.remove("error");
  const errorEl = field.parentElement.querySelector(".error-message");
  if (errorEl) errorEl.classList.remove("show");
}

/* --- Works Filter --- */
function initWorksFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card[data-category]");
  if (!filterBtns.length || !workCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      // Update active button
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Filter cards
      workCards.forEach((card) => {
        if (filter === "all" || card.getAttribute("data-category") === filter) {
          card.style.display = "";
          card.style.opacity = "0";
          card.style.transform = "translateY(20px)";
          requestAnimationFrame(() => {
            card.style.transition = "opacity 0.4s ease, transform 0.4s ease";
            card.style.opacity = "1";
            card.style.transform = "translateY(0)";
          });
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}
