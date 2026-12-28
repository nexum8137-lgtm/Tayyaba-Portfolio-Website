(function () {
  'use strict';

  function initYear() {
    var yearEls = document.querySelectorAll('[data-current-year]');
    var year = String(new Date().getFullYear());
    for (var i = 0; i < yearEls.length; i++) {
      yearEls[i].textContent = year;
    }
  }

  function initNavigation() {
    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('primary-nav');

    if (!toggle || !nav || !header) {
      return;
    }

    var desktopQuery = window.matchMedia('(min-width: 60rem)');

    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    function setOpen(open, returnFocus) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (desktopQuery.matches) {
        nav.hidden = false;
      } else {
        nav.hidden = !open;
      }
      if (!open && returnFocus) {
        toggle.focus();
      }
    }

    toggle.hidden = false;
    setOpen(desktopQuery.matches, false);

    toggle.addEventListener('click', function () {
      setOpen(!isOpen(), false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen() && !desktopQuery.matches) {
        setOpen(false, true);
      }
    });

    document.addEventListener('click', function (event) {
      if (isOpen() && !desktopQuery.matches && !header.contains(event.target)) {
        setOpen(false, false);
      }
    });

    var navLinks = nav.querySelectorAll('a');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        if (!desktopQuery.matches) {
          setOpen(false, false);
        }
      });
    }

    function handleViewportChange(event) {
      setOpen(event.matches, false);
    }

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleViewportChange);
    }
  }

  function initScrollReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length || !('IntersectionObserver' in window)) {
      return;
    }

    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      return;
    }

    items.forEach(function (el) {
      var group = el.closest('[data-reveal-group]');
      var delay = 0;
      if (group) {
        var siblings = Array.prototype.slice.call(group.querySelectorAll('[data-reveal]'));
        var index = siblings.indexOf(el);
        if (index > 0) {
          delay = Math.min(index * 45, 225);
        }
      }
      if (delay > 0) {
        el.style.setProperty('--reveal-delay', delay + 'ms');
      }
    });

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -6% 0px'
    });

    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });

    document.documentElement.classList.add('reveal-ready');

    function handleMotionChange(event) {
      if (event.matches) {
        observer.disconnect();
        document.documentElement.classList.remove('reveal-ready');
        items.forEach(function (el) {
          el.classList.add('is-revealed');
          el.style.removeProperty('--reveal-delay');
        });
      }
    }

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotionChange);
    }
  }

  function init() {
    initYear();
    initNavigation();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
