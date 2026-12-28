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

  // 6b. Scroll scrubs picture frames: the hero (a man pouring coffee) and the box of dates (lid opens going down, closes going up)
  // Static pictures stay on reduced motion or Save-Data
  const saveData = navigator.connection && navigator.connection.saveData;
  const scrubFrames = (root, name, onPaint) => {
    if (!root || reducedMotion || saveData) return;
    const scene = root.querySelector('[data-scene]');
    const canvas = scene.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const total = Number(root.getAttribute('data-frames'));
    const folder = `/assets/${name}/${isMobile ? 'm' : 'd'}/`;
    const frames = [];
    let shown = 0;
    let drawn = null;
    let ticking = false;
    root.classList.add('is-live');

    const target = () => {
      const room = root.offsetHeight - window.innerHeight;
      return Math.min(Math.max(-root.getBoundingClientRect().top / room, 0), 1);
    };
    const nearest = (index) => {
      for (let d = 0; d < total; d += 1) {
        if (frames[index - d]) return frames[index - d];
        if (frames[index + d]) return frames[index + d];
      }
      return null;
    };
    const paint = () => {
      const img = nearest(onPaint(shown, total));
      if (img && img !== drawn) {
        if (canvas.width !== img.naturalWidth) {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        drawn = img;
        scene.classList.add('is-drawn');
      }
    };
    const step = () => {
      const goal = target();
      shown += (goal - shown) * 0.2;
      if (Math.abs(goal - shown) < 0.002) shown = goal;
      paint();
      ticking = shown !== goal;
      if (ticking) window.requestAnimationFrame(step);
    };
    const wake = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(step);
    };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);

    // Coarse frames first, so scrolling works before everything has arrived
    const order = [];
    [8, 4, 2, 1].forEach((gap) => {
      for (let i = 0; i < total; i += gap) if (!order.includes(i)) order.push(i);
    });
    if (!order.includes(total - 1)) order.push(total - 1);
    const next = () => {
      const i = order.shift();
      if (i === undefined) return;
      const img = new Image();
      img.src = `${folder}${String(i).padStart(2, '0')}.webp`;
      img.decode().then(() => { frames[i] = img; wake(); }, () => {}).then(next);
    };
    const load = () => { for (let lane = 0; lane < 6; lane += 1) next(); };
    // Frames load when the section is about two screens away
    if (!('IntersectionObserver' in window)) { load(); return; }
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      load();
    }, { rootMargin: '200% 0px' });
    near.observe(root);
  };

  const pourHero = document.querySelector('[data-pour]');
  const pourWords = pourHero ? pourHero.querySelectorAll('h1 strong') : [];
  scrubFrames(pourHero, 'pour', (shown, total) => {
    // Coffee flows between 0.2 and 0.86 of the scroll; the words share that stretch
    const poured = Math.min(Math.max((shown - 0.2) / 0.66, 0), 1) * pourWords.length;
    pourWords.forEach((word, i) => {
      word.style.setProperty('--fill', `${(Math.min(Math.max(poured - i, 0), 1) * 100).toFixed(1)}%`);
    });
    pourHero.classList.toggle('is-pouring', shown > 0.04);
    return Math.round(shown * (total - 1));
  });

  const datesBox = document.querySelector('[data-dates]');
  const datesWords = datesBox ? datesBox.querySelectorAll('.moments-word') : [];
  scrubFrames(datesBox, 'dates', (shown, total) => {
    // The lid moves between 0.08 and 0.82 of the scroll, then rests open; words light up with it
    const open = Math.min(Math.max((shown - 0.08) / 0.74, 0), 1);
    datesWords.forEach((word, i) => word.classList.toggle('is-lit', open >= i / datesWords.length + 0.06));
    return Math.round(open * (total - 1));
  });

  // 7. Site assistant: the finger heart button and its chat panel
  const assistantBtn = document.getElementById('siffah-dallah-btn');
  const concierge = document.getElementById('siffah-concierge');
  const msgBox = document.getElementById('siffah-concierge-messages');
  const chipsBox = document.getElementById('siffah-concierge-chips');
  const formEl = document.getElementById('siffah-concierge-form');
  const inputEl = document.getElementById('siffah-concierge-input');
  const closeBtn = document.getElementById('siffah-concierge-close');

  // Interactive project category filters on Work showcase
  document.querySelectorAll('.work-filter-bar').forEach((bar) => {
    const reel = bar.parentElement?.querySelector('.work-grid-reel');
    if (!reel) return;
    const buttons = bar.querySelectorAll('.work-filter-btn');
    const cards = reel.querySelectorAll('.work-reel-card');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((card) => {
          const cat = card.getAttribute('data-category') || '';
          card.classList.toggle('is-hidden', filter !== 'all' && cat !== filter);
        });
        reel.toggleAttribute('data-filtered', filter !== 'all');
        reel.scrollTo({ left: 0, behavior: 'smooth' });
      });
    });
  });

  // Home: pick a trait, the picture changes to a project that carries it
  const character = document.getElementById('character');
  if (character) {
    const words = [...character.querySelectorAll('.character-word')];
    const shots = [...character.querySelectorAll('.character-shot')];
    const cta = character.querySelector('.character-cta');
    words.forEach((word, i) => {
      word.addEventListener('click', () => {
        words.forEach((w, k) => w.setAttribute('aria-pressed', String(k === i)));
        shots.forEach((s, k) => {
          s.classList.toggle('is-on', k === i);
          s.querySelector('a').tabIndex = k === i ? 0 : -1;
        });
        cta.href = word.dataset.wa;
      });
    });
  }

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
    document.querySelectorAll('.dual-cta-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  if (assistantBtn && concierge && msgBox && chipsBox && formEl && inputEl) {
    const isEn = assistantBtn.getAttribute('data-locale') === 'en';
    const storeUrl = isEn ? 'https://store.siffah.com/en' : 'https://store.siffah.com/ar';
    const prefix = isEn ? '/en' : '';
    let initialized = false;

    const addMessage = (role, text, links = []) => {
      const div = document.createElement('div');
      div.className = `siffah-msg siffah-msg--${role}`;
      div.textContent = text;
      const finalLinks = [...links];
      // Always guarantee BOTH choices on every assistant reply: Siffah Store (choose yourself) + Contact Us
      if (role === 'bot') {
        const hasStore = finalLinks.some((l) => l.href.includes('store.siffah.com'));
        const hasContact = finalLinks.some((l) => l.href.includes('wa.me') || l.href.includes('/contact'));
        if (!hasStore) {
          finalLinks.push({
            label: isEn ? 'Choose in Siffah Store ↗' : 'اختر بنفسك من متجر صِفّة ↗',
            href: storeUrl,
          });
        }
        if (!hasContact) {
          finalLinks.push({
            label: isEn ? 'Contact Us (WhatsApp)' : 'تواصل معنا (واتساب)',
            href: 'https://wa.me/966567089270',
            external: true,
          });
        }
      }
      if (finalLinks.length) {
        const wrap = document.createElement('div');
        wrap.className = 'siffah-msg__links';
        finalLinks.forEach(({ label, href, external }) => {
          const a = document.createElement('a');
          a.href = href;
          a.textContent = label;
          if (external) {
            a.target = '_blank';
            a.rel = 'noreferrer';
          }
          wrap.appendChild(a);
        });
        div.appendChild(wrap);
      }
      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;
    };

    const answerQuery = (raw) => {
      const q = String(raw || '').trim().toLowerCase();
      if (!q) return;
      addMessage('user', raw);

      // Store / Pricing / Packages / Order
      if (/متجر|سعر|اسعار|أسعار|باق|طلب|شراء|بكم|كم|store|price|pricing|package|order|buy/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'Siffah Store includes 47+ creative services & monthly packages across 12 categories with transparent prices, timelines, and instant online checkout on Salla.'
            : 'أبشر! في متجر صِفّة عندنا أكثر من 47 خدمة وباقة إبداعية في 12 قسم بأسعار ومدد واضحة وتقدر تختار وتطلب بنفسك أونلاين فوراً، أو تتواصل معنا نضبّط لك عرض خاص.',
          [
            { label: isEn ? 'Choose in Siffah Store ↗' : 'اختر بنفسك من متجر صِفّة ↗', href: storeUrl },
            { label: isEn ? 'WhatsApp Us' : 'تواصل معنا واتساب', href: 'https://wa.me/966567089270', external: true },
          ]
        );
        return;
      }

      // Payment methods
      if (/دفع|مدى|ابل|فيزا|ماستر|سلة|سله|pay|mada|apple|visa|salla/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'Online checkout is active on Siffah Store via Salla supporting Mada, Apple Pay, Visa, Mastercard, Samsung Pay, and STC Pay.'
            : 'الدفع الإلكتروني مفعّل عندنا في متجر صِفّة على سلة ويدعم: مدى، Apple Pay، فيزا، ماستركارد، Samsung Pay، و STC Pay بكل أمان وسهولة.',
          [{ label: isEn ? 'Go to Siffah Store ↗' : 'اختر من المتجر الآن ↗', href: storeUrl }]
        );
        return;
      }

      // Services
      if (/خدم|هوي|شعار|سوشيال|فيديو|تصوير|موقع|براند|service|brand|social|video|web|logo/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'We deliver integrated creative solutions from Riyadh: Visual Identity & Branding, Social Media content, Video Production, Photography, and Website Design.'
            : 'نشتغل معك من قلب الرياض على كل الحلول الإبداعية: تصميم الهوية البصرية، محتوى وإدارة السوشيال ميديا، إنتاج الفيديو والتصوير، وتصميم المواقع.',
          [
            { label: isEn ? 'All Services' : 'كل الخدمات', href: `${prefix}/service` },
            { label: isEn ? 'Branding' : 'الهوية البصرية', href: `${prefix}/branding` },
            { label: isEn ? 'Video Production' : 'إنتاج الفيديو', href: `${prefix}/video-production` },
          ]
        );
        return;
      }

      // Portfolio / Work
      if (/اعمال|أعمال|مشاريع|شغل|بورتفوليو|عملاء|شركاء|work|portfolio|project|client/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'We have 30+ real featured projects across branding, social campaigns, commercials, and film production for leading brands in Saudi Arabia.'
            : 'شغفنا يبان في شغلنا! عندنا أكثر من 30 مشروع حقيقي نفّذناها لعلامات وشركات رائدة في السعودية في الهوية البصرية والسوشيال ميديا وإنتاج الفيديو.',
          [
            { label: isEn ? 'Selected Work' : 'شوف أعمالنا', href: `${prefix}/#work` },
            { label: isEn ? 'Branding Work' : 'أعمال الهوية', href: `${prefix}/branding` },
          ]
        );
        return;
      }

      // Contact / Hours / Location
      if (/تواصل|رقم|جوال|واتس|ايميل|إيميل|موقع|عنوان|رياض|ساعات|مواعيد|وقت|دوام|contact|phone|email|riyadh|hour|where|location/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'We are based in Riyadh, Saudi Arabia.\nHours: Sun–Thu 9:00 AM – 6:00 PM | Fri–Sat 4:00 PM – 10:00 PM.\nPhone/WhatsApp: 0567089270 | Email: info@siffah.com'
            : 'حيّاك الله في الرياض!\nأوقات الدوام: الأحد – الخميس (09:00 ص – 06:00 م) | الجمعة – السبت (04:00 م – 10:00 م).\nجوال وواتساب: 0567089270 | الإيميل: info@siffah.com',
          [
            { label: isEn ? 'WhatsApp Now' : 'تواصل معنا واتساب', href: 'https://wa.me/966567089270', external: true },
            { label: isEn ? 'Contact Page' : 'صفحة التواصل', href: `${prefix}/contact` },
          ]
        );
        return;
      }

      // About / OA Group
      if (/عن|من انتم|مين|صفة|صِفّة|مجموعة|about|who|oa/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'Siffah is an independent Riyadh creative agency (part of the OA Group network) turning ambitious brand visions into unmistakable visual reality.'
            : 'صِفّة وكالة إبداعية رائدة في الرياض (وجزء من شبكة مجموعة أو إيه OA Group) نحول رؤى العلامات إلى واقع بصري وتسويقي يفرّقها عن الكل.',
          [{ label: isEn ? 'About Siffah' : 'تعرّف على صِفّة', href: `${prefix}/about` }]
        );
        return;
      }

      // Smart default with WhatsApp prefilled handoff
      const waText = encodeURIComponent(raw);
      addMessage(
        'bot',
        isEn
          ? 'Great question! You can browse our ready packages on Siffah Store or send your inquiry straight to our Riyadh team on WhatsApp for an immediate reply.'
          : 'أبشر بعزّك! تقدر تختار باقتك بنفسك من متجر صِفّة فوراً، أو ترسل سؤالك لفريقنا بالرياض على واتساب ونرد عليك مباشرة.',
        [
          { label: isEn ? 'Choose in Siffah Store ↗' : 'اختر بنفسك من متجر صِفّة ↗', href: storeUrl },
          { label: isEn ? 'Send on WhatsApp ↗' : 'أرسل لنا على واتساب ↗', href: `https://wa.me/966567089270?text=${waText}`, external: true },
        ]
      );
    };

    const quickChips = isEn
      ? [
          ['What is my brand’s character?', '#character'],
          ['Services', 'What services does Siffah offer?'],
          ['Store & Prices', 'Packages and pricing'],
          ['Portfolio', 'Show me your work'],
          ['Hours & Contact', 'Contact details and hours'],
        ]
      : [
          ['وش صِفة علامتي؟', '#character'],
          ['وش خدمات صِفّة؟', 'وش خدمات صِفّة؟'],
          ['الباقات والأسعار', 'أبي أشوف الباقات والأسعار في المتجر'],
          ['طرق الدفع', 'وش طرق الدفع المتاحة؟'],
          ['ورّني شغلكم', 'ورّني أعمالكم ومشاريعكم'],
          ['التواصل والمواعيد', 'مواعيد الدوام وطريقة التواصل'],
        ];

    quickChips.forEach(([label, query]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        if (!query.startsWith('#')) return answerQuery(query);
        const target = document.querySelector(query);
        if (!target) return window.location.assign(`${prefix}/${query}`);
        toggleConcierge(false);
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
      chipsBox.appendChild(btn);
    });

    const toggleConcierge = (forceState) => {
      const open = typeof forceState === 'boolean' ? forceState : !concierge.classList.contains('is-open');
      concierge.classList.toggle('is-open', open);
      assistantBtn.classList.toggle('is-open', open);
      assistantBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        if (!initialized) {
          initialized = true;
          addMessage(
            'bot',
            isEn
              ? 'Welcome to Siffah! Pick a package yourself in Siffah Store, or ask me about our services, prices and work.'
              : 'حياك الله في صِفّة! تقدر تختار باقتك بنفسك من متجر صِفّة، أو تسألني عن خدماتنا وأسعارنا وشغلنا.',
            [{ label: isEn ? 'Choose in Store ↗' : 'اختر بنفسك من متجر صِفّة ↗', href: storeUrl }]
          );
        }
      }
    };

    assistantBtn.addEventListener('click', () => toggleConcierge());
    closeBtn?.addEventListener('click', () => toggleConcierge(false));
    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      const val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = '';
      answerQuery(val);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && concierge.classList.contains('is-open')) {
        toggleConcierge(false);
      }
    });
  }
})();

