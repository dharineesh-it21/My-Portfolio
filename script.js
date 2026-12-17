(function () {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const resumeBtn = document.getElementById('download-resume-btn');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 3600);
  }

  /* --------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
     -------------------------------------------------------------------------- */
  function syncThemeButton() {
    if (!themeToggle) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  syncThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const nextDark = root.getAttribute('data-theme') !== 'dark';
      if (nextDark) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('portfolio-theme', nextDark ? 'dark' : 'light');
      } catch (e) {}
      syncThemeButton();
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function setMenuOpen(isOpen) {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (!primaryNav.classList.contains('open')) return;
      if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Header Elevation & Active Navigation Highlight
     -------------------------------------------------------------------------- */
  function updateHeaderShadow() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  updateHeaderShadow();

  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
      const isMatch = link.getAttribute('href') === '#' + sectionId;
      link.classList.toggle('active', isMatch);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* --------------------------------------------------------------------------
     Subtle Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* --------------------------------------------------------------------------
     Resume Download Feedback
     -------------------------------------------------------------------------- */
  if (resumeBtn) {
    resumeBtn.addEventListener('click', function (event) {
      const href = resumeBtn.getAttribute('href');
      if (!href || href === '#resume-placeholder') {
        event.preventDefault();
        showToast('Resume placeholder: attach your PDF file path to enable direct download.');
        return;
      }
      showToast('Downloading Dharineesh_Y_Resume.pdf...');
    });
  }

  /* --------------------------------------------------------------------------
     Contact Form Validation & Submission Feedback
     -------------------------------------------------------------------------- */
  if (contactForm) {
    const fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        validate: function (val) {
          return val.trim().length >= 2 ? '' : 'Please enter your name.';
        }
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        validate: function (val) {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          return emailPattern.test(val.trim()) ? '' : 'Please enter a valid email address.';
        }
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        validate: function (val) {
          return val.trim().length >= 10 ? '' : 'Please enter a message (at least 10 characters).';
        }
      }
    };

    function validateField(key) {
      const field = fields[key];
      if (!field || !field.input || !field.error) return true;
      const msg = field.validate(field.input.value);
      field.error.textContent = msg;
      field.input.classList.toggle('invalid', Boolean(msg));
      return !msg;
    }

    Object.keys(fields).forEach(function (key) {
      const field = fields[key];
      if (field && field.input) {
        field.input.addEventListener('input', function () {
          if (field.input.classList.contains('invalid')) {
            validateField(key);
          }
          if (formStatus) {
            formStatus.textContent = '';
            formStatus.className = 'form-status';
          }
        });
      }
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const validName = validateField('name');
      const validEmail = validateField('email');
      const validMessage = validateField('message');

      if (!validName || !validEmail || !validMessage) {
        if (formStatus) {
          formStatus.textContent = 'Please fix the highlighted fields above.';
          formStatus.className = 'form-status error';
        }
        return;
      }

      const senderName = fields.name.input.value.trim();
      contactForm.reset();

      if (formStatus) {
        formStatus.textContent =
          'Thank you, ' + senderName + '! Your message has been recorded. You can also reach me directly at dharineesh303@gmail.com.';
        formStatus.className = 'form-status success';
      }
      showToast('Message ready — thanks for reaching out!');
    });
  }
})();
