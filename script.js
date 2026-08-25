// ── STICKY NAV SCROLL EFFECT ──
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });

// ── ACTIVE NAV LINK ON SCROLL ──
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section, .hero');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.3 });
sections.forEach(sec => sectionObserver.observe(sec));

// ── MOBILE MENU TOGGLE ──
const navToggle = document.getElementById('navToggle');
const navLinksContainer = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinksContainer.classList.toggle('open');
});
navLinksContainer.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinksContainer.classList.remove('open');
  });
});

// ── FAQ ACCORDION ──
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// ── PROGRESS BAR ──
const prog = document.getElementById('prog');
window.addEventListener('scroll', () => {
  const maxScroll = document.body.scrollHeight - innerHeight;
  const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  prog.style.width = Math.min(pct, 100) + '%';
}, { passive: true });

// ── THEME TOGGLE WITH GA4 TRACKING ──
// Initial theme comes from inline <head> script (localStorage -> prefers-color-scheme -> dark)
const btn = document.getElementById('toggle');
let dark = document.documentElement.getAttribute('data-theme') !== 'light';
btn.textContent = dark ? '🌙' : '☀️';
btn.addEventListener('click', () => {
  dark = !dark;
  const mode = dark ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', mode);
  try { localStorage.setItem('theme', mode); } catch (e) { }
  btn.textContent = dark ? '🌙' : '☀️';
  if (typeof gtag === 'function') {
    gtag('event', 'theme_change', { 'theme': mode });
  }
});

// ── GA4 EVENT TRACKING ──
function trackClick(id, category, label) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'contact_click', {
          'event_category': category,
          'event_label': label,
          'contact_type': label,
          'destination_url': el.href || ''
        });
      }
    });
  }
}
trackClick('contact-phone', 'Contact', 'Phone');
trackClick('contact-email', 'Contact', 'Email');
trackClick('contact-linkedin', 'Contact', 'LinkedIn');
trackClick('contact-whatsapp', 'Contact', 'WhatsApp');

// ── CV DOWNLOAD GA4 TRACKING ──
['hero-cv', 'nav-cv', 'contact-cv'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'cv_download', {
          'event_category': 'Conversion',
          'event_label': 'CV Download',
          'source': id
        });
      }
    });
  }
});

// ── TAG CLICK TRACKING ──
document.querySelectorAll('.tag').forEach(tag => {
  tag.addEventListener('click', () => {
    const tagName = tag.textContent.trim();
    if (typeof gtag === 'function') {
      gtag('event', 'keyword_tag_click', {
        'event_category': 'Engagement',
        'event_label': tagName,
        'tag_name': tagName
      });
    }
  });
});

// ── SECTION ENGAGEMENT TRACKING ──
const trackedSections = new Set();
const engageObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const sectionHeader = entry.target.querySelector('.section-title') || entry.target.querySelector('.project-name') || entry.target.querySelector('.exp-role');
      const sectionName = sectionHeader ? sectionHeader.textContent.trim() : entry.target.tagName;
      if (sectionName && !trackedSections.has(sectionName)) {
        trackedSections.add(sectionName);
        if (typeof gtag === 'function') {
          gtag('event', 'section_view', {
            'event_category': 'Content Engagement',
            'section_name': sectionName
          });
        }
      }
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.section, .project-card, .exp-card, .faq-item').forEach(sec => engageObserver.observe(sec));

// ── REVEAL ON SCROLL ──
const revs = document.querySelectorAll('.reveal');
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      e.target.querySelectorAll('.skill-fill').forEach(b => {
        setTimeout(() => b.style.width = b.dataset.w + '%', 250);
      });
      obs.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });
revs.forEach((el, i) => {
  el.style.transitionDelay = Math.min(i * 0.05, 0.35) + 's';
  obs.observe(el);
});

