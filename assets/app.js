/* Exact client-side replica of MotionExperience.tsx, SiteChrome.tsx menu toggle, and ContactForm.tsx */
(function () {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Staggered reveal observer (exact selectors & timings from MotionExperience.tsx)
  const revealTargets = document.querySelectorAll(
    '.motion-reveal, .section-head, .intro-grid, .service-row, .project-card, .partner-logo, .creative-statement span, .home-contact > *, .mission-grid article, .contact-layout > *, .project-gallery > *'
  );
  revealTargets.forEach((target, index) => {
    target.classList.add('motion-ready');
    target.style.setProperty('--reveal-order', String(index % 6));
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -9% 0px', threshold: 0.08 }
    );
    revealTargets.forEach((target) => observer.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
  }

  // 2. Scroll progress & header scrolled state
  const updateScroll = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    root.style.setProperty('--scroll-progress', String(progress));
    root.style.setProperty('--page-scroll', `${window.scrollY}px`);
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 70);
  };

  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });

  // 3. 4-column curtain intro timer (exact 780ms / 180ms reduced motion)
  window.setTimeout(
    () => root.classList.add('experience-ready'),
    reducedMotion ? 180 : 780
  );

  // 4. Mobile menu toggle (exact behavior from SiteChrome.tsx)
  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle && header) {
    let previousOverflow = '';
    const syncMenu = (open) => {
      if (open) {
        header.setAttribute('data-menu-open', 'true');
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      } else {
        header.removeAttribute('data-menu-open');
        document.body.style.overflow = previousOverflow;
      }
      root.classList.toggle('mobile-menu-open', open);
    };

    menuToggle.addEventListener('change', () => syncMenu(menuToggle.checked));
    header.querySelectorAll('.main-nav a, .header-store').forEach((link) => {
      link.addEventListener('click', () => {
        if (menuToggle.checked) {
          menuToggle.checked = false;
          syncMenu(false);
        }
      });
    });
  }

  // 5. Contact form mailto handler (exact behavior from ContactForm.tsx)
  document.querySelectorAll('form.contact-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const locale = form.getAttribute('data-locale') || 'ar';
      const recipient = form.getAttribute('data-recipient') || 'info@siffah.com';
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const subject =
        locale === 'ar'
          ? `استفسار جديد من ${name}`
          : `New website inquiry from ${name}`;
      const body =
        locale === 'ar'
          ? `الاسم: ${name}\nالبريد الإلكتروني: ${email}\nرقم الهاتف: ${phone || 'غير مذكور'}\n\nالاستفسار:\n${message}`
          : `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nInquiry:\n${message}`;
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });
  // 6. Ensure hero background video autoplays cleanly
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    heroVideo.muted = true;
    const tryPlay = () => {
      const p = heroVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };
    tryPlay();
    heroVideo.addEventListener('canplay', tryPlay, { once: true });
  }
})();
