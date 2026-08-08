document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // =========================================================
  // CONSTANTS
  // =========================================================

  const STORAGE_KEYS = {
    theme: "pk_theme",
    reviews: "pk_customer_reviews",
  };

  const SHOP_WHATSAPP = "919956373987";

  // =========================================================
  // HELPER FUNCTIONS
  // =========================================================

  const $ = (selector, parent = document) => parent.querySelector(selector);

  const $$ = (selector, parent = document) => [
    ...parent.querySelectorAll(selector),
  ];

  // =========================================================
  // 1. DARK / LIGHT THEME
  // =========================================================

  const themeToggleBtn = $("#theme-toggle");
  const htmlElement = document.documentElement;
  const themeIcon = $("i", themeToggleBtn);

  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  };

  const applyTheme = (theme) => {
    htmlElement.setAttribute("data-theme", theme);

    localStorage.setItem(STORAGE_KEYS.theme, theme);

    if (themeIcon) {
      themeIcon.className =
        theme === "light" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        `Switch to ${theme === "light" ? "dark" : "light"} mode`,
      );
    }
  };

  applyTheme(getPreferredTheme());

  themeToggleBtn?.addEventListener("click", () => {
    const currentTheme = htmlElement.getAttribute("data-theme") || "dark";

    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  // =========================================================
  // 2. MOBILE NAVIGATION
  // =========================================================

  const hamburger = $("#hamburger");
  const navMenu = $("#nav-menu");
  const navLinks = $$(".nav-link");

  const closeMenu = () => {
    hamburger?.classList.remove("active");
    navMenu?.classList.remove("active");

    hamburger?.setAttribute("aria-expanded", "false");
  };

  const toggleMenu = () => {
    if (!hamburger || !navMenu) return;

    const isOpen = navMenu.classList.toggle("active");

    hamburger.classList.toggle("active", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  };

  hamburger?.setAttribute("aria-expanded", "false");

  hamburger?.addEventListener("click", toggleMenu);

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Close mobile menu when clicking outside
  document.addEventListener("click", (event) => {
    if (
      navMenu?.classList.contains("active") &&
      !navMenu.contains(event.target) &&
      !hamburger?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Close menu with Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  // =========================================================
  // 3. ACTIVE NAVIGATION USING INTERSECTION OBSERVER
  // =========================================================

  const sections = $$("section[id]");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const currentId = entry.target.id;

          navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${currentId}`;

            link.classList.toggle("active", isActive);
          });
        });
      },
      {
        root: null,
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  // =========================================================
  // 4. SERVICE COST CALCULATOR
  // =========================================================

  const calcForm = $("#calc-form");
  const calcResultBox = $("#calc-result");
  const priceAmountSpan = $("#price-amount");

  const engineMultipliers = {
    "100-110": 1.0,
    "125-160": 1.25,
    "180-220": 1.5,
    "350+": 2.0,
  };

  const brandMultipliers = {
    hero: 1.0,
    honda: 1.05,
    tvs: 1.05,
    bajaj: 1.1,
    royal_enfield: 1.4,
  };

  const baseServicePrices = {
    full_general: 700,
    oil_change: 400,
    foam_wash: 150,
    brake_chain: 500,
  };

  let calcAnimationFrame = null;

  const animatePrice = (targetPrice) => {
    if (!priceAmountSpan) return;

    if (calcAnimationFrame) {
      cancelAnimationFrame(calcAnimationFrame);
    }

    const startTime = performance.now();
    const duration = 500;

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeOut = 1 - Math.pow(1 - progress, 3);

      const currentValue = Math.floor(targetPrice * easeOut);

      priceAmountSpan.textContent = currentValue.toLocaleString("en-IN");

      if (progress < 1) {
        calcAnimationFrame = requestAnimationFrame(update);
      }
    };

    calcAnimationFrame = requestAnimationFrame(update);
  };

  calcForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const selectedBrand = $("#calc-brand")?.value;
    const selectedEngine = $("#calc-engine")?.value;
    const selectedService = $("#calc-service")?.value;

    const basePrice = baseServicePrices[selectedService] ?? 400;

    const engineMultiplier = engineMultipliers[selectedEngine] ?? 1;

    const brandMultiplier = brandMultipliers[selectedBrand] ?? 1;

    const calculatedCost =
      Math.round((basePrice * engineMultiplier * brandMultiplier) / 10) * 10;

    calcResultBox?.classList.remove("hidden");

    animatePrice(calculatedCost);
  });

  // =========================================================
  // 5. BEFORE / AFTER SLIDER
  // =========================================================

  const rangeInput = $("#range-input");
  const imgBeforeWrapper = $("#img-before-wrapper");
  const sliderHandle = $("#slider-handle");

  const updateBeforeAfterSlider = (value) => {
    if (!imgBeforeWrapper || !sliderHandle) return;

    const sliderPosition = Math.max(0, Math.min(100, Number(value)));

    imgBeforeWrapper.style.width = `${sliderPosition}%`;

    sliderHandle.style.left = `${sliderPosition}%`;
  };

  if (rangeInput && imgBeforeWrapper && sliderHandle) {
    updateBeforeAfterSlider(rangeInput.value);

    rangeInput.addEventListener("input", (event) => {
      updateBeforeAfterSlider(event.target.value);
    });
  }

  // =========================================================
  // 6. WHATSAPP BOOKING
  // =========================================================

  const bookingForm = $("#whatsapp-booking-form");
  const dateInput = $("#user-date");

  // Prevent selecting previous dates
  if (dateInput) {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    dateInput.min = `${year}-${month}-${day}`;
  }

  bookingForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("#user-name")?.value.trim();
    const phone = $("#user-phone")?.value.trim();
    const bike = $("#user-bike")?.value.trim();
    const service = $("#user-service")?.value;
    const date = $("#user-date")?.value;
    const time = $("#user-time")?.value;
    const message = $("#user-message")?.value.trim();

    if (!name || !phone || !bike || !service) {
      alert("Please fill all required fields.");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    let whatsappMessage = `*NEW SERVICE BOOKING REQUEST - PK BIKE SERVICES*\n\n`;

    whatsappMessage += `👤 *Customer Name:* ${name}\n`;

    whatsappMessage += `📞 *Phone:* ${phoneDigits}\n`;

    whatsappMessage += `🏍️ *Bike Model:* ${bike}\n`;

    whatsappMessage += `🛠️ *Service Required:* ${service}\n`;

    if (date) {
      whatsappMessage += `📅 *Preferred Date:* ${date}\n`;
    }

    if (time) {
      whatsappMessage += `⏰ *Time Slot:* ${time}\n`;
    }

    if (message) {
      whatsappMessage += `📝 *Notes/Issues:* ${message}\n`;
    }

    whatsappMessage += `\n_Sent via PK Bike Services Web Portal_`;

    const whatsappURL =
      `https://wa.me/${SHOP_WHATSAPP}?text=` +
      encodeURIComponent(whatsappMessage);

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  });

  // =========================================================
  // 7. CUSTOMER REVIEWS + LOCAL STORAGE
  // =========================================================

  const reviewForm = $("#customer-review-form");
  const reviewsContainer = $("#dynamic-reviews-grid");

  const getStoredReviews = () => {
    try {
      const reviews = JSON.parse(localStorage.getItem(STORAGE_KEYS.reviews));

      return Array.isArray(reviews) ? reviews : [];
    } catch (error) {
      console.error("Unable to read reviews:", error);

      return [];
    }
  };

  const saveReviews = (reviews) => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));

      return true;
    } catch (error) {
      console.error("Unable to save reviews:", error);

      alert("Storage is full. Please remove some browser data and try again.");

      return false;
    }
  };

  const createElement = (tag, className, text = "") => {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text) {
      element.textContent = text;
    }

    return element;
  };

  const createStars = (rating) => {
    const stars = createElement("div", "stars");

    stars.setAttribute("aria-label", `${rating} out of 5 stars`);

    stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);

    return stars;
  };

  const createReviewCard = (review) => {
    const card = createElement("div", "card review-card");

    const stars = createStars(review.rating);

    const reviewText = createElement("p", "", `"${review.text}"`);

    const reviewer = createElement("div", "reviewer");

    const avatar = createElement("div", "avatar", review.initials);

    const reviewerInfo = createElement("div");

    const name = createElement("h5", "", review.name);

    const verified = createElement("span", "", "Verified Customer");

    reviewerInfo.append(name, verified);

    reviewer.append(avatar, reviewerInfo);

    card.append(stars, reviewText);

    // Customer photo
    if (review.image) {
      const imageWrapper = createElement("div");

      imageWrapper.style.margin = "10px 0";

      const image = createElement("img");

      image.src = review.image;
      image.alt = `Bike photo uploaded by ${review.name}`;

      image.loading = "lazy";

      image.style.width = "100%";
      image.style.maxHeight = "180px";
      image.style.objectFit = "cover";
      image.style.borderRadius = "8px";

      imageWrapper.appendChild(image);

      card.appendChild(imageWrapper);
    }

    card.appendChild(reviewer);

    return card;
  };

  const renderReviews = () => {
    if (!reviewsContainer) return;

    const reviews = getStoredReviews();

    reviewsContainer.replaceChildren();

    reviews.forEach((review) => {
      reviewsContainer.appendChild(createReviewCard(review));
    });
  };

  reviewForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("#review-name")?.value.trim();

    const rating = Number($("#review-rating")?.value);

    const text = $("#review-text")?.value.trim();

    const photoInput = $("#review-photo");

    if (!name || !text) {
      alert("Please enter your name and review.");

      return;
    }

    if (name.length < 2 || name.length > 50) {
      alert("Name must be between 2 and 50 characters.");

      return;
    }

    if (text.length < 5 || text.length > 500) {
      alert("Review must be between 5 and 500 characters.");

      return;
    }

    const createAndSaveReview = (image = null) => {
      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()
        .slice(0, 2);

      const newReview = {
        id: Date.now(),
        name,
        rating,
        text,
        initials,
        image,
        createdAt: new Date().toISOString(),
      };

      const reviews = getStoredReviews();

      reviews.unshift(newReview);

      // Keep maximum 20 reviews
      const limitedReviews = reviews.slice(0, 20);

      const saved = saveReviews(limitedReviews);

      if (!saved) return;

      renderReviews();

      reviewForm.reset();

      alert("Thank you! Your review has been added successfully.");
    };

    // Photo handling
    if (photoInput && photoInput.files && photoInput.files[0]) {
      const file = photoInput.files[0];

      // 2MB limit
      if (file.size > 2 * 1024 * 1024) {
        alert("Please upload an image smaller than 2MB.");

        return;
      }

      if (!file.type.startsWith("image/")) {
        alert("Please select a valid image file.");

        return;
      }

      const reader = new FileReader();

      reader.onload = (event) => {
        createAndSaveReview(event.target.result);
      };

      reader.onerror = () => {
        alert("Unable to read the selected image.");
      };

      reader.readAsDataURL(file);
    } else {
      createAndSaveReview();
    }
  });

  // Load saved reviews on page load
  renderReviews();

  // =========================================================
  // 8. DYNAMIC COPYRIGHT YEAR
  // =========================================================

  const yearSpan = $("#year");

  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // =========================================================
  // 9. IMAGE ERROR HANDLING
  // =========================================================

  $$("img").forEach((image) => {
    image.addEventListener(
      "error",
      () => {
        image.classList.add("image-load-error");
      },
      { once: true },
    );
  });

  // =========================================================
  // 10. PREVENT FORM SUBMISSION ON ENTER
  //     FOR NON-SUBMIT CONTROLS
  // =========================================================

  $$(".form-group input").forEach((input) => {
    input.addEventListener("invalid", () => {
      input.classList.add("input-error");
    });

    input.addEventListener("input", () => {
      input.classList.remove("input-error");
    });
  });
});
