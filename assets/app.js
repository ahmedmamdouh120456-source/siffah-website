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

  // 7. Interactive Edge-Docked Saudi Dallah (Glides along right margin without covering text + pours green Saudi coffee + Site Assistant)
  const dallahBtn = document.getElementById('siffah-dallah-btn');
  const concierge = document.getElementById('siffah-concierge');
  const conciergeStage = document.getElementById('siffah-concierge-stage');
  const pagePourStage = document.getElementById('saudi-page-pour');
  const msgBox = document.getElementById('siffah-concierge-messages');
  const chipsBox = document.getElementById('siffah-concierge-chips');
  const formEl = document.getElementById('siffah-concierge-form');
  const inputEl = document.getElementById('siffah-concierge-input');
  const closeBtn = document.getElementById('siffah-concierge-close');
  const pourAgainBtn = document.getElementById('siffah-pour-again');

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
        reel.scrollTo({ left: 0, behavior: 'smooth' });
      });
    });
  });

  // Helper to play visible green-coffee pouring animation on any stage element
  const playStagePour = (el) => {
    if (!el) return;
    el.classList.remove('is-pouring-stage');
    void el.offsetWidth;
    el.classList.add('is-pouring-stage', 'has-poured-stage');
    window.clearTimeout(el._pourT);
    el._pourT = window.setTimeout(() => el.classList.remove('is-pouring-stage'), 2400);
  };

  if (pagePourStage) {
    pagePourStage.addEventListener('click', () => playStagePour(pagePourStage));
  }

  if (dallahBtn && concierge && msgBox && chipsBox && formEl && inputEl) {
    const isEn = dallahBtn.getAttribute('data-locale') === 'en';
    const storeUrl = isEn ? 'https://store.siffah.com/en' : 'https://store.siffah.com/ar';
    const prefix = isEn ? '/en' : '';
    let pourTimer = 0;
    let initialized = false;

    // Smooth edge-only vertical positioning on desktop (strictly along outer right margin, never covers text or modifies cursor)
    let targetY = window.innerHeight * 0.18;
    let currentY = targetY;
    let rafId = 0;

    const updateEdgeY = () => {
      if (window.innerWidth <= 768) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const minY = 112;
      const maxY = Math.max(minY, window.innerHeight - 110);
      targetY = minY + (maxY - minY) * (0.06 + ratio * 0.84);
      if (!rafId) rafId = window.requestAnimationFrame(animateEdge);
    };

    const animateEdge = () => {
      rafId = 0;
      if (window.innerWidth <= 768) return;
      const diff = targetY - currentY;
      currentY += diff * 0.14;
      if (Math.abs(diff) < 0.4) currentY = targetY;
      dallahBtn.style.transform = `translate3d(0, ${currentY.toFixed(1)}px, 0)`;
      if (Math.abs(targetY - currentY) >= 0.4) {
        rafId = window.requestAnimationFrame(animateEdge);
      }
    };

    updateEdgeY();
    window.addEventListener('scroll', updateEdgeY, { passive: true });
    window.addEventListener('resize', updateEdgeY, { passive: true });

    const triggerGreenCoffeePour = () => {
      dallahBtn.classList.remove('is-pouring');
      void dallahBtn.offsetWidth;
      dallahBtn.classList.add('is-pouring');
      dallahBtn.classList.add('has-poured');
      playStagePour(conciergeStage);
      window.clearTimeout(pourTimer);
      pourTimer = window.setTimeout(() => {
        dallahBtn.classList.remove('is-pouring');
      }, 2400);
    };

    if (conciergeStage) {
      conciergeStage.addEventListener('click', () => triggerGreenCoffeePour());
      conciergeStage.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerGreenCoffeePour();
        }
      });
    }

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
            href: 'https://wa.me/966597071271',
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

      // Coffee / hospitality interaction
      if (/قهو|فنجال|دل[ةه]|صب|coffee|pour|dallah|qahwa/.test(q)) {
        triggerGreenCoffeePour();
        addMessage(
          'bot',
          isEn
            ? 'Fresh Saudi green coffee with cardamom & saffron poured right for you! ☕✨ How can Siffah help elevate your brand today?'
            : 'أبشر! صبّينا لك فنجال قهوة سعودية خضراء بالهيل والزعفران ☕✨ سمّ وش المشروع اللي ودّك نبدأ فيه سوا؟',
          [{ label: isEn ? 'Browse Siffah Store' : 'تصفّح متجر صِفّة', href: storeUrl }]
        );
        return;
      }

      // Store / Pricing / Packages / Order
      if (/متجر|سعر|اسعار|أسعار|باق|طلب|شراء|بكم|كم|store|price|pricing|package|order|buy/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'Siffah Store includes 47+ creative services & monthly packages across 12 categories with transparent prices, timelines, and instant online checkout on Salla.'
            : 'في متجر صِفّة عندنا أكثر من 47 خدمة وباقة إبداعية في 12 قسم (الباقات، المحتوى الشهري، الهوية، التصوير، الفيديو، المواقع وغيرها) بأسعار ومدد واضحة وطلب فوري أونلاين عبر سلة.',
          [
            { label: isEn ? 'Open Siffah Store ↗' : 'افتح متجر صِفّة ↗', href: storeUrl },
            { label: isEn ? 'WhatsApp Advice' : 'استشارة واتساب', href: 'https://wa.me/966597071271', external: true },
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
            : 'الدفع الإلكتروني مفعّل مباشرة على متجر صِفّة عبر سلة ويدعم: مدى، Apple Pay، فيزا، ماستركارد، Samsung Pay، و STC Pay بأمان تام.',
          [{ label: isEn ? 'Go to Siffah Store ↗' : 'تصفّح المتجر الآن ↗', href: storeUrl }]
        );
        return;
      }

      // Services
      if (/خدم|هوي|شعار|سوشيال|فيديو|تصوير|موقع|براند|service|brand|social|video|web|logo/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'We deliver integrated creative solutions from Riyadh: Visual Identity & Branding, Social Media content, Video Production, Photography, and Website Design.'
            : 'نقدّم حلول إبداعية متكاملة من قلب الرياض: تصميم الهوية البصرية، إدارة ومحتوى السوشيال ميديا، إنتاج الفيديو والتصوير، وتصميم المواقع والتطبيقات.',
          [
            { label: isEn ? 'All Services' : 'كل الخدمات', href: `${prefix}/service` },
            { label: isEn ? 'Branding' : 'الهوية البصرية', href: `${prefix}/branding` },
            { label: isEn ? 'Video Production' : 'إنتاج الفيديو', href: `${prefix}/video-production` },
            { label: isEn ? 'Social Media' : 'السوشيال ميديا', href: `${prefix}/social-media` },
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
            : 'تقدر تستعرض أكثر من 30 مشروع حقيقي نفّذناها لعلامات وشركات رائدة في الهوية البصرية والسوشيال ميديا وإنتاج الفيديو مباشرة هنا في الموقع.',
          [
            { label: isEn ? 'Selected Work' : 'استكشف الأعمال', href: `${prefix}/#work` },
            { label: isEn ? 'Branding Work' : 'أعمال الهوية', href: `${prefix}/branding` },
            { label: isEn ? 'Video Work' : 'أعمال الفيديو', href: `${prefix}/video-production` },
          ]
        );
        return;
      }

      // Contact / Hours / Location
      if (/تواصل|رقم|جوال|واتس|ايميل|إيميل|موقع|عنوان|رياض|ساعات|مواعيد|وقت|دوام|contact|phone|email|riyadh|hour|where|location/.test(q)) {
        addMessage(
          'bot',
          isEn
            ? 'We are based in Riyadh, Saudi Arabia.\nHours: Sun–Thu 9:00 AM – 6:00 PM | Fri–Sat 4:00 PM – 10:00 PM.\nPhone/WhatsApp: 0597071271 | Email: info@siffah.com'
            : 'موقعنا في الرياض، المملكة العربية السعودية.\nأوقات العمل: الأحد–الخميس (09:00 ص – 06:00 م) | الجمعة–السبت (04:00 م – 10:00 م).\nجوال وواتساب: 0597071271 | البريد: info@siffah.com',
          [
            { label: isEn ? 'WhatsApp Now' : 'تواصل واتساب الآن', href: 'https://wa.me/966597071271', external: true },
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
            : 'صِفّة وكالة إبداعية رائدة في الرياض (وجزء من شبكة مجموعة أو إيه OA Group) متخصصة في تحويل رؤى العلامات إلى واقع بصري وتسويقي متفرّد.',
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
          : 'سؤال جميل! تقدر تتصفح كل الباقات والأسعار مباشرة في متجر صِفّة، أو ترسل سؤالك فوراً لفريقنا بالرياض على واتساب ويردون عليك مباشرة.',
        [
          { label: isEn ? 'Send on WhatsApp ↗' : 'أرسل سؤالك على واتساب ↗', href: `https://wa.me/966597071271?text=${waText}`, external: true },
          { label: isEn ? 'Siffah Store' : 'متجر صِفّة', href: storeUrl },
          { label: isEn ? 'Contact Page' : 'صفحة التواصل', href: `${prefix}/contact` },
        ]
      );
    };

    const quickChips = isEn
      ? [
          ['Pour coffee ☕', 'Pour Saudi green coffee'],
          ['Services', 'What services does Siffah offer?'],
          ['Store & Prices', 'Packages and pricing'],
          ['Portfolio', 'Show me your work'],
          ['Hours & Contact', 'Contact details and hours'],
        ]
      : [
          ['صب قهوة خضراء ☕', 'صب لي فنجال قهوة سعودية خضراء'],
          ['خدمات صِفّة', 'وش خدمات صِفّة؟'],
          ['الباقات والأسعار', 'أبي أعرف الباقات والأسعار في المتجر'],
          ['طرق الدفع', 'كيف الدفع أونلاين؟'],
          ['أعمالكم', 'ورّني أعمالكم ومشاريعكم'],
          ['التواصل والمواعيد', 'مواعيد العمل وطريقة التواصل'],
        ];

    quickChips.forEach(([label, query]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.addEventListener('click', () => answerQuery(query));
      chipsBox.appendChild(btn);
    });

    const toggleConcierge = (forceState) => {
      const open = typeof forceState === 'boolean' ? forceState : !concierge.classList.contains('is-open');
      concierge.classList.toggle('is-open', open);
      dallahBtn.classList.toggle('is-open', open);
      dallahBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        triggerGreenCoffeePour();
        if (!initialized) {
          initialized = true;
          addMessage(
            'bot',
            isEn
              ? 'Welcome to Siffah! ☕ I just poured you a cup of Saudi green coffee. Ask me anything about our services, store packages, portfolio, or Riyadh studio.'
              : 'حيّاك الله في صِفّة! ☕ صبّينا لك فنجال قهوة سعودية خضراء تليق بك. اسألني عن أي شيء في الموقع: الخدمات، باقات المتجر والأسعار، أعمالنا، أو التواصل.',
            [{ label: isEn ? 'Browse Store ↗' : 'تصفّح متجر صِفّة ↗', href: storeUrl }]
          );
        }
      }
    };

    dallahBtn.addEventListener('click', () => toggleConcierge());
    closeBtn?.addEventListener('click', () => toggleConcierge(false));
    pourAgainBtn?.addEventListener('click', () => {
      triggerGreenCoffeePour();
      addMessage(
        'bot',
        isEn
          ? 'Another fresh cup of Saudi green coffee poured with warmth from Riyadh! ☕✨'
          : 'أبشر! فنجال قهوة سعودية خضراء ثاني بالعافية من قلب الرياض ☕✨'
      );
    });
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

  // 8. Second Animated Companion: Saudi Falcon (صقر صِفّة) gliding along left edge
  const falconBtn = document.getElementById('siffah-falcon-btn');
  const falconPop = document.getElementById('siffah-falcon-popover');
  const falconClose = document.getElementById('siffah-falcon-close');
  const falconTop = document.getElementById('siffah-falcon-top');
  const falconQuote = document.getElementById('siffah-falcon-quote');

  if (falconBtn && falconPop) {
    const isEnF = falconBtn.getAttribute('data-locale') === 'en';
    const quotes = isEnF
      ? [
          'Sharp vision & bold craft built to help your brand soar! Where shall we fly next?',
          'From Riyadh to the region — 30+ projects crafted with precision and soul.',
          'Need a fast creative launch? 47 ready services await in Siffah Store!',
        ]
      : [
          'رؤية حادّة وإبداع يحلّق بعلامتك فوق المنافسين! وين ودّك نطير بك الآن؟',
          'من قلب الرياض — أكثر من 30 مشروع حقيقي نُفّذ بدقّة وإبداع يليق بعلامتك.',
          'تبي انطلاقة سريعة لمشروعك؟ 47 خدمة وباقة جاهزة للطلب الفوري في متجر صِفّة!',
        ];
    let qIdx = 0;
    let swoopTimer = 0;
    let fTargetY = window.innerHeight * 0.24;
    let fCurrentY = fTargetY;
    let fRaf = 0;

    const updateFalconY = () => {
      const mobile = window.innerWidth <= 768;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const minY = mobile ? 94 : 120;
      // Keep well above bottom WhatsApp button on both mobile & desktop
      const maxY = mobile
        ? Math.max(minY + 40, window.innerHeight * 0.56)
        : Math.max(minY + 60, window.innerHeight - 175);
      // Graceful counter-wave glide along the left edge
      const wave = Math.sin(ratio * Math.PI * 2) * (mobile ? 10 : 18);
      fTargetY = Math.max(minY, Math.min(maxY, minY + (maxY - minY) * (0.08 + ratio * 0.84) + wave));
      if (!fRaf) fRaf = window.requestAnimationFrame(animateFalcon);
    };

    const animateFalcon = () => {
      fRaf = 0;
      const diff = fTargetY - fCurrentY;
      fCurrentY += diff * 0.12;
      if (Math.abs(diff) < 0.4) fCurrentY = fTargetY;
      const bank = Math.max(-10, Math.min(10, diff * 0.35));
      falconBtn.style.transform = `translate3d(0, ${fCurrentY.toFixed(1)}px, 0) rotate(${bank.toFixed(1)}deg)`;
      if (Math.abs(fTargetY - fCurrentY) >= 0.4) {
        fRaf = window.requestAnimationFrame(animateFalcon);
      }
    };

    updateFalconY();
    window.addEventListener('scroll', updateFalconY, { passive: true });
    window.addEventListener('resize', updateFalconY, { passive: true });

    const toggleFalcon = (forceState) => {
      const open = typeof forceState === 'boolean' ? forceState : !falconPop.classList.contains('is-open');
      falconPop.classList.toggle('is-open', open);
      falconBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        falconBtn.classList.remove('is-swooping');
        void falconBtn.offsetWidth;
        falconBtn.classList.add('is-swooping');
        window.clearTimeout(swoopTimer);
        swoopTimer = window.setTimeout(() => falconBtn.classList.remove('is-swooping'), 1100);
        if (falconQuote) {
          falconQuote.textContent = quotes[qIdx % quotes.length];
          qIdx++;
        }
      }
    };

    falconBtn.addEventListener('click', () => toggleFalcon());
    falconClose?.addEventListener('click', () => toggleFalcon(false));
    falconTop?.addEventListener('click', () => {
      toggleFalcon(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && falconPop.classList.contains('is-open')) {
        toggleFalcon(false);
      }
    });
  }
})();
