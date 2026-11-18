// Typing effect for hero section
const texts = [
  "Azzam Azhim Muntazhar",
  "psr354",
  "Cybersecurity Enthusiast",
  "CTF Player",
  "Penetration Tester",
  "Bug Hunter",
  "Web Developer"
];

let textIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typewriter = document.getElementById('typewriter');

function type() {
  const currentText = texts[textIndex];

  if (isDeleting) {
    typewriter.textContent = currentText.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typewriter.textContent = currentText.substring(0, charIndex + 1);
    charIndex++;
  }

  let typeSpeed = isDeleting ? 50 : 100;

  if (!isDeleting && charIndex === currentText.length) {
    typeSpeed = 2000; // Pause at end
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    textIndex = (textIndex + 1) % texts.length;
    typeSpeed = 500;
  }

  setTimeout(type, typeSpeed);
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let suppressExperienceAutoOpen = false;
let anchorScrollIdleTimer = null;
let anchorScrollMaxTimer = null;

function clearExperienceAutoOpenSuppression() {
  suppressExperienceAutoOpen = false;
  clearTimeout(anchorScrollIdleTimer);
  clearTimeout(anchorScrollMaxTimer);
}

function suspendExperienceAutoOpenForAnchor() {
  suppressExperienceAutoOpen = true;
  clearTimeout(anchorScrollIdleTimer);
  clearTimeout(anchorScrollMaxTimer);
  anchorScrollIdleTimer = setTimeout(clearExperienceAutoOpenSuppression, 260);
  anchorScrollMaxTimer = setTimeout(clearExperienceAutoOpenSuppression, 1200);
}

function initExperienceAutoExpand() {
  const detailsList = [...document.querySelectorAll('.experience-details')];
  if (!detailsList.length) return;

  const canAnimate = !prefersReducedMotion.matches;
  if (canAnimate) {
    document.documentElement.classList.add('experience-anim-ready');
  }

  const state = new WeakMap();

  const updateSummaryLabel = (details, expanded) => {
    const summary = details.querySelector('summary');
    if (!summary) return;
    const baseLabel =
      summary.dataset.labelBase ||
      summary.getAttribute('aria-label')?.replace(/^(Show|Hide)\s+/i, '') ||
      'experience details';
    summary.dataset.labelBase = baseLabel;
    const text = `${expanded ? 'Hide' : 'Show'} ${baseLabel}`;
    summary.setAttribute('aria-label', text);
    const srText = summary.querySelector('.sr-only');
    if (srText) srText.textContent = text;
  };

  const setExpanded = (details, expand) => {
    const entry = state.get(details);
    if (!entry) return;

    clearTimeout(entry.closeTimer);
    cancelAnimationFrame(entry.openFrame1);
    cancelAnimationFrame(entry.openFrame2);
    if (entry.onTransitionEnd && entry.panel) {
      entry.panel.removeEventListener('transitionend', entry.onTransitionEnd);
      entry.onTransitionEnd = null;
    }

    if (!canAnimate || !entry.panel) {
      details.open = expand;
      details.classList.toggle('is-expanded', expand);
      updateSummaryLabel(details, expand);
      return;
    }

    if (expand) {
      entry.animating = true;
      details.open = true;
      updateSummaryLabel(details, true);
      entry.openFrame1 = requestAnimationFrame(() => {
        entry.openFrame2 = requestAnimationFrame(() => {
          details.classList.add('is-expanded');
          entry.animating = false;
        });
      });
    } else {
      entry.animating = true;
      details.classList.remove('is-expanded');
      updateSummaryLabel(details, false);
      const finishClose = () => {
        if (!details.classList.contains('is-expanded')) {
          details.open = false;
        }
        entry.animating = false;
        clearTimeout(entry.closeTimer);
        if (entry.onTransitionEnd) {
          entry.panel.removeEventListener('transitionend', entry.onTransitionEnd);
          entry.onTransitionEnd = null;
        }
      };
      entry.onTransitionEnd = event => {
        if (event.target === entry.panel && event.propertyName === 'grid-template-rows') {
          finishClose();
        }
      };
      entry.panel.addEventListener('transitionend', entry.onTransitionEnd);
      entry.closeTimer = setTimeout(finishClose, 520);
    }
  };

  detailsList.forEach(details => {
    const summary = details.querySelector('summary');
    const panel = details.querySelector('.experience-details-panel');
    state.set(details, {
      panel,
      autoTriggered: false,
      userInteracted: false,
      animating: false,
      openFrame1: 0,
      openFrame2: 0,
      closeTimer: null,
      onTransitionEnd: null
    });

    if (details.open) {
      details.classList.add('is-expanded');
      updateSummaryLabel(details, true);
    } else {
      updateSummaryLabel(details, false);
    }

    if (summary) {
      summary.addEventListener('click', event => {
        const entry = state.get(details);
        entry.userInteracted = true;
        entry.autoTriggered = true;
        if (!canAnimate || !entry.panel) return;
        event.preventDefault();
        const isCurrentlyExpanded = details.open && details.classList.contains('is-expanded');
        setExpanded(details, !isCurrentlyExpanded);
      });
    }

    details.addEventListener('toggle', () => {
      const entry = state.get(details);
      if (!entry || entry.animating) return;
      if (details.open) {
        entry.autoTriggered = true;
        details.classList.add('is-expanded');
        updateSummaryLabel(details, true);
      } else {
        details.classList.remove('is-expanded');
        updateSummaryLabel(details, false);
      }
    });
  });

  if (prefersReducedMotion.matches) return;

  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  const checkAutoExpand = () => {
    const currentScrollY = window.scrollY;
    const scrollingDown = currentScrollY > lastScrollY + 2;
    lastScrollY = currentScrollY;

    if (suppressExperienceAutoOpen) {
      clearTimeout(anchorScrollIdleTimer);
      anchorScrollIdleTimer = setTimeout(clearExperienceAutoOpenSuppression, 200);
      scrollTicking = false;
      return;
    }

    if (!scrollingDown) {
      scrollTicking = false;
      return;
    }

    const triggerLine = window.innerHeight * 0.68;
    const minBottom = window.innerHeight * 0.2;

    detailsList.forEach(details => {
      const entry = state.get(details);
      if (!entry || entry.autoTriggered || entry.userInteracted || details.open) return;

      const card = details.closest('.experience-card') || details;
      const rect = card.getBoundingClientRect();
      if (rect.top <= triggerLine && rect.bottom >= minBottom) {
        entry.autoTriggered = true;
        setExpanded(details, true);
      }
    });

    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(checkAutoExpand);
  }, { passive: true });

  window.addEventListener('wheel', clearExperienceAutoOpenSuppression, { passive: true });
  window.addEventListener('touchstart', clearExperienceAutoOpenSuppression, { passive: true });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(
    'main .section-title, .about-photo, .about-copy, .experience-item, .achievement-card, .project-card, .competency-card, .toolchain-card, .practice-panel, .contact-intro, .contact-btn'
  );

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach(target => target.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('reveal-ready');
  targets.forEach((target, index) => {
    target.classList.add('scroll-reveal');
    target.style.setProperty('--reveal-delay', `${(index % 4) * 45}ms`);
    if (!target.classList.contains('section-title')) {
      target.style.setProperty('--reveal-x', `${index % 2 === 0 ? -16 : 16}px`);
    }
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  targets.forEach(target => observer.observe(target));
}

function initAchievementFilters() {
  const filters = document.querySelectorAll('.achievement-filter');
  const cards = document.querySelectorAll('.achievement-card[data-category]');

  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      const selectedCategory = filter.dataset.filter;

      filters.forEach(item => {
        const isActive = item === filter;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      cards.forEach(card => {
        card.hidden = selectedCategory !== 'all' && card.dataset.category !== selectedCategory;
      });
    });
  });
}

function initScrollProgress() {
  const track = document.createElement('div');
  const fill = document.createElement('div');
  const head = document.createElement('div');
  const label = document.createElement('div');
  const sections = [...document.querySelectorAll('main > section')];
  const nodes = sections.map(() => document.createElement('span'));
  track.className = 'scroll-progress';
  fill.className = 'scroll-progress-fill';
  head.className = 'scroll-progress-head';
  label.className = 'scroll-progress-label';
  nodes.forEach(node => node.className = 'scroll-progress-node');
  track.setAttribute('aria-hidden', 'true');
  track.append(fill, ...nodes, head, label);
  document.body.appendChild(track);

  let ticking = false;
  let sectionTops = [];
  let activeIndex = -1;

  const measureSections = () => {
    const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    sectionTops = sections.map(section => section.offsetTop);
    nodes.forEach((node, index) => {
      node.style.top = `${Math.min(sectionTops[index] / scrollable, 1) * 100}%`;
    });
  };

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    fill.style.transform = `scaleY(${ratio})`;
    const headOffset = ratio * track.clientHeight;
    head.style.transform = `translate(-50%, calc(${headOffset}px - 50%))`;
    label.style.top = `${Math.min(Math.max(ratio * 100, 2), 98)}%`;

    const focusPoint = window.scrollY + window.innerHeight * 0.4;
    let nextIndex = 0;
    sectionTops.forEach((top, index) => {
      if (top <= focusPoint) nextIndex = index;
    });

    if (nextIndex !== activeIndex) {
      activeIndex = nextIndex;
      nodes.forEach((node, index) => node.classList.toggle('is-active', index === activeIndex));
      label.textContent = sections[activeIndex]?.querySelector('.section-title')?.textContent || '';
      label.classList.add('is-visible');
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateProgress);
  }, { passive: true });

  window.addEventListener('resize', () => {
    measureSections();
    updateProgress();
  }, { passive: true });

  if ('ResizeObserver' in window) {
    const main = document.querySelector('main');
    if (main) {
      let mainResizeTicking = false;
      const resizeObserver = new ResizeObserver(() => {
        if (mainResizeTicking) return;
        mainResizeTicking = true;
        requestAnimationFrame(() => {
          measureSections();
          updateProgress();
          mainResizeTicking = false;
        });
      });
      resizeObserver.observe(main);
    }
  }

  measureSections();
  updateProgress();
}

