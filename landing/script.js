// ===== GSAP & ScrollTrigger =====
gsap.registerPlugin(ScrollTrigger);

// ===== Loader =====
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  const progress = loader?.querySelector('.loader-progress');
  
  gsap.to(progress, { width: '100%', duration: 1.2, ease: 'power2.out' });
  
  gsap.delayedCall(1.5, () => {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut',
      onComplete: () => {
        loader.classList.add('hidden');
        document.body.classList.add('loaded');
        initAnimations();
      }
    });
  });
});

function initAnimations() {
  // ===== Kinetic Typography: Hero title =====
  const words = document.querySelectorAll('.hero-title .word');
  gsap.to(words, {
    y: 0,
    opacity: 1,
    duration: 1,
    stagger: 0.08,
    ease: 'power3.out',
    delay: 0.2
  });

  gsap.to('.hero-sub', { y: 0, opacity: 1, duration: 0.8, delay: 0.8, ease: 'power2.out' });
  gsap.to('.hero-cta', { y: 0, opacity: 1, duration: 0.6, delay: 1, ease: 'power2.out' });
  gsap.to('.hero-note', { opacity: 1, duration: 0.5, delay: 1.2 });

  // ===== Parallax =====
  document.querySelectorAll('.parallax-layer').forEach(layer => {
    const speed = parseFloat(layer.dataset.speed) || 0.3;
    gsap.to(layer, {
      y: () => window.innerHeight * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: layer.closest('section, .header'),
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  // ===== Scrollytelling: Narrative blocks =====
  gsap.utils.toArray('[data-scroll-block]').forEach(block => {
    gsap.to(block, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: block,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  // ===== Stat counter animation =====
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = parseInt(el.dataset.count);
    const obj = { val: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => {
        gsap.to(obj, {
          val: end,
          duration: 1.5,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(obj.val); }
        });
      }
    });
  });

  // ===== Horizontal scroll (desktop only) =====
  const track = document.querySelector('.horizontal-track');
  if (track && window.innerWidth > 768) {
    const trackWidth = track.scrollWidth - window.innerWidth;
    if (trackWidth > 0) {
      gsap.to(track, {
        x: -trackWidth,
        ease: 'none',
        scrollTrigger: {
          trigger: '.horizontal-section',
          start: 'top top',
          end: () => `+=${trackWidth}`,
          scrub: 1,
          pin: true
        }
      });
    }
  }

  // ===== Feature cards: stagger on scroll =====
  gsap.utils.toArray('[data-feature-card]').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 60,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        toggleActions: 'play none none reverse'
      },
      delay: i * 0.05
    });
  });

  // ===== Download section =====
  gsap.to('.download-title', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.download', start: 'top 70%' }
  });
  gsap.to('.download-desc', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    delay: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.download', start: 'top 70%' }
  });
  gsap.to('.download-btn', {
    opacity: 1,
    y: 0,
    duration: 0.8,
    delay: 0.2,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.download', start: 'top 70%' }
  });
}

// ===== Cursor glow (desktop) =====
const cursorGlow = document.getElementById('cursorGlow');
let mouseX = 0, mouseY = 0;
let glowX = 0, glowY = 0;

if (window.matchMedia('(pointer: fine)').matches && cursorGlow) {
  document.body.classList.add('cursor-active');
  
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateGlow() {
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top = glowY + 'px';
    requestAnimationFrame(animateGlow);
  }
  animateGlow();
}

// ===== Smooth scroll for anchors =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  });
});
