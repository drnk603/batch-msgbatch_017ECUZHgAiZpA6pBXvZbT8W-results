(function() {
  'use strict';

  const app = window.__app = window.__app || {};
  
  if (app.scriptLoaded) return;
  app.scriptLoaded = true;

  const debounce = function(func, wait) {
    let timeout;
    return function() {
      const context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  };

  const throttle = function(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments, context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  app.initBurgerMenu = function() {
    if (app.burgerInit) return;
    app.burgerInit = true;

    const toggle = document.querySelector('.navbar-toggler, .c-nav__toggle');
    const navCollapse = document.querySelector('.navbar-collapse, #mainNav');
    const body = document.body;

    if (!toggle || !navCollapse) return;

    const closeMenu = function() {
      navCollapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    };

    const openMenu = function() {
      navCollapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    };

    const toggleMenu = function() {
      if (navCollapse.classList.contains('show')) {
        closeMenu();
      } else {
        openMenu();
      }
    };

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navCollapse.classList.contains('show')) {
        closeMenu();
      }
    });

    document.addEventListener('click', function(e) {
      if (navCollapse.classList.contains('show') && 
          !navCollapse.contains(e.target) && 
          !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    const navLinks = document.querySelectorAll('.nav-link');
    for (let i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        if (navCollapse.classList.contains('show')) {
          closeMenu();
        }
      });
    }

    const handleResize = debounce(function() {
      if (window.innerWidth >= 1024 && navCollapse.classList.contains('show')) {
        closeMenu();
      }
    }, 150);

    window.addEventListener('resize', handleResize, { passive: true });
  };

  app.initAnchors = function() {
    if (app.anchorsInit) return;
    app.anchorsInit = true;

    const isHomepage = location.pathname === '/' || 
                       location.pathname === '/index.html' || 
                       location.pathname === '';
    const anchors = document.querySelectorAll('a[href^="#"]');

    for (let i = 0; i < anchors.length; i++) {
      (function(anchor) {
        const href = anchor.getAttribute('href');
        if (href === '#' || href === '#!') return;

        anchor.addEventListener('click', function(e) {
          const targetHref = this.getAttribute('href');
          let hash;

          if (targetHref.indexOf('/#') === 0) {
            hash = targetHref.substring(2);
          } else if (targetHref.indexOf('#') === 0) {
            hash = targetHref.substring(1);
          } else {
            return;
          }

          if (!hash) return;

          const target = document.getElementById(hash);
          if (target) {
            e.preventDefault();
            const header = document.querySelector('.l-header, header');
            const offset = header ? header.offsetHeight : 80;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

            window.scrollTo({
              top: targetPosition,
              behavior: 'smooth'
            });
          }
        });
      })(anchors[i]);
    }
  };

  app.initScrollSpy = function() {
    if (app.scrollSpyInit) return;
    app.scrollSpyInit = true;

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    const observerCallback = throttle(function() {
      let currentSection = '';

      sections.forEach(function(section) {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const header = document.querySelector('.l-header, header');
        const offset = header ? header.offsetHeight + 50 : 130;

        if (window.pageYOffset >= sectionTop - offset && 
            window.pageYOffset < sectionTop + sectionHeight - offset) {
          currentSection = section.getAttribute('id');
        }
      });

      navLinks.forEach(function(link) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');

        const href = link.getAttribute('href');
        if (href === '#' + currentSection) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      });
    }, 100);

    window.addEventListener('scroll', observerCallback, { passive: true });
    observerCallback();
  };

  app.initActiveMenu = function() {
    if (app.activeMenuInit) return;
    app.activeMenuInit = true;

    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = location.pathname;

    for (let i = 0; i < navLinks.length; i++) {
      const link = navLinks[i];
      const linkPath = link.getAttribute('href');

      if (linkPath) {
        if (linkPath === currentPath || 
            (linkPath !== '/' && currentPath.indexOf(linkPath) === 0)) {
          link.setAttribute('aria-current', 'page');
          link.classList.add('active');
          break;
        }
      }
    }
  };

  app.notify = function(message, type) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px;';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'alert alert-' + (type || 'info') + ' alert-dismissible fade show';
    toast.setAttribute('role', 'alert');
    toast.style.cssText = 'margin-bottom:10px;box-shadow:0 4px 12px rgba(0,0,0,0.15);';
    toast.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';

    const closeBtn = toast.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function() {
        toast.classList.remove('show');
        setTimeout(() => {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 150);
      });
    }

    container.appendChild(toast);

    setTimeout(function() {
      if (toast.parentNode) {
        toast.classList.remove('show');
        setTimeout(function() {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 150);
      }
    }, 5000);
  };

  app.validateField = function(field) {
    const type = field.type;
    const value = field.value.trim();
    const id = field.id;
    const name = field.name;

    if (field.hasAttribute('required') && !value) {
      return { valid: false, message: 'Šis lauks ir obligāts' };
    }

    if (type === 'email' || id === 'email' || name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value && !emailRegex.test(value)) {
        return { valid: false, message: 'Lūdzu, ievadiet derīgu e-pasta adresi' };
      }
    }

    if (type === 'tel' || id === 'phone' || name === 'phone') {
      const phoneRegex = /^[\+\d\s\(\)\-]{7,20}$/;
      if (value && !phoneRegex.test(value)) {
        return { valid: false, message: 'Lūdzu, ievadiet derīgu tālruņa numuru' };
      }
    }

    if (id === 'fullName' || id === 'firstName' || id === 'lastName' || name === 'fullName' || name === 'firstName' || name === 'lastName') {
      const nameRegex = /^[a-zA-ZĀ-žÀ-ÿ\s\-']{2,50}$/;
      if (value && !nameRegex.test(value)) {
        return { valid: false, message: 'Vārds drīkst saturēt tikai burtus (2-50 rakstzīmes)' };
      }
    }

    if (id === 'carYear' || name === 'carYear') {
      const year = parseInt(value, 10);
      if (value && (isNaN(year) || year < 1990 || year > 2025)) {
        return { valid: false, message: 'Gads jābūt starp 1990 un 2025' };
      }
    }

    if (id === 'message' || name === 'message') {
      if (value && value.length < 10) {
        return { valid: false, message: 'Ziņojumam jābūt vismaz 10 rakstzīmēm' };
      }
    }

    if (type === 'checkbox' && field.hasAttribute('required')) {
      if (!field.checked) {
        return { valid: false, message: 'Jums jāpiekrīt, lai turpinātu' };
      }
    }

    return { valid: true, message: '' };
  };

  app.showFieldError = function(field, message) {
    field.classList.add('is-invalid');
    
    let errorEl = field.parentNode.querySelector('.invalid-feedback');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'invalid-feedback';
      field.parentNode.appendChild(errorEl);
    }
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  };

  app.clearFieldError = function(field) {
    field.classList.remove('is-invalid');
    const errorEl = field.parentNode.querySelector('.invalid-feedback');
    if (errorEl) {
      errorEl.style.display = 'none';
    }
  };

  app.initForms = function() {
    if (app.formsInit) return;
    app.formsInit = true;

    const forms = document.querySelectorAll('.c-form, .needs-validation, form[id]');

    for (let i = 0; i < forms.length; i++) {
      (function(form) {
        const fields = form.querySelectorAll('input, select, textarea');
        
        fields.forEach(function(field) {
          field.addEventListener('blur', function() {
            const result = app.validateField(this);
            if (!result.valid) {
              app.showFieldError(this, result.message);
            } else {
              app.clearFieldError(this);
            }
          });

          field.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
              app.clearFieldError(this);
            }
          });
        });

        form.addEventListener('submit', function(event) {
          event.preventDefault();
          event.stopPropagation();

          let isValid = true;
          const fields = form.querySelectorAll('input, select, textarea');

          fields.forEach(function(field) {
            const result = app.validateField(field);
            if (!result.valid) {
              app.showFieldError(field, result.message);
              isValid = false;
            } else {
              app.clearFieldError(field);
            }
          });

          if (!isValid) {
            app.notify('Lūdzu, aizpildiet visus obligātos laukus pareizi.', 'danger');
            return;
          }

          const submitBtn = form.querySelector('button[type="submit"]');
          if (submitBtn) {
            submitBtn.disabled = true;
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Nosūta...';

            setTimeout(function() {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
              
              app.notify('Jūsu pieprasījums ir veiksmīgi nosūtīts!', 'success');
              
              form.reset();
              form.classList.remove('was-validated');
              
              fields.forEach(function(field) {
                app.clearFieldError(field);
              });

              setTimeout(function() {
                window.location.href = 'thank_you.html';
              }, 1500);
            }, 1500);
          }
        });
      })(forms[i]);
    }
  };

  app.initScrollToTop = function() {
    if (app.scrollToTopInit) return;
    app.scrollToTopInit = true;

    let scrollBtn = document.getElementById('scroll-to-top');
    
    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.id = 'scroll-to-top';
      scrollBtn.className = 'btn btn-primary';
      scrollBtn.innerHTML = '↑';
      scrollBtn.setAttribute('aria-label', 'Scroll to top');
      scrollBtn.style.cssText = 'position:fixed;bottom:30px;right:30px;z-index:999;width:50px;height:50px;border-radius:50%;display:none;opacity:0;transition:opacity 0.3s;';
      document.body.appendChild(scrollBtn);
    }

    const toggleVisibility = throttle(function() {
      if (window.pageYOffset > 300) {
        scrollBtn.style.display = 'flex';
        setTimeout(() => scrollBtn.style.opacity = '1', 10);
      } else {
        scrollBtn.style.opacity = '0';
        setTimeout(() => scrollBtn.style.display = 'none', 300);
      }
    }, 100);

    window.addEventListener('scroll', toggleVisibility, { passive: true });

    scrollBtn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  };

  app.initCountUp = function() {
    if (app.countUpInit) return;
    app.countUpInit = true;

    const counters = document.querySelectorAll('[data-count]');
    
    counters.forEach(function(counter) {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const updateCounter = function() {
        current += step;
        if (current < target) {
          counter.textContent = Math.floor(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      };

      const observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            updateCounter();
            observer.unobserve(counter);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(counter);
    });
  };

  app.initModalOverlay = function() {
    if (app.modalInit) return;
    app.modalInit = true;

    const modalTriggers = document.querySelectorAll('[data-modal]');

    modalTriggers.forEach(function(trigger) {
      trigger.addEventListener('click', function(e) {
        e.preventDefault();
        const modalId = this.getAttribute('data-modal');
        const modal = document.getElementById(modalId);

        if (modal) {
          modal.classList.add('show');
          document.body.classList.add('u-no-scroll');

          const overlay = document.createElement('div');
          overlay.className = 'modal-overlay';
          overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:1999;';
          document.body.appendChild(overlay);

          const closeModal = function() {
            modal.classList.remove('show');
            document.body.classList.remove('u-no-scroll');
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          };

          overlay.addEventListener('click', closeModal);

          const closeBtn = modal.querySelector('[data-close]');
          if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
          }

          document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeModal();
          });
        }
      });
    });
  };

  app.initImages = function() {
    if (app.imagesInit) return;
    app.imagesInit = true;

    const images = document.querySelectorAll('img');

    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      
      if (!img.hasAttribute('loading') && 
          !img.classList.contains('c-logo__img') && 
          !img.hasAttribute('data-critical')) {
        img.setAttribute('loading', 'lazy');
      }

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      (function(image) {
        image.addEventListener('error', function() {
          const svgPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not available%3C/text%3E%3C/svg%3E';
          this.src = svgPlaceholder;
        }, { once: true });
      })(img);
    }
  };

  app.init = function() {
    if (app.initialized) return;
    app.initialized = true;

    app.initBurgerMenu();
    app.initAnchors();
    app.initScrollSpy();
    app.initActiveMenu();
    app.initForms();
    app.initScrollToTop();
    app.initCountUp();
    app.initModalOverlay();
    app.initImages();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }
})();