function initCursorEffect() {
  if (
    prefersReducedMotion.matches ||
    !window.matchMedia('(pointer: fine)').matches ||
    window.matchMedia('(max-width: 680px)').matches
  ) return;

  const cursor = document.createElement('div');
  const canvas = document.createElement('canvas');
  const core = document.createElement('span');
  cursor.className = 'cursor-hud';
  canvas.className = 'cursor-canvas';
  core.className = 'cursor-hud-core';
  cursor.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 4; index++) {
    const corner = document.createElement('span');
    corner.className = 'cursor-corner';
    cursor.appendChild(corner);
  }
  cursor.appendChild(core);
  document.body.append(canvas, cursor);
  document.documentElement.classList.add('custom-cursor-active');

  const context = canvas.getContext('2d', { alpha: true, desynchronized: true });
  const trailStep = 8;
  const trailPointCount = 28;
  const trailLayers = [
    { reach: 0.22, width: 36, alpha: 0.25 },
    { reach: 0.38, width: 30, alpha: 0.26 },
    { reach: 0.54, width: 23, alpha: 0.28 },
    { reach: 0.69, width: 16, alpha: 0.31 },
    { reach: 0.83, width: 10, alpha: 0.37 },
    { reach: 0.94, width: 5.5, alpha: 0.45 },
    { reach: 1, width: 2, alpha: 0.66 }
  ];
  const trailPoints = Array.from({ length: trailPointCount }, () => ({ x: -100, y: -100 }));
  const history = [];
  let targetX = -100;
  let targetY = -100;
  let cursorX = -100;
  let cursorY = -100;
  let cursorFrame = null;
  let initialized = false;
  let lastMoveTime = 0;
  let lastFrameTime = performance.now();
  let trailOpacity = 0;

  const resizeCanvas = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(document.documentElement.clientWidth * pixelRatio);
    canvas.height = Math.round(window.innerHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = true;
  };

  const sampleTrail = now => {
    let historyIndex = history.length - 1;

    for (let index = 0; index < trailPointCount; index++) {
      const sampleTime = now - index * trailStep;
      while (historyIndex > 0 && history[historyIndex - 1].time > sampleTime) {
        historyIndex--;
      }

      const newer = history[historyIndex];
      const older = history[Math.max(historyIndex - 1, 0)];
      const duration = Math.max(newer.time - older.time, 1);
      const mix = Math.min(Math.max((newer.time - sampleTime) / duration, 0), 1);
      trailPoints[index].x = newer.x + (older.x - newer.x) * mix;
      trailPoints[index].y = newer.y + (older.y - newer.y) * mix;
    }
  };

  const traceCurve = count => {
    context.beginPath();
    context.moveTo(trailPoints[0].x, trailPoints[0].y);

    for (let index = 1; index < count - 1; index++) {
      const point = trailPoints[index];
      const next = trailPoints[index + 1];
      context.quadraticCurveTo(
        point.x,
        point.y,
        (point.x + next.x) * 0.5,
        (point.y + next.y) * 0.5
      );
    }

    const last = trailPoints[count - 1];
    context.lineTo(last.x, last.y);
  };

  const drawTrail = now => {
    context.clearRect(0, 0, document.documentElement.clientWidth, window.innerHeight);
    if (trailOpacity < 0.01) return;

    sampleTrail(now);
    const tail = trailPoints[trailPointCount - 1];
    const head = trailPoints[0];
    const gradient = context.createLinearGradient(tail.x, tail.y, head.x, head.y);
    gradient.addColorStop(0, 'rgba(29, 78, 216, 0)');
    gradient.addColorStop(0.3, 'rgba(37, 99, 235, 0.18)');
    gradient.addColorStop(0.58, 'rgba(88, 166, 255, 0.42)');
    gradient.addColorStop(0.8, 'rgba(129, 140, 248, 0.64)');
    gradient.addColorStop(1, 'rgba(34, 211, 238, 0.92)');

    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = gradient;
    trailLayers.forEach(layer => {
      const count = Math.max(2, Math.ceil(trailPointCount * layer.reach));
      traceCurve(count);
      context.lineWidth = layer.width;
      context.globalAlpha = layer.alpha * trailOpacity;
      context.stroke();
    });
    context.restore();
  };

  const renderCursor = now => {
    const deltaSeconds = Math.min(Math.max((now - lastFrameTime) / 1000, 1 / 240), 1 / 30);
    lastFrameTime = now;
    const headFollow = 1 - Math.exp(-58 * deltaSeconds);
    cursorX += (targetX - cursorX) * headFollow;
    cursorY += (targetY - cursorY) * headFollow;

    const latest = history[history.length - 1];
    if (!latest || now - latest.time >= 4 || Math.hypot(cursorX - latest.x, cursorY - latest.y) > 0.1) {
      history.push({ x: cursorX, y: cursorY, time: now });
    }
    while (history.length > 2 && history[1].time < now - trailStep * (trailPointCount + 8)) {
      history.shift();
    }

    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    const remainingDistance = Math.hypot(targetX - cursorX, targetY - cursorY);
    const targetOpacity = now - lastMoveTime < 105 || remainingDistance > 0.35 ? 1 : 0;
    const opacityRate = targetOpacity ? 18 : 7;
    trailOpacity += (targetOpacity - trailOpacity) * (1 - Math.exp(-opacityRate * deltaSeconds));
    drawTrail(now);

    if (remainingDistance > 0.04 || trailOpacity > 0.01) {
      cursorFrame = requestAnimationFrame(renderCursor);
    } else {
      canvas.classList.remove('is-visible');
      cursorFrame = null;
    }
  };

  window.addEventListener('pointermove', event => {
    const samples = event.getCoalescedEvents?.() || [event];
    const latestSample = samples[samples.length - 1];
    const now = performance.now();

    if (!initialized) {
      cursorX = latestSample.clientX;
      cursorY = latestSample.clientY;
      for (let index = trailPointCount - 1; index >= 0; index--) {
        history.push({ x: cursorX, y: cursorY, time: now - index * trailStep });
      }
      initialized = true;
    } else if (now - lastMoveTime > 180) {
      cursorX = latestSample.clientX;
      cursorY = latestSample.clientY;
      history.length = 0;
      for (let index = trailPointCount - 1; index >= 0; index--) {
        history.push({ x: cursorX, y: cursorY, time: now - index * trailStep });
      }
    }

    targetX = latestSample.clientX;
    targetY = latestSample.clientY;
    lastMoveTime = now;
    cursor.classList.add('is-visible');
    canvas.classList.add('is-visible');
    cursor.classList.toggle('is-interactive', Boolean(event.target.closest('a, button, summary')));
    if (!cursorFrame) {
      lastFrameTime = now;
      cursorFrame = requestAnimationFrame(renderCursor);
    }
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    lastMoveTime = 0;
    cursor.classList.remove('is-visible');
    canvas.classList.remove('is-visible');
  });

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();
}

// Start typing effect after page load
document.addEventListener('DOMContentLoaded', () => {
  type();
  initScrollReveal();
  initExperienceAutoExpand();
  initAchievementFilters();
  initScrollProgress();
  initCursorEffect();
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      if (href !== '#experience') {
        suspendExperienceAutoOpenForAnchor();
      }
      target.scrollIntoView({
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  });
});
