(function () {
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.dataset.page === page) a.classList.add('active');
  });
})();

const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  const expanded = hamburger.getAttribute('aria-expanded') === 'true' || false;
  hamburger.setAttribute('aria-expanded', !expanded);
  navLinks.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
    hamburger.focus();
  }
});

let navScrollTicking = false;
window.addEventListener('scroll', () => {
  if (navScrollTicking) return;
  navScrollTicking = true;
  requestAnimationFrame(() => {
    const nav = document.querySelector('nav');
    if (nav) {
      nav.style.borderBottomColor = window.scrollY > 20
        ? 'rgba(42,36,32,0.18)'
        : 'var(--border)';
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }
    navScrollTicking = false;
  });
}, { passive: true });

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const observer = new IntersectionObserver(entries => {
  let staggerIndex = 0;
  entries.forEach(e => {
    if (e.isIntersecting) {
      const delay = prefersReducedMotion ? 0 : staggerIndex * 90;
      e.target.style.transitionDelay = `${delay}ms`;
      e.target.classList.add('visible');
      observer.unobserve(e.target);
      staggerIndex++;
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal, [data-animate]').forEach(el => observer.observe(el));

// Staggered children — each direct child fades in with an incremental delay
const staggerObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const children = Array.from(e.target.children);
      children.forEach((child, i) => {
        const delay = prefersReducedMotion ? 0 : i * 90;
        child.style.transitionDelay = `${delay}ms`;
      });
      e.target.classList.add('visible');
      staggerObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('[data-stagger]').forEach(el => staggerObserver.observe(el));

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  t.setAttribute('role', 'status');
  t.setAttribute('aria-live', 'polite');
  setTimeout(() => {
    t.classList.remove('show');
    t.removeAttribute('role');
    t.removeAttribute('aria-live');
  }, 3500);
}

const bookingForm = document.getElementById('bookingForm');
bookingForm?.addEventListener('submit', function (e) {
  e.preventDefault();

  const formData = new FormData(bookingForm);
  fetch(bookingForm.action, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' }
  }).then(res => {
    if (res.ok) {
      showToast("Booking received! We'll confirm within 24 hours ✦");
      bookingForm.reset();
    } else {
      showToast("Oops! Something went wrong. Try again.");
    }
  }).catch(() => showToast("Network error. Please try again."));
});

const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', function (e) {
  e.preventDefault();
  showToast("Message sent! We'll be in touch soon ✦");
  this.reset();
});

(function testimonialSpotlight() {
  const stage = document.getElementById('spotlightStage');
  const spotlight = document.querySelector('.spotlight');
  const progressWrap = document.getElementById('spotlightProgress');
  if (!stage || !spotlight || !progressWrap) return;

  const items = Array.from(stage.querySelectorAll('.spotlight-item'));
  const count = items.length;
  if (!count) return;

  const DURATION = 6000; // ms between auto-advances (within the 4-6s premium range)
  let index = items.findIndex(el => el.classList.contains('is-active'));
  if (index < 0) index = 0;
  let autoTimer;
  let dots = [];

  // Lock the stage to the tallest testimonial's height so nothing jumps
  // between slides of different lengths.
  function measureHeight() {
    let max = 0;
    items.forEach(el => {
      const prevPos = el.style.position, prevOpacity = el.style.opacity;
      el.style.position = 'relative';
      el.style.opacity = '0';
      max = Math.max(max, el.getBoundingClientRect().height);
      el.style.position = prevPos;
      el.style.opacity = prevOpacity;
    });
    stage.style.minHeight = `${Math.ceil(max)}px`;
  }

  function buildDots() {
    progressWrap.innerHTML = '';
    dots = items.map((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'prog-dot';
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      const fill = document.createElement('span');
      fill.className = 'prog-fill';
      dot.appendChild(fill);
      dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
      progressWrap.appendChild(dot);
      return dot;
    });
  }

  function setProgress(activeIndex, animate) {
    dots.forEach((dot, i) => {
      const fill = dot.querySelector('.prog-fill');
      dot.classList.remove('is-done');
      fill.classList.remove('filling');
      fill.style.transitionDuration = '0s';
      fill.style.width = '0%';
      if (i < activeIndex) { dot.classList.add('is-done'); }
    });
    if (!animate || prefersReducedMotion) return;
    const activeFill = dots[activeIndex]?.querySelector('.prog-fill');
    if (!activeFill) return;
    void activeFill.offsetWidth;
    activeFill.classList.add('filling');
    activeFill.style.transitionDuration = `${DURATION}ms`;
    activeFill.style.width = '100%';
  }

  function goTo(next) {
    if (next === index) return;
    const current = items[index];
    const upcoming = items[(next + count) % count];
    index = (next + count) % count;

    current.classList.add('is-leaving');
    current.classList.remove('is-active');
    upcoming.classList.remove('is-leaving');
    // Force reflow so the leaving/entering states animate from a clean base.
    void upcoming.offsetWidth;
    upcoming.classList.add('is-active');

    setTimeout(() => current.classList.remove('is-leaving'), 750);
    setProgress(index, true);
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function startAuto() {
    if (prefersReducedMotion) return;
    stopAuto();
    autoTimer = setInterval(next, DURATION);
  }
  function stopAuto() { clearInterval(autoTimer); }

  document.querySelector('.spotlight-arrow.prev')?.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
  document.querySelector('.spotlight-arrow.next')?.addEventListener('click', () => { stopAuto(); next(); startAuto(); });

  spotlight.addEventListener('mouseenter', stopAuto);
  spotlight.addEventListener('mouseleave', startAuto);

  spotlight.setAttribute('tabindex', '0');
  spotlight.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { stopAuto(); prev(); startAuto(); }
    if (e.key === 'ArrowRight') { stopAuto(); next(); startAuto(); }
  });

  let startX = 0, endX = 0;
  stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; stopAuto(); }, { passive: true });
  stage.addEventListener('touchmove', e => { endX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', () => {
    const delta = endX - startX;
    if (Math.abs(delta) > 40) { delta < 0 ? next() : prev(); }
    startX = 0; endX = 0;
    startAuto();
  });

  buildDots();
  measureHeight();
  window.addEventListener('resize', measureHeight);
  setProgress(index, true);
  startAuto();
})();

