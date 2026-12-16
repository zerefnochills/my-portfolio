/**
 * ==========================================================
 * PAGE CURTAIN TRANSITION ENGINE
 * Manga "panel slash" between pages: three ink slabs sweep
 * across, a title stamps in, then the slabs slide away.
 * ==========================================================
 */
(function () {
  'use strict';

  const ROUTE_CONFIG = {
    'doodle.html': { title: 'DOODLE STUDIO', sub: 'grab a pen' },
    'index.html': { title: 'DEEPAK PANDEY', sub: 'back to the portfolio' },
    'stash-trial.html': { title: 'THE TRIAL', sub: 'four riddles · one secret' },
    'treasure-chest.html': { title: 'UNLOCKED', sub: 'you earned this' }
  };

  let curtainEl = null;
  let titleEl = null;
  let subEl = null;

  // Builds (or rebuilds) the slash markup inside the curtain element every page ships with
  function ensureCurtainDOM() {
    if (curtainEl && titleEl) return;
    curtainEl = document.getElementById('pageCurtainTransition');
    if (!curtainEl) {
      curtainEl = document.createElement('div');
      curtainEl.id = 'pageCurtainTransition';
      curtainEl.className = 'page-curtain-transition';
      curtainEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(curtainEl);
    }
    curtainEl.innerHTML = `
      <div class="pt-slab pt-slab-1"></div>
      <div class="pt-slab pt-slab-2"></div>
      <div class="pt-slab pt-slab-3"></div>
      <div class="pt-center">
        <div class="pt-title" id="pageCurtainTitle"></div>
        <div class="pt-sub" id="pageCurtainSub"></div>
      </div>`;
    titleEl = document.getElementById('pageCurtainTitle');
    subEl = document.getElementById('pageCurtainSub');
  }

  function getTargetKey(url) {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const parts = cleanUrl.split('/');
    const file = parts[parts.length - 1];
    return file || 'index.html';
  }

  function navigate(url, options) {
    ensureCurtainDOM();
    const key = getTargetKey(url);
    const cfg = Object.assign({}, ROUTE_CONFIG[key] || { title: 'ONE MOMENT', sub: 'turning the page' }, options);

    // Save transition state for entrance on target page
    try {
      sessionStorage.setItem('page_transition_state', JSON.stringify({ targetKey: key, title: cfg.title, sub: cfg.sub }));
    } catch (e) { }

    titleEl.textContent = cfg.title;
    subEl.textContent = cfg.sub;

    curtainEl.classList.remove('is-entering', 'reveal-out');
    void curtainEl.offsetWidth; // restart animations
    curtainEl.classList.add('is-active', 'is-leaving');

    setTimeout(function () {
      window.location.href = url;
    }, 660);
  }

  function checkEntrance() {
    let pending = null;
    try {
      const raw = sessionStorage.getItem('page_transition_state');
      if (raw) {
        pending = JSON.parse(raw);
        sessionStorage.removeItem('page_transition_state');
      }
    } catch (e) { }

    const urlParams = new URLSearchParams(window.location.search);
    const hasFoldParam = urlParams.get('from') === 'fold' || urlParams.get('from') === 'trans';
    const isTransitioning = document.documentElement.classList.contains('page-is-transitioning');

    if (!pending && !hasFoldParam && !isTransitioning) {
      return;
    }

    ensureCurtainDOM();
    if (pending) {
      titleEl.textContent = pending.title || '';
      subEl.textContent = pending.sub || '';
    }

    // Start with curtain already smoothly covering the page
    curtainEl.classList.add('is-active', 'is-entering');

    // Apply reveal-out immediately to eliminate flash
    curtainEl.classList.add("reveal-out");

    setTimeout(function () {
      curtainEl.classList.remove('is-active', 'is-entering', 'reveal-out');
      document.documentElement.classList.remove('page-is-transitioning');
    }, 720);
  }

  function resetCurtain() {
    if (curtainEl) {
      curtainEl.classList.remove('is-active', 'is-leaving', 'is-entering', 'reveal-out');
    }
    document.documentElement.classList.remove('page-is-transitioning');
  }

  // Intercept navigation links
  function bindNavLinks() {
    document.addEventListener('click', function (e) {
      // Don't intercept modified clicks (Cmd/Ctrl/Shift/Middle click)
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      // Handle Doodle Studio ribbon button click explicitly
      const doodleBtn = e.target.closest('#sketchbookRibbonBtn');
      if (doodleBtn) {
        e.preventDefault();
        e.stopPropagation();
        navigate('doodle.html');
        return;
      }

      // Handle Secret Stash widget / button click explicitly
      const stashBtn = e.target.closest('#treasureChestBtn, .subtle-stash-link');
      if (stashBtn) {
        const href = stashBtn.getAttribute('href') || 'stash-trial.html';
        if (href.endsWith('.html')) {
          e.preventDefault();
          e.stopPropagation();
          navigate(href);
          return;
        }
      }

      // Handle studio back button explicitly
      const backBtn = e.target.closest('#studioBackBtn, .back-btn, .return-ship-btn');
      if (backBtn) {
        const href = backBtn.getAttribute('href') || 'index.html';
        if (href.endsWith('.html')) {
          e.preventDefault();
          e.stopPropagation();
          navigate(href);
          return;
        }
      }

      // Handle other internal .html links
      const link = e.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href) return;

      // Exclude anchors (#), javascript:, mailto:, tel:, external links
      if (href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (link.getAttribute('target') === '_blank') return;

      // Only handle local html pages
      if (href.includes('.html')) {
        const cleanHref = href.split('#')[0];
        const isCurrentPage = cleanHref === getTargetKey(window.location.pathname);
        if (isCurrentPage && href.includes('#')) {
          // Internal anchor on current page, let browser handle smoothly
          return;
        }
        e.preventDefault();
        navigate(href);
      }
    }, true); // Capture phase to take precedence
  }

  // Initialization
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      bindNavLinks();
      checkEntrance();
    });
  } else {
    bindNavLinks();
    checkEntrance();
  }

  // BFCache handling for back/forward buttons
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      resetCurtain();
    }
  });

  window.addEventListener('popstate', function () {
    resetCurtain();
  });

  // Expose global API
  window.PageTransition = {
    navigate: navigate,
    reset: resetCurtain
  };
})();

