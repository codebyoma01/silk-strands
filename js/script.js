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

window.addEventListener('scroll', () => {
  const nav = document.querySelector('nav');
  if (nav) {
    nav.style.borderBottomColor = window.scrollY > 20
      ? 'rgba(42,36,32,0.18)'
      : 'var(--border)';
  }
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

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

(function testimonialsSlider() {
  const testimonials = document.querySelectorAll('.testimonial');
  if (!testimonials.length) return;

  let current = 0;
  let autoTimer;

  const wrap = document.querySelector('.testimonials-wrap');
  const originalGrid = wrap?.querySelector('.testimonials-grid');
  if (!wrap || !originalGrid) return;

  wrap.style.overflow = 'hidden';
  wrap.style.position = 'relative';

  const slider = document.createElement('div');
  slider.className = 'testimonial-slider';
  slider.style.display = 'flex';
  slider.style.transition = 'transform 0.5s ease';

  testimonials.forEach(t => slider.appendChild(t));

  
  originalGrid.replaceWith(slider);

  const dotsContainer = document.createElement('div');
  dotsContainer.className = 'testimonial-dots';
  wrap.appendChild(dotsContainer);

  function itemsPerView() {
    const w = window.innerWidth;
    if (w < 640) return 1;
    if (w < 1024) return 2;
    return 3;
  }

  function updateSlider() {
    const perView = itemsPerView();
    const totalSlides = Math.ceil(testimonials.length / perView);

    slider.style.width = `${(testimonials.length / perView) * 100}%`;
    testimonials.forEach(t => t.style.flex = `0 0 ${100 / testimonials.length}%`);

    if (current >= totalSlides) current = totalSlides - 1;

    updateDots();
    goTo(current, true);
  }

  function updateDots() {
    dotsContainer.innerHTML = '';
    const totalSlides = Math.ceil(testimonials.length / itemsPerView());
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('span');
      dot.className = i === current ? 'dot active' : 'dot';
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function goTo(index, skipTransition = false) {
    const perView = itemsPerView();
    const totalSlides = Math.ceil(testimonials.length / perView);
    current = (index + totalSlides) % totalSlides;

    if (skipTransition) slider.style.transition = 'none';
    else slider.style.transition = 'transform 0.5s ease';

    slider.style.transform = `translateX(-${current * (100 / totalSlides)}%)`;

    dotsContainer.querySelectorAll('.dot').forEach(d => d.classList.remove('active'));
    dotsContainer.querySelectorAll('.dot')[current]?.classList.add('active');

    if (skipTransition) setTimeout(() => slider.style.transition = 'transform 0.5s ease', 10);
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  window.addEventListener('resize', updateSlider);
  updateSlider();

  autoTimer = setInterval(next, 4000);
  slider.addEventListener('mouseenter', () => clearInterval(autoTimer));
  slider.addEventListener('mouseleave', () => autoTimer = setInterval(next, 4000));

  let startX = 0;
  let endX = 0;
  slider.addEventListener('touchstart', e => startX = e.touches[0].clientX);
  slider.addEventListener('touchmove', e => endX = e.touches[0].clientX);
  slider.addEventListener('touchend', () => {
    const deltaX = endX - startX;
    if (Math.abs(deltaX) > 50) deltaX < 0 ? next() : prev();
    startX = 0;
    endX = 0;
  });

})();