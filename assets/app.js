/* Exact client-side replica of MotionExperience.tsx, SiteChrome.tsx menu toggle, and ContactForm.tsx */
(function () {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  // 1. Staggered reveal observer (skip hiding on mobile or above-the-fold for instant render)
  const revealTargets = document.querySelectorAll(
    '.motion-reveal, .section-head, .intro-grid, .service-row, .project-card, .partner-logo, .creative-statement span, .home-contact > *, .mission-grid article, .contact-layout > *, .project-gallery > *'
  );
  if (!isMobile && !reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.02 }
    );
    revealTargets.forEach((target, index) => {
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        target.classList.add('is-visible');
        return;
      }
      target.classList.add('motion-ready');
      target.style.setProperty('--reveal-order', String(index % 6));
      observer.observe(target);
    });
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

  // 3. Ultra-snappy intro curtain (instant on mobile, 300ms on desktop)
  if (isMobile || reducedMotion) {
    root.classList.add('experience-ready');
  } else {
    window.setTimeout(() => root.classList.add('experience-ready'), 300);
  }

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

  // 7. Kinetic Saudi Dallah gliding right-to-left with trailing motion thread
  const mainPath = document.getElementById('dallah-thread-main');
  const echoPath = document.getElementById('dallah-thread-echo');
  const glider = document.getElementById('dallah-glider');
  if (mainPath && glider && !reducedMotion && typeof mainPath.getTotalLength === 'function') {
    const totalLen = mainPath.getTotalLength();
    const echoLen = echoPath ? echoPath.getTotalLength() : 0;

    mainPath.style.strokeDasharray = `${totalLen}`;
    mainPath.style.strokeDashoffset = `${totalLen * 0.88}`;
    if (echoPath) {
      echoPath.style.strokeDashoffset = '0';
    }

    let currentP = 0.08;
    let targetP = 0.08;
    let startTime = performance.now();

    const syncTarget = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const scrollRatio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      targetP = 0.07 + scrollRatio * 0.86;
    };

    syncTarget();
    window.addEventListener('scroll', syncTarget, { passive: true });
    window.addEventListener('resize', syncTarget, { passive: true });

    const tick = (now) => {
      const elapsed = (now - startTime) * 0.001;
      // Gentle continuous ambient drift so it feels alive even before scrolling
      const drift = Math.sin(elapsed * 0.85) * 0.014;
      const bobY = Math.cos(elapsed * 1.35) * 7;
      currentP += (targetP - currentP) * 0.075;

      const p = Math.min(0.97, Math.max(0.03, currentP + drift));
      const dist = totalLen * p;
      const pt = mainPath.getPointAtLength(dist);
      const ahead = mainPath.getPointAtLength(Math.min(totalLen, dist + 14));
      const rawAngle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
      // Path travels right-to-left (~180deg), normalize tilt to subtle [-14deg, +14deg]
      let tilt = rawAngle - 180;
      if (tilt < -180) tilt += 360;
      if (tilt > 180) tilt -= 360;
      tilt = Math.max(-14, Math.min(14, tilt * 0.45));

      glider.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${(pt.y + bobY).toFixed(1)}) rotate(${tilt.toFixed(1)})`);
      mainPath.style.strokeDashoffset = String(Math.max(0, totalLen - dist));
      if (echoPath && echoLen) {
        echoPath.style.strokeDashoffset = String(-(elapsed * 22 + dist * 0.35));
      }
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }
})();
