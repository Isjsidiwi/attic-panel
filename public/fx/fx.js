/* Shared page effects for the static pages (landing + admin dashboard):
   - [data-magnetic]   buttons/links that lean toward the cursor
   - .spot             cards with a spotlight that follows the pointer
   - [data-reveal]     fade/slide in on first scroll into view
   - .site-header      sticky header that turns glassy after scrolling
   No dependencies; safe to include on any page. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ magnetic
  function initMagnetic() {
    var els = document.querySelectorAll('[data-magnetic]');
    if (!els.length) return;

    Array.prototype.forEach.call(els, function (el) {
      var strength = parseFloat(el.getAttribute('data-magnetic')) || 0.32;
      var tx = 0;
      var ty = 0;
      var cx = 0;
      var cy = 0;
      var raf = null;
      var pulling = false;

      function frame() {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        el.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
        if (Math.abs(tx - cx) < 0.05 && Math.abs(ty - cy) < 0.05 && !pulling) {
          el.style.transform = '';
          el.classList.remove('is-pulling');
          raf = null;
          return;
        }
        raf = requestAnimationFrame(frame);
      }

      function kick() {
        if (!raf) raf = requestAnimationFrame(frame);
      }

      function onMove(e) {
        if (reduce) return;
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        var reach = Math.max(r.width, r.height) / 2 + 90;
        if (Math.hypot(dx, dy) < reach) {
          tx = dx * strength;
          ty = dy * strength;
          pulling = true;
          el.classList.add('is-pulling');
        } else {
          tx = 0;
          ty = 0;
          pulling = false;
        }
        kick();
      }

      function release() {
        tx = 0;
        ty = 0;
        pulling = false;
        kick();
      }

      window.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', release);
      el.addEventListener('blur', release);
    });
  }

  // ------------------------------------------------------------ spotlight
  function initSpotlight() {
    var cards = document.querySelectorAll('.spot');
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
      });
      card.addEventListener('pointerleave', function () {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    });
  }

  // ------------------------------------------------------------ scroll reveal
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    if (reduce || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, function (el) {
        el.classList.add('is-in');
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    Array.prototype.forEach.call(els, function (el, i) {
      // stagger siblings a little unless the page set its own delay
      if (!el.style.getPropertyValue('--reveal-delay')) {
        el.style.setProperty('--reveal-delay', (i % 6) * 55 + 'ms');
      }
      io.observe(el);
    });
  }

  // ------------------------------------------------------------ sticky header
  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var bar = header.querySelector('.scroll-bar');
    if (!bar) {
      bar = document.createElement('span');
      bar.className = 'scroll-bar';
      header.appendChild(bar);
    }

    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      header.classList.toggle('scrolled', y > 8);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.setProperty('--scroll', p.toFixed(4));
    }

    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    window.addEventListener('resize', update);
    update();
  }

  function boot() {
    initMagnetic();
    initSpotlight();
    initReveal();
    initHeader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
