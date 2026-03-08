(function () {
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.dataset.page === page) a.classList.add('active');
  });
})();

const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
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
  setTimeout(() => t.classList.remove('show'), 3500);
}

const bookingForm = document.getElementById('bookingForm');
bookingForm?.addEventListener('submit', function (e) {
  e.preventDefault();
  showToast("Booking received! We'll confirm within 24 hours ✦");
  this.reset();
});

const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', function (e) {
  e.preventDefault();
  showToast("Message sent! We'll be in touch soon ✦");
  this.reset();
});

(function () {
  const testimonials = document.querySelectorAll('.testimonial');
  if (!testimonials.length) return;

  let current = 0;
  let autoTimer;

  const wrap = document.querySelector('.testimonials-wrap');
  if (wrap) {
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'testimonial-dots';
    testimonials.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });
    wrap.appendChild(dotsContainer);
  }

  function getDots() {
    return document.querySelectorAll('.testimonial-dots .dot');
  }

  function goTo(index) {
    testimonials[current].classList.remove('active');
    getDots()[current]?.classList.remove('active');
    current = (index + testimonials.length) % testimonials.length;
    testimonials[current].classList.add('active');
    getDots()[current]?.classList.add('active');
  }

  function next() { goTo(current + 1); }

  autoTimer = setInterval(next, 4000);

  const grid = document.querySelector('.testimonials-grid');
  grid?.addEventListener('mouseenter', () => clearInterval(autoTimer));
  grid?.addEventListener('mouseleave', () => { autoTimer = setInterval(next, 4000); });
})();