/* Home: offers slider. Native scroll with snap; the script adds buttons, auto-advance and expiry */
(function () {
  const root = document.querySelector('[data-offers]');
  if (!root) return;
  root.querySelectorAll('[data-until]').forEach((slide) => {
    if (Date.now() >= Date.parse(slide.dataset.until)) slide.remove();
  });
  const track = root.querySelector('.offers__track');
  const slides = [...track.children];
  const nav = root.querySelector('.offers__nav');
  if (slides.length < 2) {
    if (!slides.length) root.remove();
    return;
  }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = nav.querySelector('.offers__dots');
  const pause = nav.querySelector('.offers__pause');
  let current = 0;
  let paused = still;
  let held = false;
  let visible = false;
  let timer = 0;

  const mark = (index) => {
    current = index;
    [...dots.children].forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };
  const go = (index) => {
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: slides[next].offsetLeft, behavior: still ? 'auto' : 'smooth' });
    mark(next);
  };
  const plan = () => {
    clearTimeout(timer);
    if (paused || held || !visible) return;
    timer = setTimeout(() => { go(current + 1); plan(); }, 6000);
  };
  const setPaused = (value) => {
    paused = value;
    pause.classList.toggle('is-paused', value);
    pause.setAttribute('aria-label', value ? pause.dataset.play : pause.dataset.pause);
    plan();
  };

  slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${nav.dataset.go} ${i + 1}`);
    dot.addEventListener('click', () => { go(i); setPaused(true); });
    dots.append(dot);
  });
  nav.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => { go(current + Number(button.dataset.step)); setPaused(true); });
  });
  pause.addEventListener('click', () => setPaused(!paused));
  track.addEventListener('scroll', () => {
    clearTimeout(track.settle);
    track.settle = setTimeout(() => mark(Math.round(Math.abs(track.scrollLeft) / track.clientWidth)), 120);
  }, { passive: true });
  track.addEventListener('touchstart', () => setPaused(true), { passive: true, once: true });
  root.addEventListener('mouseenter', () => { held = true; plan(); });
  root.addEventListener('mouseleave', () => { held = false; plan(); });
  root.addEventListener('focusin', () => { held = true; plan(); });
  root.addEventListener('focusout', () => { held = false; plan(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; plan(); }, { threshold: 0.5 }).observe(track);
  }
  mark(0);
  setPaused(paused);
  nav.hidden = false;
})();
