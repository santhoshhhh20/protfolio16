/**
 * Portfolio Controller — Praveena S
 * - Hydrates all sections from window.SITE_DATA
 * - FadeIn IntersectionObserver (delay, x, y, duration)
 * - Scroll-driven 2-row Marquee
 * - Per-character scroll-driven AnimatedText opacity (0.22 -> 1)
 * - Sticky-stacking scaling Project cards
 * - Accessible Contact form & Copy Email
 */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isValidUrl(value) {
    if (typeof value !== 'string') return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed === '#') return false;
    if (/^(?:\/\/\s*)?TODO\b/i.test(trimmed)) return false;
    return !/^(?:javascript|vbscript|data):/i.test(trimmed);
  }

  function normalizeEmail(value) {
    if (typeof value !== 'string') return '';
    var trimmed = value.trim().replace(/^mailto:/i, '').trim();
    if (!trimmed || trimmed === '#' || /^(?:\/\/\s*)?TODO\b/i.test(trimmed)) return '';
    return trimmed.indexOf('@') !== -1 ? trimmed : '';
  }

  /* ------------------------------------------------------------------------
     1. Hydrate Sections from window.SITE_DATA
     ------------------------------------------------------------------------ */
  function renderNavAndHero(data) {
    if (!data) return;

    if (data.pageTitle) {
      document.title = data.pageTitle;
    }

    var navEl = document.querySelector('[data-nav-list]');
    if (navEl && Array.isArray(data.nav)) {
      navEl.textContent = '';
      data.nav.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'hero-nav__link';
        a.setAttribute('href', item.href);
        a.textContent = item.label;
        navEl.appendChild(a);
      });
    }

    if (data.hero) {
      var h1 = document.querySelector('[data-hero-heading]');
      if (h1 && data.hero.heading) {
        h1.textContent = data.hero.heading;
      }

      var tagline = document.querySelector('[data-hero-tagline]');
      if (tagline && data.hero.tagline) {
        tagline.textContent = data.hero.tagline;
      }

      var cta = document.querySelector('[data-hero-cta]');
      if (cta && data.hero.ctaLabel) {
        cta.textContent = data.hero.ctaLabel;
        if (data.hero.ctaHref) cta.setAttribute('href', data.hero.ctaHref);
      }
    }
  }

  function renderMarquee(data) {
    var row1 = document.getElementById('marquee-row-1');
    var row2 = document.getElementById('marquee-row-2');
    if (!row1 || !row2) return;

    var images = data && Array.isArray(data.marqueeImages) ? data.marqueeImages : [];
    if (!images.length) return;

    var firstRowSrc = images.slice(0, 11);
    var secondRowSrc = images.slice(11);

    function populateRow(container, list) {
      container.textContent = '';
      // Tripled for seamless scroll coverage
      var tripled = list.concat(list, list);
      tripled.forEach(function (url) {
        var img = document.createElement('img');
        img.className = 'marquee-tile';
        img.setAttribute('src', url);
        img.setAttribute('alt', '');
        img.setAttribute('loading', 'lazy');
        img.setAttribute('width', '420');
        img.setAttribute('height', '270');
        img.addEventListener('error', function () {
          img.removeAttribute('src');
        });
        container.appendChild(img);
      });
    }

    populateRow(row1, firstRowSrc);
    populateRow(row2, secondRowSrc);
  }

  function renderAbout(data) {
    if (!data || !data.about) return;
    var about = data.about;

    var headingEl = document.querySelector('[data-about-heading]');
    if (headingEl && about.heading) {
      headingEl.textContent = about.heading;
    }

    var ctaEl = document.querySelector('[data-about-cta]');
    if (ctaEl && about.ctaLabel) {
      ctaEl.textContent = about.ctaLabel;
      if (about.ctaHref) ctaEl.setAttribute('href', about.ctaHref);
    }

    var textEl = document.getElementById('animated-about-text');
    var copyText = about.animatedText || (Array.isArray(about.paragraphs) ? about.paragraphs.join(' ') : '');
    if (textEl && copyText) {
      textEl.textContent = '';
      textEl.setAttribute('aria-label', copyText);

      var chars = Array.from(copyText);
      chars.forEach(function (ch) {
        if (ch === ' ') {
          textEl.appendChild(document.createTextNode(' '));
          return;
        }
        var vis = document.createElement('span');
        vis.className = 'char-vis';
        vis.setAttribute('aria-hidden', 'true');
        vis.textContent = ch;
        textEl.appendChild(vis);
      });
    }
  }

  function renderSkills(data) {
    if (!data || !data.skillsSection) return;
    var sec = data.skillsSection;

    var headingEl = document.querySelector('[data-skills-heading]');
    if (headingEl && sec.heading) {
      headingEl.textContent = sec.heading;
    }

    var listEl = document.querySelector('[data-skills-list]');
    if (!listEl || !Array.isArray(sec.items)) return;

    listEl.textContent = '';
    sec.items.forEach(function (item, idx) {
      var li = document.createElement('li');
      li.className = 'service-item';
      li.setAttribute('data-fade', '');
      li.setAttribute('data-delay', String(idx * 0.1));
      li.setAttribute('data-y', '30');

      var num = document.createElement('span');
      num.className = 'service-item__num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = item.number || String(idx + 1 < 10 ? '0' + (idx + 1) : idx + 1);

      var body = document.createElement('div');
      body.className = 'service-item__body';

      var title = document.createElement('h3');
      title.className = 'service-item__title';
      title.textContent = item.title || '';

      var desc = document.createElement('p');
      desc.className = 'service-item__desc';
      desc.textContent = item.description || '';

      body.appendChild(title);
      body.appendChild(desc);
      li.appendChild(num);
      li.appendChild(body);
      listEl.appendChild(li);
    });
  }

  function renderProjects(data) {
    if (!data) return;

    var headingEl = document.querySelector('[data-projects-heading]');
    if (headingEl && data.projectsSection && data.projectsSection.heading) {
      headingEl.textContent = data.projectsSection.heading;
    }

    var stack = document.getElementById('projects-stack');
    if (!stack) return;

    var projects = Array.isArray(data.projects) ? data.projects : [];
    stack.textContent = '';

    projects.forEach(function (project, idx) {
      var slot = document.createElement('div');
      slot.className = 'project-slot';
      slot.setAttribute('data-project-slot', '');
      slot.setAttribute('data-index', String(idx));

      var card = document.createElement('article');
      card.className = 'project-card';
      card.style.setProperty('--card-offset', idx * 28 + 'px');

      var top = document.createElement('div');
      top.className = 'project-card__top';

      var meta = document.createElement('div');
      meta.className = 'project-card__meta';

      var num = document.createElement('span');
      num.className = 'project-card__num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = project.number || String(idx + 1 < 10 ? '0' + (idx + 1) : idx + 1);

      var titles = document.createElement('div');
      titles.className = 'project-card__titles';

      var cat = document.createElement('span');
      cat.className = 'project-card__cat';
      cat.textContent = project.category || 'Project';

      var h3 = document.createElement('h3');
      h3.className = 'project-card__title';
      h3.textContent = project.title || 'Untitled Project';

      titles.appendChild(cat);
      titles.appendChild(h3);
      meta.appendChild(num);
      meta.appendChild(titles);
      top.appendChild(meta);

      if (isValidUrl(project.liveUrl)) {
        var btn = document.createElement('a');
        btn.className = 'live-project-btn';
        btn.setAttribute('href', project.liveUrl.trim());
        btn.setAttribute('target', '_blank');
        btn.setAttribute('rel', 'noopener noreferrer');
        btn.textContent = project.buttonLabel || 'Live Project';
        var sr = document.createElement('span');
        sr.className = 'visually-hidden';
        sr.textContent = ' (opens in a new tab)';
        btn.appendChild(sr);
        top.appendChild(btn);
      } else {
        var soon = document.createElement('span');
        soon.className = 'live-project-btn live-project-btn--soon';
        soon.textContent = 'Coming Soon';
        top.appendChild(soon);
      }

      card.appendChild(top);

      var imgs = Array.isArray(project.images) ? project.images : [];
      if (imgs.length >= 3) {
        var gallery = document.createElement('div');
        gallery.className = 'project-card__gallery';

        var colLeft = document.createElement('div');
        colLeft.className = 'project-card__col-left';

        var wrap1 = document.createElement('div');
        wrap1.className = 'project-card__img-wrap project-card__img-wrap--sm';
        var img1 = document.createElement('img');
        img1.className = 'project-card__img';
        img1.setAttribute('src', imgs[0]);
        img1.setAttribute('alt', (project.title || 'Project') + ' preview 1');
        img1.setAttribute('loading', 'lazy');
        wrap1.appendChild(img1);

        var wrap2 = document.createElement('div');
        wrap2.className = 'project-card__img-wrap project-card__img-wrap--md';
        var img2 = document.createElement('img');
        img2.className = 'project-card__img';
        img2.setAttribute('src', imgs[1]);
        img2.setAttribute('alt', (project.title || 'Project') + ' preview 2');
        img2.setAttribute('loading', 'lazy');
        wrap2.appendChild(img2);

        colLeft.appendChild(wrap1);
        colLeft.appendChild(wrap2);

        var wrap3 = document.createElement('div');
        wrap3.className = 'project-card__img-wrap project-card__img-wrap--lg';
        var img3 = document.createElement('img');
        img3.className = 'project-card__img';
        img3.setAttribute('src', imgs[2]);
        img3.setAttribute('alt', (project.title || 'Project') + ' preview 3');
        img3.setAttribute('loading', 'lazy');
        wrap3.appendChild(img3);

        gallery.appendChild(colLeft);
        gallery.appendChild(wrap3);
        card.appendChild(gallery);
      }

      slot.appendChild(card);
      stack.appendChild(slot);
    });
  }

  /* ------------------------------------------------------------------------
     2. FadeIn Animations
     ------------------------------------------------------------------------ */
  function initFadeIns() {
    var nodes = document.querySelectorAll('[data-fade]');
    if (!nodes.length) return;

    nodes.forEach(function (el) {
      var delay = el.getAttribute('data-delay');
      var duration = el.getAttribute('data-duration');
      var x = el.getAttribute('data-x');
      var y = el.getAttribute('data-y');
      if (delay !== null) el.style.setProperty('--fade-delay', delay + 's');
      if (duration !== null) el.style.setProperty('--fade-duration', duration + 's');
      if (x !== null) el.style.setProperty('--fade-x', x + 'px');
      if (y !== null) el.style.setProperty('--fade-y', y + 'px');
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (el) {
        el.classList.add('is-inview');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0
      }
    );

    nodes.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Driven Animations (Marquee, AnimatedText, Sticky Cards)
     ------------------------------------------------------------------------ */
  function initScrollEffects() {
    var marqueeSection = document.getElementById('marquee');
    var row1 = document.getElementById('marquee-row-1');
    var row2 = document.getElementById('marquee-row-2');

    var aboutText = document.getElementById('animated-about-text');
    var charVisNodes = aboutText ? Array.prototype.slice.call(aboutText.querySelectorAll('.char-vis')) : [];

    var projectSlots = Array.prototype.slice.call(document.querySelectorAll('[data-project-slot]'));
    var totalCards = projectSlots.length;

    if (prefersReducedMotion) {
      charVisNodes.forEach(function (span) {
        span.style.setProperty('--char-op', '1');
      });
      return;
    }

    var ticking = false;

    function updateScrollAnimations() {
      var scrollY = window.scrollY;
      var winH = window.innerHeight;

      // A. Marquee horizontal scroll
      if (marqueeSection && row1 && row2) {
        var rectM = marqueeSection.getBoundingClientRect();
        var sectionTop = scrollY + rectM.top;
        var offset = (scrollY - sectionTop + winH) * 0.3;
        row1.style.transform = 'translate3d(calc(-33.333% + ' + (offset - 200).toFixed(2) + 'px), 0, 0)';
        row2.style.transform = 'translate3d(calc(-33.333% + ' + (-(offset - 200)).toFixed(2) + 'px), 0, 0)';
      }

      // B. About character-by-character scroll opacity (0.2 -> 1)
      if (aboutText && charVisNodes.length) {
        var rectA = aboutText.getBoundingClientRect();
        var totalTravel = rectA.height + winH * 0.6;
        var progress = totalTravel > 0 ? (winH * 0.8 - rectA.top) / totalTravel : 1;
        progress = Math.max(0, Math.min(1, progress));

        var totalChars = charVisNodes.length;
        for (var i = 0; i < totalChars; i++) {
          var start = i / totalChars - 0.1;
          var end = i / totalChars + 0.05;
          var charProg = (progress - start) / (end - start);
          charProg = Math.max(0, Math.min(1, charProg));
          var opacity = 0.2 + charProg * 0.8;
          charVisNodes[i].style.setProperty('--char-op', opacity.toFixed(3));
        }
      }

      // C. Sticky-stacking project cards scale down smoothly
      if (totalCards > 1) {
        projectSlots.forEach(function (slot, idx) {
          var card = slot.querySelector('.project-card');
          if (!card) return;
          var targetScale = 1 - (totalCards - 1 - idx) * 0.03;
          var rectS = slot.getBoundingClientRect();
          var stickyTop = (window.innerWidth >= 768 ? 128 : 96) + idx * 28;
          var slotTravel = Math.max(1, slot.offsetHeight * 0.8);
          var p = Math.max(0, Math.min(1, (stickyTop - rectS.top) / slotTravel));
          var scale = 1 - p * (1 - targetScale);
          card.style.setProperty('--card-scale', scale.toFixed(4));
        });
      }

      ticking = false;
    }

    updateScrollAnimations();

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollAnimations);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollAnimations);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Contact & Footer Hydration + Validation
     ------------------------------------------------------------------------ */
  function renderContactAndFooter(data) {
    var safeData = data || {};
    var meta = safeData.contactSection || {};
    var contact = safeData.contact || {};

    var headingEl = document.querySelector('[data-contact-heading]');
    if (headingEl && meta.heading) headingEl.textContent = meta.heading;

    var introEl = document.querySelector('[data-contact-intro]');
    if (introEl && meta.intro) introEl.textContent = meta.intro;

    var email = normalizeEmail(contact.email);
    var githubUrl = isValidUrl(contact.github) ? contact.github.trim() : '';
    var linkedinUrl = isValidUrl(contact.linkedin) ? contact.linkedin.trim() : '';

    var channelsEl = document.querySelector('[data-contact-channels]');
    var emailWrap = document.querySelector('[data-contact-email-wrap]');
    var emailLink = document.querySelector('[data-contact-email-link]');
    var copyBtn = document.querySelector('[data-copy-email]');
    var copyStatus = document.getElementById('copy-email-status');

    if (emailWrap && emailLink) {
      if (email) {
        emailLink.textContent = email;
        emailLink.setAttribute('href', 'mailto:' + email);
        emailWrap.hidden = false;
      } else {
        emailWrap.hidden = true;
      }
    }

    if (copyBtn && email) {
      var copyTimer = null;
      copyBtn.addEventListener('click', function () {
        function onCopySuccess() {
          copyBtn.textContent = 'Copied';
          if (copyStatus) copyStatus.textContent = 'Copied email address to clipboard.';
          if (copyTimer) window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyBtn.textContent = 'Copy email';
            if (copyStatus) copyStatus.textContent = '';
          }, 2200);
        }

        function fallbackCopy(text) {
          try {
            var temp = document.createElement('textarea');
            temp.value = text;
            temp.setAttribute('readonly', '');
            temp.className = 'visually-hidden';
            document.body.appendChild(temp);
            temp.select();
            var copied = document.execCommand('copy');
            document.body.removeChild(temp);
            if (copied) onCopySuccess();
          } catch (err) {
            if (copyStatus) copyStatus.textContent = 'Use the email link above.';
          }
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(email).then(onCopySuccess, function () {
            fallbackCopy(email);
          });
        } else {
          fallbackCopy(email);
        }
      });
    }

    var contactSocials = document.querySelector('[data-contact-socials]');
    var cGitWrap = document.querySelector('[data-contact-github-wrap]');
    var cGitLink = document.querySelector('[data-contact-github-link]');
    var cInWrap = document.querySelector('[data-contact-linkedin-wrap]');
    var cInLink = document.querySelector('[data-contact-linkedin-link]');

    if (cGitWrap && cGitLink) {
      if (githubUrl) {
        cGitLink.setAttribute('href', githubUrl);
        cGitWrap.hidden = false;
      } else {
        cGitWrap.hidden = true;
      }
    }

    if (cInWrap && cInLink) {
      if (linkedinUrl) {
        cInLink.setAttribute('href', linkedinUrl);
        cInWrap.hidden = false;
      } else {
        cInWrap.hidden = true;
      }
    }

    if (contactSocials) contactSocials.hidden = !(githubUrl || linkedinUrl);
    if (channelsEl) channelsEl.hidden = !(email || githubUrl || linkedinUrl);

    var fSocials = document.querySelector('[data-footer-socials]');
    var fGitWrap = document.querySelector('[data-footer-github-wrap]');
    var fGitLink = document.querySelector('[data-footer-github-link]');
    var fInWrap = document.querySelector('[data-footer-linkedin-wrap]');
    var fInLink = document.querySelector('[data-footer-linkedin-link]');

    if (fGitWrap && fGitLink) {
      if (githubUrl) {
        fGitLink.setAttribute('href', githubUrl);
        fGitWrap.hidden = false;
      } else {
        fGitWrap.hidden = true;
      }
    }

    if (fInWrap && fInLink) {
      if (linkedinUrl) {
        fInLink.setAttribute('href', linkedinUrl);
        fInWrap.hidden = false;
      } else {
        fInWrap.hidden = true;
      }
    }

    if (fSocials) fSocials.hidden = !(githubUrl || linkedinUrl);
  }

  function initContactForm(data) {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var nameInput = document.getElementById('contact-name');
    var emailInput = document.getElementById('contact-email');
    var messageInput = document.getElementById('contact-message');
    var honeypotInput = document.getElementById('contact-company');
    var submitBtn = document.getElementById('contact-submit');
    var submitLabel = submitBtn ? submitBtn.querySelector('[data-submit-label]') : null;
    var statusEl = document.getElementById('contact-form-status');
    if (!nameInput || !emailInput || !messageInput || !submitBtn) return;

    form.noValidate = true;

    var contact = (data && data.contact) || {};
    var formEndpoint = isValidUrl(contact.formEndpoint) ? contact.formEndpoint.trim() : '';
    var fallbackEmail = normalizeEmail(contact.email);
    var isSubmitting = false;

    var fields = [
      {
        el: nameInput,
        errorEl: document.getElementById('contact-name-error'),
        messages: {
          valueMissing: 'Please enter your name.',
          tooShort: 'Please enter at least 2 characters.'
        }
      },
      {
        el: emailInput,
        errorEl: document.getElementById('contact-email-error'),
        messages: {
          valueMissing: 'Please enter your email address.',
          typeMismatch: 'Please enter a valid email address.'
        }
      },
      {
        el: messageInput,
        errorEl: document.getElementById('contact-message-error'),
        messages: {
          valueMissing: 'Please enter a short message.',
          tooShort: 'Please write at least 10 characters.'
        }
      }
    ];

    function validateField(field) {
      var el = field.el;
      var trimmed = el.value.trim();
      var errorMsg = '';

      if (!trimmed) {
        errorMsg = field.messages.valueMissing;
      } else if (el.validity.typeMismatch && field.messages.typeMismatch) {
        errorMsg = field.messages.typeMismatch;
      } else if (
        (el.validity.tooShort || (el.minLength > 0 && trimmed.length < el.minLength)) &&
        field.messages.tooShort
      ) {
        errorMsg = field.messages.tooShort;
      }

      if (errorMsg) {
        el.setAttribute('aria-invalid', 'true');
        el.classList.add('is-invalid');
        if (field.errorEl) field.errorEl.textContent = errorMsg;
        return false;
      }

      el.setAttribute('aria-invalid', 'false');
      el.classList.remove('is-invalid');
      if (field.errorEl) field.errorEl.textContent = '';
      return true;
    }

    function setFormStatus(message, state) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.remove('is-success', 'is-error');
      if (state) statusEl.classList.add('is-' + state);
    }

    function setLoading(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      submitBtn.setAttribute('aria-busy', String(loading));
      if (submitLabel) {
        submitLabel.textContent = loading ? 'Sending...' : 'Send Message';
      }
    }

    fields.forEach(function (field) {
      field.el.addEventListener('blur', function () {
        validateField(field);
      });
      field.el.addEventListener('input', function () {
        if (field.el.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      if (honeypotInput && honeypotInput.value.trim() !== '') {
        form.reset();
        setFormStatus('Thank you for reaching out.', 'success');
        return;
      }

      setFormStatus('', '');

      var firstInvalid = null;
      var allValid = true;
      fields.forEach(function (field) {
        var valid = validateField(field);
        if (!valid && !firstInvalid) firstInvalid = field.el;
        allValid = allValid && valid;
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        setFormStatus('Please fix the highlighted fields before sending.', 'error');
        return;
      }

      var payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
      };

      if (formEndpoint) {
        setLoading(true);
        fetch(formEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (response) {
            if (!response.ok) throw new Error('Request failed');
            form.reset();
            fields.forEach(function (f) {
              f.el.setAttribute('aria-invalid', 'false');
              f.el.classList.remove('is-invalid');
              if (f.errorEl) f.errorEl.textContent = '';
            });
            setFormStatus('Message sent successfully. Thank you for reaching out!', 'success');
          })
          .catch(function () {
            setFormStatus('Something went wrong while sending. Please try again.', 'error');
          })
          .finally(function () {
            setLoading(false);
          });
        return;
      }

      if (fallbackEmail) {
        setLoading(true);
        var subject = encodeURIComponent('Portfolio Inquiry from ' + payload.name);
        var body = encodeURIComponent(
          'Name: ' + payload.name + '\nEmail: ' + payload.email + '\n\n' + payload.message
        );
        window.location.href = 'mailto:' + fallbackEmail + '?subject=' + subject + '&body=' + body;
        form.reset();
        setLoading(false);
        setFormStatus('Opening your email client with your message prefilled.', 'success');
        return;
      }

      setFormStatus(
        'Direct form delivery is not configured yet. Add an email or formEndpoint in js/data.js.',
        'error'
      );
    });
  }

  function initCircuitScrollGlow() {
    var circuitBg = document.getElementById('circuit-bg');
    if (!circuitBg || prefersReducedMotion) return;

    var rafPending = false;
    var idleTimer = null;

    function updateGlow(isScrolling) {
      var doc = document.documentElement;
      var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      var baseGlow = 1 + ratio * 0.16;
      var glow = isScrolling ? Math.min(1.5, baseGlow + 0.32) : baseGlow;
      circuitBg.style.setProperty('--circuit-glow', glow.toFixed(3));
      rafPending = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!rafPending) {
          rafPending = true;
          window.requestAnimationFrame(function () {
            updateGlow(true);
          });
        }
        if (idleTimer) window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(function () {
          updateGlow(false);
        }, 260);
      },
      { passive: true }
    );
  }

  function initFooterYear() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    renderNavAndHero(window.SITE_DATA);
    renderMarquee(window.SITE_DATA);
    renderAbout(window.SITE_DATA);
    renderSkills(window.SITE_DATA);
    renderProjects(window.SITE_DATA);
    renderContactAndFooter(window.SITE_DATA);
    initContactForm(window.SITE_DATA);
    initFadeIns();
    initScrollEffects();
    initCircuitScrollGlow();
    initFooterYear();
  });
})();
