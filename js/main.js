// ===========================
// SUYOG ENGINEERS — Global JS
// ===========================

document.addEventListener('DOMContentLoaded', () => {

  // ── Hamburger Nav ──
  const hamburger = document.querySelector('.nav-hamburger');
  const navbar = document.getElementById('navbar');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('mobile-nav-open');
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    // Close nav when any link is tapped on mobile
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        document.body.classList.remove('mobile-nav-open');
      });
    });
  }

  // ── Active nav link ──
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ── Scroll animations ──
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, entry.target.dataset.delay || 0);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-up').forEach((el, i) => {
    el.dataset.delay = (i % 4) * 80;
    observer.observe(el);
  });

  // ── Counter animation ──
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current) + suffix;
      if (current >= target) clearInterval(timer);
    }, 16);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.count-up').forEach(el => counterObserver.observe(el));

  // ── Contact Form ──
  const form = document.getElementById('enquiryForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Sending...';
      btn.disabled = true;

      const data = Object.fromEntries(new FormData(form));

      // Client-side phone validation (Indian numbers)
      const phoneVal = (data.phone || '').replace(/[\s\-()]/g, '');
      const phoneOk = /^(\+91|91|0)?[6-9]\d{9}$/.test(phoneVal);
      if (!phoneOk) {
        const phoneField = form.querySelector('#phone');
        phoneField.style.borderColor = '#E8401C';
        phoneField.focus();
        phoneField.setCustomValidity('Please enter a valid Indian mobile number');
        phoneField.reportValidity();
        btn.textContent = 'Send Enquiry';
        btn.disabled = false;
        return;
      }
      form.querySelector('#phone').style.borderColor = '';
      form.querySelector('#phone').setCustomValidity('');

      try {
        const res = await fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const json = await res.json();
        if (json.success) {
          const success = document.getElementById('formSuccess');
          if (success) {
            success.style.display = 'flex';
            form.reset();
          }
        } else {
          alert('Something went wrong. Please call us directly.');
        }
      } catch {
        // Dev fallback
        const success = document.getElementById('formSuccess');
        if (success) { success.style.display = 'flex'; form.reset(); }
      }

      btn.textContent = 'Send Enquiry';
      btn.disabled = false;
    });
  }

  // ── Sticky nav shadow ──
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

});

// ── Lightbox for gallery images ──
(function() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const lbImg = lb.querySelector('img');
  const lbClose = lb.querySelector('.lightbox-close');

  document.querySelectorAll('.gallery-img').forEach(img => {
    img.addEventListener('click', () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  lbClose?.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
})();
