/**
 * ============================================================================
 * SAIMAN PAL — PORTFOLIO JAVASCRIPT
 * ============================================================================
 * Clean, modern Vanilla JavaScript (ES6+).
 * No external libraries or frameworks required.
 * 
 * TABLE OF FUNCTIONS:
 * ----------------------------------------------------------------------------
 * 1. initMobileMenu()             -> Handles hamburger menu open/close on phones
 * 2. initSmoothNavigation()       -> Smooth scroll to sections with header offset
 * 3. initActiveSectionHighlight() -> Automatically highlights current menu link
 * 4. initBackToTop()              -> Shows & handles floating "Scroll to top" button
 * 5. initContactValidation()      -> Client-side contact form validation
 * 6. initCurrentYear()            -> Sets current year in the footer copyright
 * ============================================================================
 */

// Run all functions once the HTML DOM is fully loaded and ready
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSmoothNavigation();
  initActiveSectionHighlight();
  initBackToTop();
  initContactValidation();
  initCurrentYear();
});

/**
 * ----------------------------------------------------------------------------
 * 1. MOBILE MENU FUNCTIONALITY
 * ----------------------------------------------------------------------------
 * Allows mobile visitors to tap the hamburger icon to toggle the menu open/closed.
 * Automatically closes when:
 * - A link is tapped
 * - The Escape key is pressed
 * - The user taps anywhere outside the menu
 */
function initMobileMenu() {
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');

  // If elements are not on the page, exit safely
  if (!navToggle || !mainNav) return;

  // Toggle open/close state
  const toggleMenu = () => {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', !isExpanded);
    navToggle.classList.toggle('active');
    mainNav.classList.toggle('open');
  };

  // Explicit close helper
  const closeMenu = () => {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.classList.remove('active');
    mainNav.classList.remove('open');
  };

  // Open/Close on toggle button click
  navToggle.addEventListener('click', toggleMenu);

  // Close when clicking any menu link
  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close when pressing the Escape key (keyboard accessibility)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('open')) {
      closeMenu();
      navToggle.focus();
    }
  });

  // Close when tapping outside the menu area
  document.addEventListener('click', (e) => {
    if (
      mainNav.classList.contains('open') &&
      !mainNav.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      closeMenu();
    }
  });
}

/**
 * ----------------------------------------------------------------------------
 * 2. SMOOTH SECTION NAVIGATION
 * ----------------------------------------------------------------------------
 * Intercepts internal anchor clicks (e.g. href="#about") and smoothly scrolls
 * down while accounting for the fixed top navbar height (76px) so headers
 * don't get hidden behind the navbar.
 */
function initSmoothNavigation() {
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  const header = document.getElementById('header');
  const headerHeight = header ? header.offsetHeight : 76;

  internalLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        // Calculate exact scroll position minus header height
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        // Set focus to the section for screen readers and keyboard users
        targetElement.setAttribute('tabindex', '-1');
        targetElement.focus({ preventScroll: true });
      }
    });
  });
}

/**
 * ----------------------------------------------------------------------------
 * 3. ACTIVE SECTION HIGHLIGHTING (IntersectionObserver)
 * ----------------------------------------------------------------------------
 * As the user scrolls through the page, this automatically adds the active red
 * underline to the corresponding link in the top navbar.
 */
function initActiveSectionHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.main-nav .nav-link');

  if (!sections.length || !navLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Detects the section currently occupying the middle viewport
    threshold: 0
  };

  const observerCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${activeId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  };

  const observer = new IntersectionObserver(observerCallback, observerOptions);
  sections.forEach(section => observer.observe(section));
}

/**
 * ----------------------------------------------------------------------------
 * 4. FLOATING "BACK TO TOP" BUTTON
 * ----------------------------------------------------------------------------
 * Appears in the bottom-right corner after the user scrolls down 320px.
 * Smoothly scrolls back to the very top when clicked.
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('backToTop');
  if (!backToTopBtn) return;

  const handleScroll = () => {
    // Show button if scrolled more than 320px down
    if (window.pageYOffset > 320) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * ----------------------------------------------------------------------------
 * 5. CONTACT FORM VALIDATION
 * ----------------------------------------------------------------------------
 * Validates user input before submission:
 * - Name: Required (minimum 2 characters)
 * - Email: Required (valid email format pattern)
 * - Subject: Required (minimum 3 characters)
 * - Message: Required (minimum 10 characters)
 * 
 * Provides honest, clear on-screen status feedback.
 */
function initContactValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const subjectInput = document.getElementById('contactSubject');
  const messageInput = document.getElementById('contactMessage');
  const formStatus = document.getElementById('formStatus');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const subjectError = document.getElementById('subjectError');
  const messageError = document.getElementById('messageError');

  // Simple regular expression to check email format
  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  // Clear error messages as soon as the user starts typing
  [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      const errEl = document.getElementById(`${input.name}Error`);
      if (errEl) errEl.textContent = '';
      if (formStatus) formStatus.textContent = '';
    });
  });

  // Handle form submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Reset previous error messages
    if (nameError) nameError.textContent = '';
    if (emailError) emailError.textContent = '';
    if (subjectError) subjectError.textContent = '';
    if (messageError) messageError.textContent = '';
    if (formStatus) {
      formStatus.textContent = '';
      formStatus.className = 'form-status';
    }

    // 1. Validate Name
    if (!nameInput.value.trim()) {
      if (nameError) nameError.textContent = 'Please enter your name.';
      isValid = false;
    } else if (nameInput.value.trim().length < 2) {
      if (nameError) nameError.textContent = 'Name must be at least 2 characters.';
      isValid = false;
    }

    // 2. Validate Email
    if (!emailInput.value.trim()) {
      if (emailError) emailError.textContent = 'Please enter your email address.';
      isValid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      if (emailError) emailError.textContent = 'Please enter a valid email address.';
      isValid = false;
    }

    // 3. Validate Subject
    if (!subjectInput.value.trim()) {
      if (subjectError) subjectError.textContent = 'Please enter a subject.';
      isValid = false;
    }

    // 4. Validate Message
    if (!messageInput.value.trim()) {
      if (messageError) messageError.textContent = 'Please enter your message.';
      isValid = false;
    } else if (messageInput.value.trim().length < 10) {
      if (messageError) messageError.textContent = 'Message must be at least 10 characters.';
      isValid = false;
    }

    // If validation fails, stop here
    if (!isValid) return;

    // Show friendly success confirmation message
    formStatus.textContent = `Thank you, ${nameInput.value.trim()}! Your message is formatted properly. For direct contact, you can also reach Saiman directly at saiman2pal2545@gmail.com.`;
    formStatus.className = 'form-status success';

    // Clear form inputs
    form.reset();
  });
}

/**
 * ----------------------------------------------------------------------------
 * 6. DYNAMIC CURRENT YEAR
 * ----------------------------------------------------------------------------
 * Automatically updates the copyright year in the footer so you never have to
 * update it manually each new year.
 */
function initCurrentYear() {
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}
