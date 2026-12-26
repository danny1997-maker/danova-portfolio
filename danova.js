// MOBILE NAVIGATION

const menuToggle = document.querySelector(".menuToggle");
const navMenu = document.querySelector(".navMenu");
const menuIcon = menuToggle?.querySelector("i");

function setMenuState(isOpen) {
  if (!menuToggle || !navMenu || !menuIcon) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu",
  );

  menuToggle.classList.toggle("isActive", isOpen);
  navMenu.classList.toggle("isOpen", isOpen);

  menuIcon.classList.toggle("fa-bars", !isOpen);
  menuIcon.classList.toggle("fa-xmark", isOpen);
}

// Toggle menu
menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

  setMenuState(!isOpen);
});

// Close menu after clicking a navigation link
navMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenuState(false);
  });
});

// Close menu when clicking outside it
document.addEventListener("click", (event) => {
  if (!menuToggle || !navMenu) return;

  const clickedInsideMenu =
    navMenu.contains(event.target) || menuToggle.contains(event.target);

  if (!clickedInsideMenu) {
    setMenuState(false);
  }
});

// Close menu with Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuState(false);
    menuToggle?.focus();
  }
});

const currentYear = document.querySelector("#currentYear");

currentYear.textContent = new Date().getFullYear();

// ACTIVE NAVIGATION INDICATOR

const pageSections = document.querySelectorAll("main section[id]");

const navigationLinks = document.querySelectorAll(".navMenu a");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const currentSectionId = entry.target.id;

      navigationLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentSectionId}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  },
  {
    root: null,
    rootMargin: "-25% 0px -60% 0px",
    threshold: 0,
  },
);

pageSections.forEach((section) => {
  sectionObserver.observe(section);
});

// SCROLL REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
  ".sectionHeader, .serviceCard, .projectCard, .skillCard, .processCard, .aboutVisual, .aboutText, .contactInfo, .contactForm",
);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (prefersReducedMotion) {
  revealElements.forEach((element) => {
    element.classList.add("isVisible");
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("isVisible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.15,
    },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

// CONTACT FORM SUBMISSION

const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");
const contactSubmit = contactForm?.querySelector('button[type="submit"]');

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const formValues = Object.fromEntries(formData.entries());

  const originalButtonContent = contactSubmit.innerHTML;

  contactSubmit.disabled = true;
  contactSubmit.textContent = "Sending...";

  formStatus.textContent = "";
  formStatus.className = "formStatus";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formValues),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Message could not be sent.");
    }

    formStatus.textContent = result.message;
    formStatus.classList.add("formSuccess");

    contactForm.reset();
  } catch (error) {
    console.error("Contact form submission error:", error);

    formStatus.textContent =
      error.message || "Something went wrong. Please try again.";

    formStatus.classList.add("formError");
  } finally {
    contactSubmit.disabled = false;
    contactSubmit.innerHTML = originalButtonContent;
  }
});
