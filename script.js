
/* =========================================
   ESTATELY - PREMIUM REAL ESTATE WEBSITE
   Complete Frontend JavaScript
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // =======================================
  // ELEMENTS
  // =======================================

  const menuToggle = document.getElementById("menuToggle");
  const navbar = document.getElementById("navbar");
  const searchForm = document.getElementById("searchForm");
  const propertyGrid = document.getElementById("propertyGrid");
  const propertyCards = [...document.querySelectorAll(".property-card")];
  const propertyTabs = document.querySelectorAll(".property-tab");
  const sortProperties = document.getElementById("sortProperties");
  const noResults = document.getElementById("noResults");
  const resetFilters = document.getElementById("resetFilters");

  const propertyModal = document.getElementById("propertyModal");
  const modalClose = document.getElementById("modalClose");
  const modalEnquire = document.getElementById("modalEnquire");

  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  const toastIcon = document.getElementById("toastIcon");
  const toastClose = document.getElementById("toastClose");

  const contactForm = document.getElementById("contactForm");
  const backToTop = document.getElementById("backToTop");

  // =======================================
  // STORAGE HELPERS
  // =======================================

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn("Unable to read local storage:", error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn("Unable to save local storage:", error);
      return false;
    }
  }

  // =======================================
  // CURRENT YEAR
  // =======================================

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // =======================================
  // TOAST NOTIFICATION
  // =======================================

  let toastTimer;

  function showToast(message, type = "success") {
    if (!toast || !toastMessage || !toastIcon) return;

    clearTimeout(toastTimer);

    toastMessage.textContent = message;
    toast.classList.remove("error");

    if (type === "error") {
      toast.classList.add("error");
      toastIcon.className = "fa-solid fa-circle-exclamation";
    } else {
      toastIcon.className = "fa-solid fa-circle-check";
    }

    toast.classList.add("show");

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3500);
  }

  if (toastClose) {
    toastClose.addEventListener("click", () => {
      toast.classList.remove("show");
      clearTimeout(toastTimer);
    });
  }

  // =======================================
  // MOBILE NAVIGATION
  // =======================================

  function closeMenu() {
    if (!navbar || !menuToggle) return;

    navbar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");

    const icon = menuToggle.querySelector("i");

    if (icon) {
      icon.className = "fa-solid fa-bars";
    }
  }

  if (menuToggle && navbar) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );

      const icon = menuToggle.querySelector("i");

      if (icon) {
        icon.className = isOpen
          ? "fa-solid fa-xmark"
          : "fa-solid fa-bars";
      }
    });

    navbar.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
      if (
        navbar.classList.contains("open") &&
        !navbar.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 800) {
        closeMenu();
      }
    });
  }

  // =======================================
  // SMOOTH SCROLL
  // =======================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") {
        event.preventDefault();
        showToast("This social link is a demo placeholder.", "error");
        return;
      }

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        closeMenu();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    });
  });

  // =======================================
  // PROPERTY FILTER STATE
  // =======================================

  let activePurpose = "all";
  let activeLocation = "";
  let activeType = "all";
  let activeBudget = "all";

  function getCardData(card) {
    return {
      purpose: card.dataset.purpose,
      location: (card.dataset.location || "").toLowerCase(),
      type: card.dataset.type,
      price: Number(card.dataset.price || 0)
    };
  }

  // =======================================
  // PROPERTY SEARCH AND FILTER
  // =======================================

  function applyFilters() {
    let visibleCount = 0;

    propertyCards.forEach(card => {
      const data = getCardData(card);

      const matchesPurpose =
        activePurpose === "all" ||
        data.purpose === activePurpose;

      const matchesLocation =
        !activeLocation ||
        data.location.includes(activeLocation);

      const matchesType =
        activeType === "all" ||
        data.type === activeType;

      const matchesBudget =
        activeBudget === "all" ||
        data.price <= Number(activeBudget);

      const visible =
        matchesPurpose &&
        matchesLocation &&
        matchesType &&
        matchesBudget;

      card.classList.toggle("hidden", !visible);

      if (visible) {
        visibleCount++;
      }
    });

    if (noResults) {
      noResults.classList.toggle("show", visibleCount === 0);
    }

    if (propertyGrid) {
      propertyGrid.setAttribute("aria-live", "polite");
    }

    return visibleCount;
  }

  if (searchForm) {
    searchForm.addEventListener("submit", event => {
      event.preventDefault();

      activeLocation = (
        document.getElementById("searchLocation").value || ""
      ).trim().toLowerCase();

      activeType =
        document.getElementById("searchType").value || "all";

      activeBudget =
        document.getElementById("searchBudget").value || "all";

      applyFilters();

      document.querySelector("#properties").scrollIntoView({
        behavior: "smooth"
      });

      showToast("Property search updated.");
    });
  }

  // =======================================
  // BUY / RENT TABS
  // =======================================

  propertyTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      propertyTabs.forEach(item => {
        item.classList.remove("active");
      });

      tab.classList.add("active");

      activePurpose = tab.dataset.filter || "all";

      applyFilters();
    });
  });

  // =======================================
  // SORT PROPERTIES
  // =======================================

  if (sortProperties && propertyGrid) {
    sortProperties.addEventListener("change", () => {
      const cards = [...propertyGrid.querySelectorAll(".property-card")];

      const sortType = sortProperties.value;

      cards.sort((a, b) => {
        const priceA = Number(a.dataset.price || 0);
        const priceB = Number(b.dataset.price || 0);

        if (sortType === "low") {
          return priceA - priceB;
        }

        if (sortType === "high") {
          return priceB - priceA;
        }

        return Number(a.dataset.id) - Number(b.dataset.id);
      });

      cards.forEach(card => propertyGrid.appendChild(card));

      showToast("Property order updated.");
    });
  }

  // =======================================
  // RESET FILTERS
  // =======================================

  function clearFilters() {
    activePurpose = "all";
    activeLocation = "";
    activeType = "all";
    activeBudget = "all";

    if (searchForm) {
      searchForm.reset();
    }

    propertyTabs.forEach(tab => {
      tab.classList.toggle("active", tab.dataset.filter === "all");
    });

    if (sortProperties) {
      sortProperties.value = "featured";
    }

    if (propertyGrid) {
      const cards = [...propertyGrid.querySelectorAll(".property-card")];

      cards.sort((a, b) => {
        return Number(a.dataset.id) - Number(b.dataset.id);
      });

      cards.forEach(card => propertyGrid.appendChild(card));
    }

    applyFilters();
    showToast("All property filters have been reset.");
  }

  if (resetFilters) {
    resetFilters.addEventListener("click", clearFilters);
  }

  const viewAllProperties = document.getElementById("viewAllProperties");

  if (viewAllProperties) {
    viewAllProperties.addEventListener("click", () => {
      clearFilters();
    });
  }

  // =======================================
  // WISHLIST
  // =======================================

  const WISHLIST_KEY = "estately_wishlist";

  let wishlist = readStorage(WISHLIST_KEY, []);

  if (!Array.isArray(wishlist)) {
    wishlist = [];
  }

  function updateWishlistButtons() {
    document.querySelectorAll(".wishlist-button").forEach(button => {
      const card = button.closest(".property-card");

      if (!card) return;

      const id = card.dataset.id;
      const isSaved = wishlist.includes(id);

      button.classList.toggle("saved", isSaved);

      const icon = button.querySelector("i");

      if (icon) {
        icon.className = isSaved
          ? "fa-solid fa-heart"
          : "fa-regular fa-heart";
      }

      button.setAttribute(
        "aria-label",
        isSaved ? "Remove from wishlist" : "Add to wishlist"
      );
    });
  }

  document.querySelectorAll(".wishlist-button").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".property-card");

      if (!card) return;

      const id = card.dataset.id;

      if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
        showToast("Removed from your wishlist.");
      } else {
        wishlist.push(id);
        showToast("Property added to your wishlist.");
      }

      writeStorage(WISHLIST_KEY, wishlist);
      updateWishlistButtons();
    });
  });

  updateWishlistButtons();

  // =======================================
  // PROPERTY DETAILS MODAL
  // =======================================

  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const modalLocation = document.getElementById("modalLocation");
  const modalPrice = document.getElementById("modalPrice");
  const modalDescription = document.getElementById("modalDescription");
  const modalBeds = document.getElementById("modalBeds");
  const modalBaths = document.getElementById("modalBaths");
  const modalArea = document.getElementById("modalArea");
  const modalPurpose = document.getElementById("modalPurpose");

  let selectedProperty = null;
  let lastFocusedElement = null;

  function openPropertyModal(card) {
    if (!card || !propertyModal) return;

    selectedProperty = card;
    lastFocusedElement = document.activeElement;

    const data = card.dataset;

    if (modalImage) {
      modalImage.src = data.image;
      modalImage.alt = data.name || "Property";
    }

    if (modalTitle) {
      modalTitle.textContent = data.name || "Property";
    }

    if (modalLocation) {
      modalLocation.innerHTML = "";
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-location-dot";
      modalLocation.append(icon, document.createTextNode(" " + data.location));
    }

    if (modalPrice) {
      modalPrice.textContent = data.priceLabel;
    }

    if (modalDescription) {
      modalDescription.textContent = data.description;
    }

    if (modalBeds) {
      modalBeds.textContent = data.beds;
    }

    if (modalBaths) {
      modalBaths.textContent = data.baths;
    }

    if (modalArea) {
      modalArea.textContent = Number(data.area).toLocaleString("en-IN");
    }

    if (modalPurpose) {
      modalPurpose.textContent =
        data.purpose === "rent" ? "FOR RENT" : "FOR SALE";
    }

    propertyModal.classList.add("open");
    propertyModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    if (modalClose) {
      modalClose.focus();
    }
  }

  function closePropertyModal() {
    if (!propertyModal) return;

    propertyModal.classList.remove("open");
    propertyModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    selectedProperty = null;

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll(".property-details-button").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.property;

      const card = propertyCards.find(item => item.dataset.id === id);

      openPropertyModal(card);
    });
  });

  if (modalClose) {
    modalClose.addEventListener("click", closePropertyModal);
  }

  if (propertyModal) {
    propertyModal.querySelectorAll("[data-close-modal]").forEach(element => {
      element.addEventListener("click", closePropertyModal);
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && propertyModal?.classList.contains("open")) {
      closePropertyModal();
    }
  });

  // =======================================
  // MODAL ENQUIRY
  // =======================================

  if (modalEnquire) {
    modalEnquire.addEventListener("click", () => {
      if (!selectedProperty) return;

      const propertyName = selectedProperty.dataset.name;
      const message = document.getElementById("contactMessage");

      if (message) {
        message.value =
          "I am interested in " + propertyName +
          ". Please share more information.";
      }

      const purpose = selectedProperty.dataset.purpose;
      const interest = document.getElementById("contactInterest");

      if (interest) {
        interest.value = purpose === "rent" ? "Renting" : "Buying";
      }

      closePropertyModal();

      const contactSection = document.getElementById("contact");

      if (contactSection) {
        contactSection.scrollIntoView({
          behavior: "smooth"
        });
      }

      showToast("Property details added to your enquiry.");
    });
  }

  // =======================================
  // CONTACT FORM VALIDATION
  // =======================================

  const ENQUIRY_KEY = "estately_enquiries";

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = document.getElementById("contactName").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const interest = document.getElementById("contactInterest").value;
      const propertyType = document.getElementById("contactProperty").value;
      const message = document.getElementById("contactMessage").value.trim();

      if (name.length < 2) {
        showToast("Please enter a valid name.", "error");
        document.getElementById("contactName").focus();
        return;
      }

      const phoneDigits = phone.replace(/\D/g, "");

      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        showToast("Please enter a valid phone number.", "error");
        document.getElementById("contactPhone").focus();
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        showToast("Please enter a valid email address.", "error");
        document.getElementById("contactEmail").focus();
        return;
      }

      if (!interest) {
        showToast("Please select your enquiry type.", "error");
        document.getElementById("contactInterest").focus();
        return;
      }

      const enquiry = {
        id: "EST-" + Date.now(),
        name,
        phone,
        email,
        interest,
        propertyType,
        message,
        date: new Date().toISOString(),
        status: "Demo enquiry"
      };

      const enquiries = readStorage(ENQUIRY_KEY, []);

      if (!Array.isArray(enquiries)) {
        showToast("Unable to save enquiry. Please try again.", "error");
        return;
      }

      enquiries.push(enquiry);

      if (!writeStorage(ENQUIRY_KEY, enquiries)) {
        showToast("Could not save enquiry in this browser.", "error");
        return;
      }

      contactForm.reset();

      showToast(
        "Demo enquiry saved successfully. No agent has been contacted."
      );

      console.log("ESTATELY demo enquiry saved:", enquiry);
    });
  }

  // =======================================
  // BACK TO TOP
  // =======================================

  function handleScroll() {
    if (!backToTop) return;

    backToTop.classList.toggle("show", window.scrollY > 500);
  }

  window.addEventListener("scroll", handleScroll, {
    passive: true
  });

  handleScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // =======================================
  // SCROLL REVEAL ANIMATIONS
  // =======================================

  const revealElements = document.querySelectorAll(
    ".section-heading, .intro-item, .property-card, " +
    ".about-images, .about-content, .service-card, " +
    ".agent-card, .testimonial-card, .contact-content, " +
    ".contact-form-container"
  );

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach(element => {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("revealed");
    });
  }

  // =======================================
  // IMAGE ERROR HANDLING
  // =======================================

  document.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => {
      console.warn("ESTATELY image not found:", img.src);
      img.classList.add("image-error");
    });
  });

  // =======================================
  // ACTIVE NAVIGATION
  // =======================================

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link => {
              const active =
                link.getAttribute("href") === "#" + entry.target.id;

              link.classList.toggle("active", active);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  // =======================================
  // INITIALIZE
  // =======================================

  applyFilters();

  console.log(
    "%c ESTATELY ",
    "background:#1F302B;color:#C6A77B;font-size:18px;padding:8px 15px;font-weight:bold;"
  );

  console.log("Premium Real Estate Demo Loaded Successfully.");
  console.log("ECHOX | https://echox.co.in");

});
