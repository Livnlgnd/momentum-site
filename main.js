// ── Site configuration ──────────────────────────────────────────────────────
// Replace these two values before publishing (or point `purchaseUrl` at your
// Sell My Code listing). Everything else is deployment-ready.
const SITE_CONFIG = {
  purchaseUrl: "https://sellmycode.co/",
  contactEmail: "hello@momentum.example",
};

// ── Purchase / contact links ────────────────────────────────────────────────
document.querySelectorAll("[data-purchase-link]").forEach((link) => {
  link.href = SITE_CONFIG.purchaseUrl;
  link.target = "_blank";
  link.rel = "noopener";
});

document.querySelectorAll("[data-contact-link]").forEach((link) => {
  const original = link.getAttribute("href") || "";
  const query = original.includes("?") ? original.slice(original.indexOf("?")) : "";
  link.href = `mailto:${SITE_CONFIG.contactEmail}${query}`;
});

// ── Year ────────────────────────────────────────────────────────────────────
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// ── Mobile menu ─────────────────────────────────────────────────────────────
const navToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.getElementById("mobile-menu");

function closeMenu() {
  if (!navToggle || !mobileMenu) return;
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
  mobileMenu.hidden = true;
}

if (navToggle && mobileMenu) {
  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    navToggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    mobileMenu.hidden = open;
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

// ── Reveal on scroll ────────────────────────────────────────────────────────
if ("IntersectionObserver" in window) {
  document.body.classList.add("reveal-enabled");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  document.querySelectorAll("[data-reveal]").forEach((element) => {
    revealObserver.observe(element);
  });

  // Above-the-fold content should animate in immediately, not wait for scroll.
  requestAnimationFrame(() => {
    document.querySelectorAll(".hero [data-reveal]").forEach((element) => {
      element.classList.add("is-visible");
    });
  });
}

// ── Gallery lightbox ────────────────────────────────────────────────────────
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");
let lastFocused = null;

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

function openLightbox(trigger) {
  if (!lightbox || !lightboxImage) return;
  const src = trigger.getAttribute("data-src");
  const alt = trigger.querySelector("img")?.getAttribute("alt") || "Screenshot preview";
  if (!src) return;
  lastFocused = trigger;
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxClose?.focus();
}

document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
  trigger.addEventListener("click", () => openLightbox(trigger));
});

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
});

// ── Nav shadow on scroll ────────────────────────────────────────────────────
const nav = document.getElementById("site-nav");
const onScroll = () => {
  if (!nav) return;
  nav.classList.toggle("scrolled", window.scrollY > 12);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
