const MobileMenu = class {
  constructor() {
    this.menuToggle = document.querySelector(".mobile-menu-toggle");
    this.navLinks = document.querySelector(".nav-links");
    this.init();
  }

  init() {
    if (this.menuToggle && this.navLinks) {
      this.menuToggle.addEventListener("click", () => this.toggleMenu());

      document.addEventListener("click", (e) => {
        if (
          !this.menuToggle.contains(e.target) &&
          !this.navLinks.contains(e.target)
        ) {
          this.closeMenu();
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
          this.closeMenu();
        }
      });
    }
  }

  toggleMenu() {
    this.navLinks.classList.toggle("mobile-open");
    this.menuToggle.classList.toggle("active");
  }

  closeMenu() {
    this.navLinks.classList.remove("mobile-open");
    this.menuToggle.classList.remove("active");
  }
};
const CustomSlider = class {
  constructor(sliderElement) {
    this.slider = sliderElement;
    this.track = this.slider.querySelector(".slider-track");
    this.slides = this.track.querySelectorAll(".slide");
    this.dots = this.slider.querySelector(".slider-dots");
    this.prevBtn = this.slider.querySelector(".prev-btn");
    this.nextBtn = this.slider.querySelector(".next-btn");
    this.thumbnails = this.slider.querySelectorAll(".thumbnail");

    this.currentIndex = 0;
    this.slideCount = this.slides.length;

    this.initZoom();
    this.init();
  }

  initZoom() {
    const zoomBox = document.getElementById("zoom-box");

    this.slides.forEach((slide) => {
      const mainImage = slide.querySelector(".main-image");
      if (!mainImage) return;

      const handleMouseMove = (e) => {
        const rect = mainImage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        const zoomLevel = 2.5;

        zoomBox.style.backgroundImage = `url("${mainImage.src}")`;

        const zoomWidth = mainImage.offsetWidth * zoomLevel;
        const zoomHeight = mainImage.offsetHeight * zoomLevel;
        zoomBox.style.backgroundSize = `${zoomWidth}px ${zoomHeight}px`;

        const backgroundPosX = -x * (zoomWidth - zoomBox.offsetWidth);
        const backgroundPosY = -y * (zoomHeight - zoomBox.offsetHeight);

        zoomBox.style.backgroundPosition = `${backgroundPosX}px ${backgroundPosY}px`;
      };

      mainImage.addEventListener("mousemove", handleMouseMove);
      mainImage.addEventListener("mouseenter", () => {
        zoomBox.style.display = "block";
      });
      mainImage.addEventListener("mouseleave", () => {
        zoomBox.style.display = "none";
      });
    });
  }

  init() {
    this.slides.forEach((_, index) => {
      const dot = document.createElement("div");
      dot.classList.add("dot");
      if (index === 0) dot.classList.add("active");
      dot.addEventListener("click", () => this.goToSlide(index));
      this.dots.appendChild(dot);
    });

    this.prevBtn.addEventListener("click", () => this.prevSlide());
    this.nextBtn.addEventListener("click", () => this.nextSlide());

    this.thumbnails.forEach((thumb, index) => {
      thumb.addEventListener("click", () => this.goToSlide(index));
    });

    this.setupTouchEvents();
  }

  goToSlide(index) {
    this.currentIndex = index;
    this.updateSlider();
  }

  prevSlide() {
    this.currentIndex =
      (this.currentIndex - 1 + this.slideCount) % this.slideCount;
    this.updateSlider();
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.slideCount;
    this.updateSlider();
  }

  updateSlider() {
    this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;

    this.dots.querySelectorAll(".dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === this.currentIndex);
    });

    this.thumbnails.forEach((thumb, index) => {
      thumb.classList.toggle("active", index === this.currentIndex);
    });
  }

  setupTouchEvents() {
    let startX = 0;
    let moveX = 0;
    let currentX = 0;
    const threshold = 50;

    this.track.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      currentX = -this.currentIndex * this.slider.offsetWidth;
      this.track.style.transition = "none";
    });

    this.track.addEventListener("touchmove", (e) => {
      moveX = e.touches[0].clientX;
      const diff = moveX - startX;
      this.track.style.transform = `translateX(${currentX + diff}px)`;
    });

    this.track.addEventListener("touchend", () => {
      const diff = moveX - startX;
      this.track.style.transition = "transform 0.5s ease-in-out";

      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          this.prevSlide();
        } else {
          this.nextSlide();
        }
      } else {
        this.updateSlider();
      }
    });
  }
};