// ── SMOOTH SCROLL FOR NAV LINKS ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── GITHUB STATS WIDGET (public REST API, no token) ──
(function () {
  const widget = document.getElementById('github-stats');
  if (!widget) return;

  let widgetViewed = false;
  const viewObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !widgetViewed) {
        widgetViewed = true;
        if (typeof gtag === 'function') {
          gtag('event', 'github_widget_view', { 'event_category': 'Engagement' });
        }
        loadStats();
        viewObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });
  viewObserver.observe(widget);

  function loadStats() {
    fetch('https://api.github.com/users/El-Consul')
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(user => {
        setText('github-repos', user.public_repos);
        setText('github-followers', user.followers);
        return fetch('https://api.github.com/users/El-Consul/repos?per_page=100&sort=updated').then(r => r.json()).then(repos => {
          let stars = 0;
          const langs = {};
          repos.forEach(repo => {
            stars += repo.stargazers_count || 0;
            if (repo.language) langs[repo.language] = (langs[repo.language] || 0) + 1;
          });
          setText('github-stars', stars);
          const top = Object.keys(langs).sort((a, b) => langs[b] - langs[a])[0];
          if (top) setText('github-lang', top);
        });
      })
      .catch(() => {
        ['github-repos', 'github-stars', 'github-followers', 'github-lang'].forEach(id => setText(id, '—'));
      });
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  const ghLink = document.getElementById('github-profile-link');
  if (ghLink) {
    ghLink.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'contact_click', {
          'event_category': 'Engagement',
          'event_label': 'GitHub Profile',
          'destination_url': ghLink.href
        });
      }
    });
  }
})();

// ── CASE STUDIES & TESTIMONIALS ENGAGEMENT TRACKING ──
(function () {
  const seen = new Set();
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !seen.has(e.target)) {
        seen.add(e.target);
        if (typeof gtag === 'function') {
          if (e.target.classList.contains('case-study')) {
            gtag('event', 'case_study_view', {
              'event_category': 'Content Engagement',
              'case_title': e.target.querySelector('.case-title')?.textContent.trim() || ''
            });
          } else if (e.target.classList.contains('testimonial-card')) {
            gtag('event', 'testimonial_view', {
              'event_category': 'Content Engagement',
              'author': e.target.querySelector('.author-name')?.textContent.trim() || ''
            });
          }
        }
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.case-study, .testimonial-card').forEach(el => obs.observe(el));
})();

// ── ROI CALCULATOR ──
(function () {
  const form = document.querySelector('.roi-form');
  if (!form) return;

  const AUTOMATION_COST = 1500;   // one-time investment assumption
  const AUTO_RESPONSE_H = 0.25;   // 15 minutes automated response

  const ids = ['response-time', 'team-size', 'monthly-volume', 'hourly-cost'];
  let gaTimer = null;
  let gaFired = 0;

  function parse(id) {
    const el = document.getElementById(id);
    const v = parseFloat(el && el.value);
    return isNaN(v) || v < 0 ? 0 : v;
  }

  function fmtMoney(n) {
    if (n >= 1000000) return '$' + (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return '$' + Math.round(n / 1000) + 'K';
    return '$' + Math.round(n);
  }

  function animateValue(id, target, formatter) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = parseFloat(el.dataset.v || '0');
    const t0 = performance.now();
    const dur = 400;
    el.dataset.v = target;
    function frame(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatter(start + (target - start) * eased);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function calc() {
    const rt = parse('response-time');
    const team = parse('team-size') || 1;
    const vol = parse('monthly-volume');
    const cost = parse('hourly-cost');

    // Hours saved per lead = (current response time - automated response time)
    // Automation handles the routing/triage share of the load (~70% of team capacity on this task)
    const hoursSaved = Math.max(0, (rt - AUTO_RESPONSE_H)) * vol * 0.7 * (1 / team) / 60;
    const monthly = hoursSaved * cost;
    const annual = monthly * 12;
    const payback = monthly > 0 ? AUTOMATION_COST / monthly : Infinity;

    animateValue('result-time', hoursSaved, v => Math.round(v).toLocaleString() + ' hrs');
    animateValue('result-cost', monthly, v => fmtMoney(v));
    animateValue('result-annual', annual, v => fmtMoney(v));
    const pb = document.getElementById('result-payback');
    if (pb) {
      pb.dataset.v = isFinite(payback) ? payback : 99;
      pb.textContent = isFinite(payback)
        ? (payback < 1 ? '< 1 month' : Math.round(payback) + ' months')
        : '—';
    }

    // GA4: throttle to 1 event / 10s
    clearTimeout(gaTimer);
    gaTimer = setTimeout(() => {
      if (typeof gtag === 'function' && Date.now() - gaFired > 10000) {
        gaFired = Date.now();
        gtag('event', 'roi_calculated', {
          'event_category': 'Conversion',
          'response_time_h': rt,
          'team_size': team,
          'monthly_volume': vol,
          'hourly_cost': cost,
          'annual_savings_usd': Math.round(annual)
        });
      }
    }, 1500);
  }

  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calc);
  });
  calc();
})();
