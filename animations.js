document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  // ── Custom cursor ────────────────────────────────────────────────
  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;top:0;left:0;width:10px;height:10px;border-radius:50%;background:#1c1b19;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference;transition:width .18s,height .18s;will-change:left,top;';
  const ring = document.createElement('div');
  ring.style.cssText = 'position:fixed;top:0;left:0;width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(28,27,25,0.35);pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .22s,height .22s,border-color .2s;will-change:left,top;';
  document.body.append(dot, ring);

  let mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  (function tick() {
    rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(tick);
  })();

  const cursorEnter = () => { dot.style.width = '5px'; dot.style.height = '5px'; ring.style.width = '58px'; ring.style.height = '58px'; ring.style.borderColor = 'rgba(209,42,28,0.5)'; };
  const cursorLeave = () => { dot.style.width = '10px'; dot.style.height = '10px'; ring.style.width = '38px'; ring.style.height = '38px'; ring.style.borderColor = 'rgba(28,27,25,0.35)'; };
  document.querySelectorAll('a, button, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', cursorEnter);
    el.addEventListener('mouseleave', cursorLeave);
  });

  // ── Scroll progress bar ──────────────────────────────────────────
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:2px;background:#d12a1c;z-index:9999;width:0;pointer-events:none;transform-origin:left;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    bar.style.width = (window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100) + '%';
  }, { passive: true });

  // ── Load: logo + nav + hero ──────────────────────────────────────
  gsap.set('.nav-link', { x: 14, opacity: 0 });
  gsap.set('[data-hero]', { opacity: 0, y: 22 });
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('#logo',       { opacity: 1, duration: 0.6 }, 0)
    .to('.nav-link',   { opacity: 1, x: 0, duration: 0.5, stagger: 0.07 }, 0.15)
    .to('[data-hero]', { opacity: 1, y: 0, duration: 0.85, stagger: 0.13, clearProps: 'transform' }, 0.35);

  // ── Section labels: text scramble ────────────────────────────────
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·—·';
  gsap.utils.toArray('[data-label]').forEach(el => {
    const original = el.textContent;
    el.style.opacity = '0';
    new IntersectionObserver(([entry], obs) => {
      if (!entry.isIntersecting) return;
      el.style.opacity = '1';
      let iter = 0;
      const iv = setInterval(() => {
        el.textContent = original.split('').map((ch, i) => {
          if (i < Math.floor(iter)) return original[i];
          if (ch === ' ') return ' ';
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        }).join('');
        iter += 0.55;
        if (iter > original.length) { el.textContent = original; clearInterval(iv); }
      }, 28);
      obs.disconnect();
    }, { threshold: 0.5 }).observe(el);
  });

  // ── Scroll fade-up ───────────────────────────────────────────────
  gsap.utils.toArray('[data-fade]').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 87%', once: true } }
    );
  });

  // ── Stagger grid / list children ────────────────────────────────
  gsap.utils.toArray('[data-stagger]').forEach(container => {
    const children = gsap.utils.toArray('[data-stagger-child]', container);
    gsap.fromTo(children,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out', stagger: 0.1, clearProps: 'transform',
        scrollTrigger: { trigger: container, start: 'top 82%', once: true } }
    );
  });

  // ── Divider lines ────────────────────────────────────────────────
  gsap.utils.toArray('[data-line]').forEach(el => {
    gsap.fromTo(el,
      { scaleX: 0, transformOrigin: 'left center' },
      { scaleX: 1, duration: 1.1, ease: 'power3.inOut',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
    );
  });

  // ── Journal entries: slide in from left ──────────────────────────
  gsap.utils.toArray('.entry').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: -40 },
      { opacity: 1, x: 0, duration: 0.7, ease: 'power2.out', clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true } }
    );
  });

  // ── Magnetic buttons ─────────────────────────────────────────────
  gsap.utils.toArray('[data-magnetic]').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    });
  });

  // ── Card hover lift ──────────────────────────────────────────────
  gsap.utils.toArray('[data-card-hover]').forEach(card => {
    const img = card.querySelector('div[style*="background"]');
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { y: -10, duration: 0.35, ease: 'power2.out' });
      if (img) gsap.to(img, { scale: 1.03, duration: 0.4, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { y: 0, duration: 0.5, ease: 'power2.out' });
      if (img) gsap.to(img, { scale: 1, duration: 0.5, ease: 'power2.out' });
    });
  });

  // ── Hero parallax ────────────────────────────────────────────────
  const heroParallax = document.querySelector('[data-parallax]');
  if (heroParallax) {
    gsap.to(heroParallax, {
      y: -50,
      ease: 'none',
      scrollTrigger: { trigger: heroParallax, start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // ── Home only: horizontal scroll for mission cards ───────────────
  const cardsTrack = document.getElementById('cards-track');
  if (cardsTrack) {
    const getOverflow = () => cardsTrack.scrollWidth - window.innerWidth;
    gsap.to(cardsTrack, {
      x: () => -getOverflow(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#mission',
        start: 'center center',
        pin: true,
        scrub: 1.2,
        end: () => `+=${getOverflow()}`,
        invalidateOnRefresh: true,
      }
    });
  }
});