let lastScroll = 0;
const header = document.querySelector(".header");
const scrollThreshold = 100;
let scrollTimer = null;

window.addEventListener("scroll", () => {
  const currentScroll = window.pageYOffset;

  if (currentScroll > scrollThreshold) {
    header.classList.add("sticky");

    if (currentScroll > lastScroll && currentScroll > 150) {
      header.classList.add("hidden");
    } else {
      header.classList.remove("hidden");
    }
  } else {
    header.classList.remove("sticky");
    header.classList.remove("hidden");
  }

  lastScroll = currentScroll;

  if (scrollTimer !== null) {
    clearTimeout(scrollTimer);
  }

  scrollTimer = setTimeout(() => {
    header.classList.remove("hidden");
  }, 1000);
});

const QuoteModal = class {
  constructor() {
    this.modal = document.getElementById("quote-modal");
    this.form = document.getElementById("quote-form");
    this.closeBtn = document.getElementById("modal-close-btn");
    this.cancelBtn = document.getElementById("modal-cancel-btn");
    this.submitBtn = document.getElementById("submit-quote-btn");

    this.focusableElements = [];
    this.firstFocusableElement = null;
    this.lastFocusableElement = null;
    this.previousActiveElement = null;

    this.init();
  }

  init() {
    if (!this.modal) return;

    this.addQuoteButtonListeners();

    this.addModalEventListeners();

    this.addFormValidation();
  }

  addQuoteButtonListeners() {
    const quoteButtons = [
      document.querySelector(".hero-quote-btn"),
      document.querySelector(".built-quote-btn"),
      document.querySelector(".transform-quote-btn"),
    ].filter((btn) => btn !== null);

    quoteButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        this.openModal();
      });
    });
  }

  addModalEventListeners() {
    this.closeBtn?.addEventListener("click", () => this.closeModal());

    this.cancelBtn?.addEventListener("click", () => this.closeModal());

    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    document.addEventListener("keydown", (e) => this.handleKeyDown(e));
  }

  addFormValidation() {
    if (!this.form) return;

    const inputs = this.form.querySelectorAll(
      "input[required], select[required], textarea[required]"
    );
    inputs.forEach((input) => {
      input.addEventListener("blur", () => this.validateField(input));
      input.addEventListener("input", () => this.clearError(input));
    });

    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  openModal() {
    this.previousActiveElement = document.activeElement;

    this.modal.classList.add("active");
    this.modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    this.setupFocusTrap();

    setTimeout(() => {
      const firstInput = this.form.querySelector("input, select, textarea");
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);
  }

  closeModal() {
    this.modal.classList.remove("active");
    this.modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    this.resetForm();

    if (this.previousActiveElement) {
      this.previousActiveElement.focus();
    }
  }

  setupFocusTrap() {
    this.focusableElements = this.modal.querySelectorAll(
      'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (this.focusableElements.length > 0) {
      this.firstFocusableElement = this.focusableElements[0];
      this.lastFocusableElement =
        this.focusableElements[this.focusableElements.length - 1];
    }
  }

  handleKeyDown(e) {
    if (!this.modal.classList.contains("active")) return;

    if (e.key === "Escape") {
      this.closeModal();
      return;
    }

    if (e.key === "Tab") {
      if (e.shiftKey) {
        if (document.activeElement === this.firstFocusableElement) {
          e.preventDefault();
          this.lastFocusableElement.focus();
        }
      } else {
        if (document.activeElement === this.lastFocusableElement) {
          e.preventDefault();
          this.firstFocusableElement.focus();
        }
      }
    }
  }

  validateField(field) {
    const errorElement = document.getElementById(`${field.id}-error`);
    if (!errorElement) return;

    let isValid = true;
    let errorMessage = "";

    if (field.hasAttribute("required") && !field.value.trim()) {
      isValid = false;
      errorMessage = `${this.getFieldLabel(field)} is required.`;
    } else if (field.type === "email" && field.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value.trim())) {
        isValid = false;
        errorMessage = "Please enter a valid email address.";
      }
    } else if (field.type === "tel" && field.value.trim()) {
      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneRegex.test(field.value.trim())) {
        isValid = false;
        errorMessage = "Please enter a valid 10-digit phone number.";
      }
    }

    if (isValid) {
      errorElement.textContent = "";
      errorElement.classList.remove("show");
      field.setAttribute("aria-invalid", "false");
    } else {
      errorElement.textContent = errorMessage;
      errorElement.classList.add("show");
      field.setAttribute("aria-invalid", "true");
    }

    return isValid;
  }

  clearError(field) {
    const errorElement = document.getElementById(`${field.id}-error`);
    if (errorElement && field.value.trim()) {
      errorElement.textContent = "";
      errorElement.classList.remove("show");
      field.setAttribute("aria-invalid", "false");
    }
  }

  getFieldLabel(field) {
    const label = this.form.querySelector(`label[for="${field.id}"]`);
    return label ? label.textContent.replace("*", "").trim() : "This field";
  }

  async handleSubmit(e) {
    e.preventDefault();

    const requiredFields = this.form.querySelectorAll(
      "input[required], select[required], textarea[required]"
    );
    let isFormValid = true;

    requiredFields.forEach((field) => {
      if (!this.validateField(field)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      const firstInvalid = this.form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    this.setLoadingState(true);

    try {
      await this.submitQuoteRequest();

      this.showSuccessMessage();

      setTimeout(() => {
        this.closeModal();
      }, 2000);
    } catch (error) {
      console.error("Error submitting quote request:", error);
      this.showErrorMessage();
    } finally {
      this.setLoadingState(false);
    }
  }

  async submitQuoteRequest() {
    return new Promise((resolve) => {
      setTimeout(resolve, 1500);
    });
  }

  setLoadingState(loading) {
    if (loading) {
      this.submitBtn.classList.add("loading");
      this.submitBtn.disabled = true;
      this.submitBtn.setAttribute("aria-busy", "true");
    } else {
      this.submitBtn.classList.remove("loading");
      this.submitBtn.disabled = false;
      this.submitBtn.setAttribute("aria-busy", "false");
    }
  }

  showSuccessMessage() {
    const modalDescription = this.modal.querySelector(".modal-description");
    const originalText = modalDescription.textContent;

    modalDescription.textContent =
      " Thank you! Your quote request has been submitted successfully. Our team will contact you within 24 hours.";
    modalDescription.style.color = "#28a745";

    const announcement = document.createElement("div");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = "Quote request submitted successfully";
    document.body.appendChild(announcement);

    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  showErrorMessage() {
    const modalDescription = this.modal.querySelector(".modal-description");
    modalDescription.textContent =
      " There was an error submitting your request. Please try again or contact us directly.";
    modalDescription.style.color = "#dc3545";
  }

  resetForm() {
    if (!this.form) return;

    this.form.reset();

    const errorElements = this.form.querySelectorAll(".error-message");
    errorElements.forEach((error) => {
      error.textContent = "";
      error.classList.remove("show");
    });

    const inputs = this.form.querySelectorAll("input, select, textarea");
    inputs.forEach((input) => {
      input.setAttribute("aria-invalid", "false");
    });

    const modalDescription = this.modal.querySelector(".modal-description");
    modalDescription.textContent =
      "Fill out the form below and our experts will get back to you with a personalized quote within 24 hours.";
    modalDescription.style.color = "#666";
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const mobileMenu = new MobileMenu();

  const sliderElement = document.querySelector(".custom-slider");
  if (sliderElement) {
    const slider = new CustomSlider(sliderElement);
    window.customSlider = slider;
  }

  const quoteModal = new QuoteModal();
  window.quoteModal = quoteModal;
});
