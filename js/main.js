/* ============================================================
   RexoCampus – Main JavaScript
   ============================================================ */

'use strict';

/* ── Utility: DOM helpers ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── 1. Mobile Menu Toggle ── */
function initMobileMenu() {
  const hamburger = $('.hamburger');
  const mobileMenu = $('.mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  $$('.mobile-menu__link', mobileMenu).forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

/* ── 2. Sticky Header ── */
function initStickyHeader() {
  const navbar = $('.navbar');
  if (!navbar) return;

  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    navbar.classList.toggle('scrolled', scrollY > 20);
    lastScroll = scrollY;
  }, { passive: true });
}

/* ── 3. Counter Animation ── */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target || el.textContent.replace(/[^0-9.]/g, ''));
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 2000;
  const steps = 60;
  const increment = target / steps;
  let current = 0;
  let step = 0;
  const isDecimal = target % 1 !== 0;

  el.classList.add('counting');
  const timer = setInterval(() => {
    step++;
    current = Math.min(step * increment, target);
    el.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
    if (step >= steps) {
      clearInterval(timer);
      el.textContent = prefix + (isDecimal ? target.toFixed(1) : target) + suffix;
    }
  }, duration / steps);
}

function initCounters() {
  const counters = $$('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        entry.target.classList.add('counted');
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ── 4. Scroll-triggered Animations ── */
function initScrollAnimations() {
  const els = $$('[data-animate]');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('animated');
        }, delay * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
}

/* ── 5. Smooth Scroll ── */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── 6. Active Nav Highlighting ── */
function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.navbar__link[href]');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = '#' + entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === id);
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => observer.observe(s));
}

/* ── 7. Tabs (generic) ── */
function initTabs() {
  $$('.tabs, .demo-tabs, .features-tabs').forEach(tabGroup => {
    const btns = $$('[data-tab]', tabGroup);
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        const container = tabGroup.closest('.tabs-wrapper, .demo-section, .features-tabs-section, section') || document;

        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        $$('.tab-panel, .demo-content, .features-panel', container).forEach(panel => {
          panel.classList.toggle('active', panel.dataset.panel === target);
        });
      });
    });
  });
}

/* ── 8. FAQ Accordion ── */
function initFAQ() {
  $$('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = btn.classList.contains('open');

      // Close others
      $$('.faq-question.open').forEach(q => {
        if (q !== btn) {
          q.classList.remove('open');
          q.closest('.faq-item').querySelector('.faq-answer').style.maxHeight = '0';
        }
      });

      btn.classList.toggle('open', !isOpen);
      answer.style.maxHeight = isOpen ? '0' : answer.scrollHeight + 'px';
    });
  });
}

