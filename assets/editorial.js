/* Aditya Sarangi — Editorial Motion & Interactions */
(() => {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Responsive Header Drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mainNav = document.querySelector('[data-nav]');

  if (menuToggle && mainNav) {
    const setMenuOpen = (open) => {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mainNav.classList.toggle('is-open', open);
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mainNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !event.target.closest('[data-header]')
      ) {
        setMenuOpen(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 769px)');
    desktopMedia.addEventListener('change', (event) => {
      if (event.matches) setMenuOpen(false);
    });
  }

  /* 2. Active Section Nav Marker on Home */
  const isHome = document.body.classList.contains('page-home');
  if (isHome && mainNav) {
    const writingLink = mainNav.querySelector('a[href$="#writing"]');
    const aboutLink = mainNav.querySelector('a[href$="#about"]');
    const writingSection = document.getElementById('writing');
    const aboutSection = document.getElementById('about');

    const setActiveHomeLink = (active) => {
      if (!writingLink || !aboutLink) return;
      if (active === 'about') {
        writingLink.removeAttribute('aria-current');
        aboutLink.setAttribute('aria-current', 'location');
      } else {
        aboutLink.removeAttribute('aria-current');
        writingLink.setAttribute('aria-current', 'location');
      }
    };

    const syncFromHash = () => {
      if (window.location.hash === '#about') {
        setActiveHomeLink('about');
      } else {
        setActiveHomeLink('writing');
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);

    if ('IntersectionObserver' in window && writingSection && aboutSection) {
      const visible = { writing: false, about: false };
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === writingSection) visible.writing = entry.isIntersecting;
            if (entry.target === aboutSection) visible.about = entry.isIntersecting;
          }
          if (visible.about && !visible.writing) {
            setActiveHomeLink('about');
          } else if (visible.writing) {
            setActiveHomeLink('writing');
          }
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0 }
      );
      observer.observe(writingSection);
      observer.observe(aboutSection);
    }
  }

  /* 3. Interactive #writing Essay Preview Swap */
  const storyList = document.querySelector('[data-story-list]');
  const storyPreview = document.querySelector('[data-story-preview]');
  const storyCaption = document.querySelector('[data-story-caption]');

  if (storyList && storyPreview) {
    const items = Array.from(storyList.querySelectorAll('[data-story-item]'));
    let activeSrc = storyPreview.getAttribute('src') || '';
    let swapTimer = null;

    // Quietly preload secondary essay still-lifes
    window.addEventListener(
      'load',
      () => {
        for (const item of items) {
          const src = item.dataset.storyImg;
          if (src && src !== activeSrc) {
            const preload = new Image();
            preload.src = src;
          }
        }
      },
      { once: true }
    );

    const activateStory = (item) => {
      const nextSrc = item.dataset.storyImg;
      const nextAlt = item.dataset.storyAlt || '';
      const nextCaption = item.dataset.storyCaption || '';

      for (const el of items) {
        el.classList.toggle('is-active', el === item);
      }

      if (storyCaption && nextCaption) {
        storyCaption.textContent = nextCaption;
      }

      if (!nextSrc || nextSrc === activeSrc) return;
      activeSrc = nextSrc;

      if (reducedMotionQuery.matches) {
        storyPreview.src = nextSrc;
        storyPreview.alt = nextAlt;
        return;
      }

      window.clearTimeout(swapTimer);
      storyPreview.classList.add('is-swapping');
      swapTimer = window.setTimeout(() => {
        storyPreview.src = nextSrc;
        storyPreview.alt = nextAlt;
        storyPreview.classList.remove('is-swapping');
      }, 160);
    };

    for (const item of items) {
      item.addEventListener('mouseenter', () => activateStory(item));
      item.addEventListener('focusin', () => activateStory(item));
    }
  }

  /* 4. Gentle 2-4% Scroll Parallax Contrast */
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  if (parallaxNodes.length > 0 && !reducedMotionQuery.matches) {
    let ticking = false;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const updateParallax = () => {
      ticking = false;
      if (reducedMotionQuery.matches) return;

      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY;

      const measurements = parallaxNodes.map((el) => {
        const kind = el.dataset.parallax;
        const host = kind === 'hero' ? el.closest('.hero-cinema') || el : el.closest('.about-visual') || el;
        const rect = host.getBoundingClientRect();
        return { el, kind, rect };
      });

      for (const { el, kind, rect } of measurements) {
        if (kind === 'hero') {
          const offset = clamp(scrollY * 0.045, 0, 26);
          el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
          continue;
        }

        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const progress = ((rect.top + rect.height * 0.5) / vh) - 0.5;
        const amp = kind === 'inset' ? -18 : 12;
        const offset = clamp(progress * amp, -16, 16);
        el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
      }
    };

    const requestParallax = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax, { passive: true });
  }
})();