/* ============================================================
   PRODUCT / GALLERY VIDEO — hover-to-play on desktop (pointer:fine),
   explicit tap-to-play button on touch devices. Respects
   prefers-reduced-motion by never auto-playing on hover.
   ============================================================ */
(function mediaHoverPlay() {
  const isTouch = window.matchMedia('(hover: none)').matches;
  const wraps = document.querySelectorAll('.product-img-wrap.has-video, .gallery-item--video');

  wraps.forEach(wrap => {
    const video = wrap.querySelector('video');
    if (!video) return;

    if (!isTouch && !prefersReducedMotion) {
      wrap.addEventListener('mouseenter', () => {
        video.currentTime = 0;
        video.play().catch(() => {});
      });
      wrap.addEventListener('mouseleave', () => {
        video.pause();
        video.currentTime = 0;
      });
    }

    const playBtn = wrap.querySelector('.video-play-btn');
    playBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const playing = wrap.classList.toggle('is-playing');
      if (playing) { video.currentTime = 0; video.play().catch(() => {}); }
      else { video.pause(); video.currentTime = 0; }
    });
  });
})();

/* ============================================================
   LIGHTBOX — multi-angle viewer. Any element with
   [data-lightbox='[{"type":"image","src":"...","label":"Front"},
                     {"type":"video","src":"...","label":"Detail"}]']
   opens a modal letting the visitor step through every angle.
   ============================================================ */
(function lightbox() {
  const triggers = document.querySelectorAll('[data-lightbox]');
  if (!triggers.length) return;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = `
    <div class="lightbox-box">
      <div class="lightbox-stage"></div>
      <p class="lightbox-caption"></p>
      <div class="lightbox-thumbs"></div>
      <button class="lightbox-close" aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <button class="lightbox-nav prev" aria-label="Previous">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button class="lightbox-nav next" aria-label="Next">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>`;
  document.body.appendChild(overlay);

  const stage = overlay.querySelector('.lightbox-stage');
  const caption = overlay.querySelector('.lightbox-caption');
  const thumbsWrap = overlay.querySelector('.lightbox-thumbs');
  const closeBtn = overlay.querySelector('.lightbox-close');
  const prevBtn = overlay.querySelector('.lightbox-nav.prev');
  const nextBtn = overlay.querySelector('.lightbox-nav.next');

  let items = [];
  let index = 0;

  function render() {
    const item = items[index];
    if (!item) return;
    stage.innerHTML = '';
    if (item.type === 'video') {
      const v = document.createElement('video');
      v.src = item.src;
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      v.controls = true;
      if (item.poster) v.poster = item.poster;
      stage.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.label || '';
      stage.appendChild(img);
    }
    caption.textContent = item.label || '';

    thumbsWrap.querySelectorAll('.lightbox-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });

    const multi = items.length > 1;
    prevBtn.style.display = multi ? 'flex' : 'none';
    nextBtn.style.display = multi ? 'flex' : 'none';
    thumbsWrap.style.display = multi ? 'flex' : 'none';
  }

  function buildThumbs() {
    thumbsWrap.innerHTML = '';
    if (items.length <= 1) return;
    items.forEach((item, i) => {
      const thumb = document.createElement('button');
      thumb.className = 'lightbox-thumb';
      thumb.setAttribute('aria-label', item.label || `View ${i + 1}`);
      const img = document.createElement('img');
      img.src = item.type === 'video' ? (item.poster || item.src) : item.src;
      img.alt = '';
      thumb.appendChild(img);
      if (item.type === 'video') {
        const dot = document.createElement('span');
        dot.className = 'thumb-video-dot';
        thumb.appendChild(dot);
      }
      thumb.addEventListener('click', () => { index = i; render(); });
      thumbsWrap.appendChild(thumb);
    });
  }

  function open(parsedItems) {
    items = parsedItems;
    index = 0;
    buildThumbs();
    render();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    stage.innerHTML = '';
  }

  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      let parsed;
      try { parsed = JSON.parse(trigger.dataset.lightbox); } catch { return; }
      if (!Array.isArray(parsed) || !parsed.length) return;
      e.preventDefault();
      open(parsed);
    });
  });

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  prevBtn.addEventListener('click', () => { index = (index - 1 + items.length) % items.length; render(); });
  nextBtn.addEventListener('click', () => { index = (index + 1) % items.length; render(); });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') { index = (index - 1 + items.length) % items.length; render(); }
    if (e.key === 'ArrowRight') { index = (index + 1) % items.length; render(); }
  });
})();