/* ── 9. ROI Calculator ── */
function initROICalculator() {
  const calcForm = $('#roi-calculator-form');
  if (!calcForm) return;

  const fields = {
    students:     $('#input-students'),
    staff:        $('#input-staff'),
    adminHours:   $('#input-admin-hours'),
    avgSalary:    $('#input-avg-salary'),
  };

  const outputs = {
    hoursSaved:     $('#result-hours-saved'),
    costSavedINR:   $('#result-cost-saved-inr'),
    costSavedUSD:   $('#result-cost-saved-usd'),
    revenueIncrease:$('#result-revenue-increase'),
    roiPercent:     $('#result-roi-percent'),
    annualSaving:   $('#result-annual-saving'),
  };

  // Sync range ↔ number
  Object.keys(fields).forEach(key => {
    const el = fields[key];
    if (!el) return;
    const rangeEl = $(`#range-${key}`);
    if (!rangeEl) return;

    rangeEl.addEventListener('input', () => { el.value = rangeEl.value; calculate(); });
    el.addEventListener('input', () => { rangeEl.value = el.value; calculate(); });
  });

  function calculate() {
    const students   = parseInt(fields.students?.value   || 0);
    const staff      = parseInt(fields.staff?.value      || 0);
    const adminHours = parseInt(fields.adminHours?.value || 0);
    const avgSalary  = parseInt(fields.avgSalary?.value  || 0); // monthly ₹

    // Hours saved: 40% of admin hours across staff per month
    const hoursSaved = Math.round(adminHours * staff * 4 * 0.40);

    // Cost saved: hourly rate × hours saved
    const hourlyRate = avgSalary / 160;
    const costSavedINR = Math.round(hourlyRate * hoursSaved);
    const costSavedUSD = Math.round(costSavedINR / 83);

    // Revenue increase: 30% more admissions → assume ₹15,000 avg fee/student
    const avgFee = 15000;
    const additionalStudents = Math.round(students * 0.30 * 0.10); // 10% of 30% potential
    const revenueIncrease = additionalStudents * avgFee;

    // ROI
    const annualSaving = (costSavedINR + revenueIncrease) * 12;
    const estimatedCost = students < 500 ? 120000 : students < 2000 ? 240000 : 480000;
    const roi = estimatedCost > 0 ? Math.round(((annualSaving - estimatedCost) / estimatedCost) * 100) : 0;

    // Update DOM
    if (outputs.hoursSaved)      outputs.hoursSaved.textContent      = formatNum(hoursSaved) + ' hrs';
    if (outputs.costSavedINR)    outputs.costSavedINR.textContent    = '₹' + formatNum(costSavedINR);
    if (outputs.costSavedUSD)    outputs.costSavedUSD.textContent    = '$' + formatNum(costSavedUSD);
    if (outputs.revenueIncrease) outputs.revenueIncrease.textContent = '₹' + formatNum(revenueIncrease);
    if (outputs.roiPercent)      outputs.roiPercent.textContent      = roi + '%';
    if (outputs.annualSaving)    outputs.annualSaving.textContent    = '₹' + formatNum(annualSaving);
  }

  function formatNum(n) {
    if (n >= 10000000) return (n / 10000000).toFixed(1) + ' Cr';
    if (n >= 100000)   return (n / 100000).toFixed(1) + ' L';
    if (n >= 1000)     return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  }

  calculate(); // initial run
}

/* ── 10. Case Study "Read More" ── */
function initCaseStudyExpand() {
  $$('.cs-read-more').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.closest('.cs-card__body').querySelector('.cs-expanded');
      if (!expanded) return;
      const isOpen = expanded.classList.toggle('open');
      btn.innerHTML = isOpen
        ? '<i class="fa-solid fa-chevron-up"></i> Show Less'
        : '<i class="fa-solid fa-chevron-down"></i> Read Full Story';
    });
  });
}

/* ── 11. Case Study Filter ── */
function initCaseStudyFilter() {
  const filterBtns = $$('.filter-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      $$('.cs-card').forEach(card => {
        const type = card.dataset.type;
        card.style.display = (filter === 'all' || type === filter) ? '' : 'none';
      });
    });
  });
}

/* ── 12. Scroll-to-top button ── */
function initScrollTop() {
  const btn = $('.scroll-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── 13. Floating WhatsApp pulse ── */
function initWhatsApp() {
  const btn = $('.whatsapp-float');
  if (!btn) return;
  // Already styled via CSS; just ensure it opens correctly
  btn.addEventListener('click', () => {
    window.open('https://wa.me/919999999999?text=Hello%20RexoCampus%2C%20I%27d%20like%20to%20book%20a%20demo!', '_blank');
  });
}

/* ── 14. Demo Tab switcher ── */
function initDemoTabs() {
  const tabs = $$('.demo-tab');
  const contents = $$('.demo-content');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      contents.forEach(c => c.classList.toggle('active', c.dataset.content === target));
    });
  });
}

/* ── 15. Features Tab switcher ── */
function initFeaturesTabs() {
  const tabs = $$('.features-tab');
  const panels = $$('.features-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      panels.forEach(p => p.classList.toggle('active', p.dataset.panel === target));
    });
  });
}

/* ── 16. Navbar dropdown on mobile (touch) ── */
function initDropdowns() {
  $$('.navbar__dropdown').forEach(dropdown => {
    const trigger = dropdown.querySelector('.navbar__link');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      if (window.innerWidth < 768) {
        e.preventDefault();
        dropdown.classList.toggle('open');
      }
    });
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initStickyHeader();
  initCounters();
  initScrollAnimations();
  initSmoothScroll();
  initActiveNav();
  initTabs();
  initFAQ();
  initROICalculator();
  initCaseStudyExpand();
  initCaseStudyFilter();
  initScrollTop();
  initWhatsApp();
  initDemoTabs();
  initFeaturesTabs();
  initDropdowns();
});
