(() => {
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const menuBtn = document.querySelector('.menu-trigger');
  const drawer = document.querySelector('.mobile-drawer');

  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 36);
    if (progress) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.setProperty('--scroll-progress', String(Math.min(1, y / max)));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  const contactForm = document.getElementById('siffah-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const isEn = document.documentElement.lang === 'en';
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const message = String(fd.get('message') || '').trim();
      const subject = isEn ? `New website inquiry from ${name}` : `استفسار جديد من ${name}`;
      const body = isEn
        ? `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\n\nInquiry:\n${message}`
        : `الاسم: ${name}\nالبريد الإلكتروني: ${email}\nرقم الهاتف: ${phone || 'غير مذكور'}\n\nالاستفسار:\n${message}`;
      window.location.href = `mailto:info@siffah.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
