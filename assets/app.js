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
  // 6. Defer hero video playback slightly so CSS/Fonts paint first, skip on Save-Data/2G
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowNet = conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g');
    if (slowNet) {
      heroVideo.removeAttribute('autoplay');
      heroVideo.preload = 'none';
    } else {
      heroVideo.muted = true;
      const tryPlay = () => {
        const p = heroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      };
      window.setTimeout(tryPlay, 60);
      heroVideo.addEventListener('canplay', tryPlay, { once: true });
    }
  }

  // 7. Fast GPU-Accelerated Saudi Dallah Character gliding Right -> Left with trailing motion thread
  const buddy = document.getElementById('siffah-dallah-buddy');
  const trailSvg = document.getElementById('siffah-trail-svg');
  const trailMain = document.getElementById('siffah-trail-main');
  const trailGlow = document.getElementById('siffah-trail-glow');

  if (buddy && trailSvg && trailMain && trailGlow && !reducedMotion) {
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let targetP = 0;
    let currentP = 0;
    let rafId = 0;

    const posAt = (p) => {
      const size = vw <= 768 ? 62 : 84;
      const padX = vw <= 768 ? 14 : 32;
      const startX = vw - size - padX;
      const endX = padX;
      const x = startX + (endX - startX) * p;
      const baseY = vh * 0.22 + vh * 0.44 * p;
      const waveY = Math.sin(p * Math.PI * 3) * (vh * 0.08);
      const y = Math.max(84, Math.min(vh - size - 24, baseY + waveY));
      return { x, y, cx: x + size * 0.5, cy: y + size * 0.52 };
    };

    const renderFrame = () => {
      rafId = 0;
      const diff = targetP - currentP;
      currentP += diff * 0.14;
      if (Math.abs(diff) < 0.0008) currentP = targetP;

      const cur = posAt(currentP);
      const tilt = Math.max(-16, Math.min(16, -diff * 220 - 5));
      buddy.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

      // Build lightweight smooth ribbon trail behind the Dallah (from Right start -> current position)
      const steps = 16;
      let d = '';
      for (let i = 0; i <= steps; i++) {
        const tp = (currentP * i) / steps;
        const pt = posAt(tp);
        d += i === 0 ? `M ${pt.cx.toFixed(1)} ${pt.cy.toFixed(1)}` : ` L ${pt.cx.toFixed(1)} ${pt.cy.toFixed(1)}`;
      }
      trailMain.setAttribute('d', d);
      trailGlow.setAttribute('d', d);

      if (Math.abs(targetP - currentP) >= 0.0008) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const schedule = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      targetP = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
    };

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      trailSvg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
      schedule();
    };

    onResize();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
  }
})();
