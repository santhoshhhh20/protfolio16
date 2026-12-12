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
     5. Footer Socials & PaperPlane 3D Folding Contact Component
     ------------------------------------------------------------------------ */
  function renderFooterSocials(data) {
    var safeData = data || {};
    var contact = safeData.contact || {};
    var githubUrl = isValidUrl(contact.github) ? contact.github.trim() : '';
    var linkedinUrl = isValidUrl(contact.linkedin) ? contact.linkedin.trim() : '';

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

  function initPaperPlaneContact(data) {
    var safeData = data || {};
    var meta = safeData.contactSection || {};
    var contact = safeData.contact || {};

    var headingEl = document.querySelector('[data-contact-heading]');
    if (headingEl && meta.heading) headingEl.textContent = meta.heading;

    var toName = meta.to || 'Praveena';
    var accent = meta.accent || '#C50337';
    var sentTitleText = meta.sentTitle || 'Your letter is in the air';
    var placeholderText = meta.placeholder || 'Write anything — a hello, a collaboration, an idea…';

    var rootEl = document.getElementById('paper-plane-root');
    var form = document.getElementById('pp-form');
    var toMetaEl = document.getElementById('pp-to-meta');
    var dateEl = document.getElementById('pp-date');
    var dearEl = document.getElementById('pp-dear');
    var msgInput = document.getElementById('pp-message');
    var nameInput = document.getElementById('pp-name');
    var emailInput = document.getElementById('pp-email');
    var errEl = document.getElementById('pp-err');
    var sendBtn = document.getElementById('pp-send');
    var sentBox = document.getElementById('pp-sent');
    var sentTitleEl = document.getElementById('pp-sent-title');
    var sentSubEl = document.getElementById('pp-sent-sub');
    var sendMethodsEl = document.getElementById('pp-send-methods');
    var openMailLink = document.getElementById('pp-open-mail');
    var openGmailLink = document.getElementById('pp-open-gmail');
    var copyMsgBtn = document.getElementById('pp-copy-msg');
    var againBtn = document.getElementById('pp-again');

    if (!form || !msgInput || !nameInput || !emailInput || !sendBtn || !sentBox) return;

    if (rootEl) rootEl.style.setProperty('--ac', accent);
    if (toMetaEl) toMetaEl.textContent = 'TO \u00B7 ' + toName.toUpperCase();
    if (dearEl) dearEl.textContent = 'Dear ' + toName + ',';
    if (sentTitleEl) sentTitleEl.textContent = sentTitleText;
    if (placeholderText) msgInput.setAttribute('placeholder', placeholderText);
    form.setAttribute('aria-label', 'Letter to ' + toName);

    var formattedDate = new Date()
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      .toUpperCase();
    if (dateEl) dateEl.textContent = formattedDate;

    var formEndpoint = isValidUrl(contact.formEndpoint) ? contact.formEndpoint.trim() : '';
    var fallbackEmail = normalizeEmail(contact.email);
    var stopFlight = null;
    var lastComposedText = '';
    var copyTimer = null;

    function buildMailUrls(payload) {
      var subjectText = 'Portfolio Letter from ' + (payload.name || 'a visitor');
      var bodyText =
        'Name: ' + (payload.name || 'Visitor') +
        '\nEmail: ' + payload.email +
        '\n\n' + payload.message;
      var su = encodeURIComponent(subjectText);
      var bd = encodeURIComponent(bodyText);
      return {
        subjectText: subjectText,
        bodyText: bodyText,
        mailtoUrl: 'mailto:' + fallbackEmail + '?subject=' + su + '&body=' + bd,
        gmailUrl:
          'https://mail.google.com/mail/?view=cm&fs=1&to=' +
          encodeURIComponent(fallbackEmail) +
          '&su=' + su +
          '&body=' + bd
      };
    }

    function launchMailClient(mailtoUrl) {
      if (!mailtoUrl) return;
      var tempLink = document.createElement('a');
      tempLink.href = mailtoUrl;
      tempLink.style.display = 'none';
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    }

    if (copyMsgBtn) {
      copyMsgBtn.addEventListener('click', function () {
        if (!lastComposedText) return;
        function markCopied() {
          copyMsgBtn.textContent = 'Copied!';
          if (copyTimer) window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyMsgBtn.textContent = 'Copy Message';
          }, 2200);
        }
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(lastComposedText).then(markCopied, function () {});
        } else {
          try {
            var ta = document.createElement('textarea');
            ta.value = lastComposedText;
            ta.className = 'visually-hidden';
            document.body.appendChild(ta);
            ta.select();
            if (document.execCommand('copy')) markCopied();
            document.body.removeChild(ta);
          } catch (err) {}
        }
      });
    }

    /* ── Tiny 3D Vector & Matrix Kit ──────────────────────────────────── */
    function rotAbout(p, a, u, th) {
      var vx = p[0] - a[0], vy = p[1] - a[1], vz = p[2] - a[2];
      var c = Math.cos(th), s = Math.sin(th);
      var cx = u[1] * vz - u[2] * vy, cy = u[2] * vx - u[0] * vz, cz = u[0] * vy - u[1] * vx;
      var d = (u[0] * vx + u[1] * vy + u[2] * vz) * (1 - c);
      return [
        a[0] + vx * c + cx * s + u[0] * d,
        a[1] + vy * c + cy * s + u[1] * d,
        a[2] + vz * c + cz * s + u[2] * d
      ];
    }
    function m4() {
      var m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    }
    function mul(a, b) {
      var o = new Float32Array(16);
      for (var c = 0; c < 4; c++) {
        for (var r = 0; r < 4; r++) {
          var s = 0;
          for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
          o[c * 4 + r] = s;
        }
      }
      return o;
    }
    function tr(x, y, z) { var m = m4(); m[12] = x; m[13] = y; m[14] = z; return m; }
    function rx(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
    function ry(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
    function rz(t) { var m = m4(), c = Math.cos(t), s = Math.sin(t); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
    function sc(k) { var m = m4(); m[0] = m[5] = m[10] = k; return m; }
    function persp(fov, asp, n, f) {
      var m = new Float32Array(16);
      var t = 1 / Math.tan(fov / 2);
      m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f);
      return m;
    }
    function xf(m, p) {
      var x = p[0], y = p[1], z = p[2];
      var w = m[3] * x + m[7] * y + m[11] * z + m[15];
      return [
        (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
        (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
        (m[2] * x + m[6] * y + m[10] * z + m[14]) / w
      ];
    }

    /* ── 4-Stage Origami Plane Folding Model ──────────────────────────── */
    function buildPlane(W, H) {
      var hw = W / 2, hh = H / 2;
      var verts = [];
      var tris = [];
      var GX = 4, GY = 5;
      for (var j = 0; j <= GY; j++) {
        for (var i = 0; i <= GX; i++) {
          verts.push({ u: i / GX, v: j / GY, st: [[-hw + (W * i) / GX, -hh + (H * j) / GY, 0]] });
        }
      }
      for (var j2 = 0; j2 < GY; j2++) {
        for (var i2 = 0; i2 < GX; i2++) {
          var a = j2 * (GX + 1) + i2, b = a + 1, c = a + GX + 2, d = a + GX + 1;
          tris.push([a, b, c], [a, c, d]);
        }
      }

      var edgeCache = {};
      function split(ls, aPt, dVec) {
        edgeCache = {};
        function sd(idx) {
          var p = verts[idx].st[ls];
          return dVec[0] * (p[1] - aPt[1]) - dVec[1] * (p[0] - aPt[0]);
        }
        function mid(i, j) {
          var key = i < j ? i + '-' + j : j + '-' + i;
          if (edgeCache[key] !== undefined) return edgeCache[key];
          var si = sd(i), sj = sd(j);
          var t = si / (si - sj);
          var A = verts[i], B = verts[j];
          var st = A.st.map(function (p, k) {
            return [
              p[0] + (B.st[k][0] - p[0]) * t,
              p[1] + (B.st[k][1] - p[1]) * t,
              p[2] + (B.st[k][2] - p[2]) * t
            ];
          });
          verts.push({ u: A.u + (B.u - A.u) * t, v: A.v + (B.v - A.v) * t, st: st });
          edgeCache[key] = verts.length - 1;
          return verts.length - 1;
        }
        var out = [];
        var eps = 0.01;
        tris.forEach(function (tri) {
          var s = tri.map(sd);
          if (s.every(function (x) { return x >= -eps; }) || s.every(function (x) { return x <= eps; })) {
            out.push(tri);
            return;
          }
          var pos = [], neg = [];
          for (var k = 0; k < 3; k++) {
            var ii = tri[k], jj = tri[(k + 1) % 3];
            var si = s[k], sj = s[(k + 1) % 3];
            if (si >= -eps) pos.push(ii);
            if (si <= eps) neg.push(ii);
            if ((si > eps && sj < -eps) || (si < -eps && sj > eps)) {
              var m = mid(ii, jj);
              pos.push(m);
              neg.push(m);
            }
          }
          [pos, neg].forEach(function (poly) {
            for (var k2 = 1; k2 < poly.length - 1; k2++) {
              out.push([poly[0], poly[k2], poly[k2 + 1]]);
            }
          });
        });
        tris = out;
      }

      function sideFn(ls, aPt, dVec, probe) {
        var sgn = Math.sign(dVec[0] * (probe[1] - aPt[1]) - dVec[1] * (probe[0] - aPt[0]));
        return {
          side: function (p) { return sgn * (dVec[0] * (p[1] - aPt[1]) - dVec[1] * (p[0] - aPt[0])) > 0.01; },
          dist: function (p) { return Math.abs(dVec[0] * (p[1] - aPt[1]) - dVec[1] * (p[0] - aPt[0])); },
          ls: ls
        };
      }
      function norm(x, y) { var l = Math.hypot(x, y); return [x / l, y / l]; }

      var stages = [];
      var sideStage = [];
      function signFor(aPt, uVec, probe, wantUp) {
        var r = rotAbout(probe, aPt, uVec, Math.PI / 2);
        return (r[2] > probe[2]) === wantUp ? 1 : -1;
      }
      function addStage(defs) {
        var k = stages.length;
        defs.forEach(function (df) { split(df.ls, df.a, df.d); });
        var rots = [];
        var lsList = [];
        defs.forEach(function (df) {
          var sf = sideFn(df.ls, df.a, df.d, df.probe);
          var ax = df.axis ? df.axis(k) : { A: [df.a[0], df.a[1], 0], U: [df.d[0], df.d[1], 0] };
          var probe3 = [df.probe[0], df.probe[1], 0];
          var sgn = signFor(ax.A, ax.U, df.axis ? rotAbout(probe3, [0, 0, 0], [0, 1, 0], 0) : probe3, df.up);
          rots.push({ side: sf.side, dist: sf.dist, axisA: ax.A, axisU: ax.U, th: df.th * sgn, lift: df.lift });
          lsList.push(df.ls);
        });
        stages.push({ rots: rots });
        sideStage.push(lsList);
        verts.forEach(function (vt) {
          var prev = vt.st[k];
          var next = prev;
          for (var r = 0; r < rots.length; r++) {
            var R = rots[r];
            var sp = vt.st[lsList[r]];
            if (R.side(sp)) {
              next = rotAbout(prev, R.axisA, R.axisU, R.th);
              if (R.lift) next = [next[0], next[1], next[2] + R.lift * Math.min(1, R.dist(sp) / 18)];
              break;
            }
          }
          vt.st[k + 1] = next;
        });
      }

      addStage([
        { ls: 0, a: [0, hh], d: norm(-hw, -hw), probe: [-hw, hh], th: Math.PI, lift: 1.4, up: true },
        { ls: 0, a: [0, hh], d: norm(hw, -hw), probe: [hw, hh], th: Math.PI, lift: 1.4, up: true }
      ]);
      var bVal = Math.tan(Math.PI / 8);
      addStage([
        { ls: 1, a: [0, hh], d: norm(-bVal, -1), probe: [-hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true },
        { ls: 1, a: [0, hh], d: norm(bVal, -1), probe: [hw, -hh * 0.2], th: Math.PI, lift: 3.2, up: true }
      ]);
      var keel = (80 * Math.PI) / 180;
      addStage([
        { ls: 2, a: [0, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, up: true },
        { ls: 2, a: [0, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, up: true }
      ]);
      var dk = Math.max(14, W * 0.1);
      var s3 = stages[2];
      var hingeL = rotAbout([-dk, 0, 0], s3.rots[0].axisA, s3.rots[0].axisU, s3.rots[0].th);
      var hingeR = rotAbout([dk, 0, 0], s3.rots[1].axisA, s3.rots[1].axisU, s3.rots[1].th);
      addStage([
        { ls: 2, a: [-dk, 0], d: [0, 1], probe: [-hw, 0], th: keel, lift: 0, axis: function () { return { A: hingeL, U: [0, 1, 0] }; }, up: false },
        { ls: 2, a: [dk, 0], d: [0, -1], probe: [hw, 0], th: keel, lift: 0, axis: function () { return { A: hingeR, U: [0, 1, 0] }; }, up: false }
      ]);
      for (var r = 0; r < 2; r++) {
        var R = stages[3].rots[r];
        var tip = rotAbout(r === 0 ? [-hw, 0, 0] : [hw, 0, 0], s3.rots[r].axisA, s3.rots[r].axisU, s3.rots[r].th);
        var a1 = rotAbout(tip, R.axisA, R.axisU, R.th);
        var a2 = rotAbout(tip, R.axisA, R.axisU, -R.th);
        if (Math.abs(a2[2] - R.axisA[2]) < Math.abs(a1[2] - R.axisA[2])) R.th = -R.th;
      }
      verts.forEach(function (vt) {
        var prev = vt.st[3];
        var next = prev;
        for (var r2 = 0; r2 < 2; r2++) {
          var R2 = stages[3].rots[r2];
          if (R2.side(vt.st[2])) {
            next = rotAbout(prev, R2.axisA, R2.axisU, R2.th);
            break;
          }
        }
        vt.st[4] = next;
      });

      var flatTris = [];
      tris.forEach(function (tri) { flatTris.push(tri[0], tri[1], tri[2]); });
      var idxArr = new Uint16Array(flatTris);
      var uvArr = new Float32Array(verts.length * 2);
      verts.forEach(function (v, idx) { uvArr[idx * 2] = v.u; uvArr[idx * 2 + 1] = v.v; });

      function pose(s, t, out) {
        for (var i = 0; i < verts.length; i++) {
          var vt = verts[i];
          var p = vt.st[s];
          if (s < 4 && t > 0) {
            var st = stages[s];
            var ls = sideStage[s];
            for (var r = 0; r < st.rots.length; r++) {
              var R = st.rots[r];
              var sp = vt.st[ls[r]];
              if (R.side(sp)) {
                p = rotAbout(p, R.axisA, R.axisU, R.th * t);
                if (R.lift) p = [p[0], p[1], p[2] + R.lift * t * Math.min(1, R.dist(sp) / 18)];
                break;
              }
            }
          }
          out[i * 3] = p[0];
          out[i * 3 + 1] = p[1];
          out[i * 3 + 2] = p[2];
        }
        return out;
      }

      return { count: verts.length, idx: idxArr, uv: uvArr, pose: pose };
    }

    /* ── 2D Letter Canvas Texture ─────────────────────────────────────── */
    function wrapText(ctx, text, maxW) {
      var out = [];
      text.split('\n').forEach(function (para) {
        var line = '';
        para.split(/\s+/).forEach(function (w) {
          var t = line ? line + ' ' + w : w;
          if (ctx.measureText(t).width > maxW && line) {
            out.push(line);
            line = w;
          } else {
            line = t;
          }
        });
        out.push(line);
      });
      return out;
    }

    function drawLetter(cv, W, H, dpr, payload) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      var c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = '#fbf9f4';
      c.fillRect(0, 0, W, H);
      for (var i = 0; i < (W * H) / 18; i++) {
        c.fillStyle = Math.random() < 0.5 ? 'rgba(120,100,70,.05)' : 'rgba(255,255,255,.6)';
        c.fillRect(Math.random() * W, Math.random() * H, 1, 1);
      }
      var pad = W * 0.09;
      c.strokeStyle = 'rgba(60,90,160,.13)';
      c.lineWidth = 1;
      for (var y = H * 0.3; y < H - pad * 0.8; y += 30) {
        c.beginPath();
        c.moveTo(pad, y);
        c.lineTo(W - pad, y);
        c.stroke();
      }
      var sw = W * 0.16, sh = sw * 1.2, sx = W - pad - sw, sy = pad * 0.8;
      c.fillStyle = '#fff';
      c.fillRect(sx - 3, sy - 3, sw + 6, sh + 6);
      c.fillStyle = accent;
      c.fillRect(sx, sy, sw, sh);
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.beginPath();
      var cx = sx + sw / 2, cy = sy + sh * 0.46, k = sw * 0.28;
      c.moveTo(cx - k, cy + k * 0.2);
      c.lineTo(cx + k, cy - k * 0.6);
      c.lineTo(cx - k * 0.1, cy + k * 0.7);
      c.closePath();
      c.fill();
      c.font = '600 ' + sw * 0.13 + 'px Inter, ui-sans-serif, sans-serif';
      c.textAlign = 'center';
      c.fillText('AIR MAIL', cx, sy + sh * 0.88);
      c.textAlign = 'left';
      c.fillStyle = 'rgba(29,36,51,.52)';
      c.font = '500 ' + Math.max(10, W * 0.026) + 'px ui-monospace, monospace';
      c.fillText('TO \u00B7 ' + toName.toUpperCase(), pad, pad * 1.1);
      c.fillText(formattedDate, pad, pad * 1.1 + W * 0.04);
      c.fillStyle = '#1d2433';
      c.font = '600 ' + W * 0.07 + 'px Caveat, "Segoe Print", cursive';
      c.fillText('Dear ' + toName + ',', pad, H * 0.3 - 8);
      c.font = '500 ' + W * 0.058 + 'px Caveat, "Segoe Print", cursive';
      var lines = wrapText(c, payload.message || '\u2026', W - pad * 2);
      lines.slice(0, Math.floor((H * 0.5) / 30)).forEach(function (l, idx) {
        c.fillText(l, pad, H * 0.3 + 30 * (idx + 1) - 8);
      });
      c.font = '600 ' + W * 0.062 + 'px Caveat, "Segoe Print", cursive';
      c.textAlign = 'right';
      c.fillText('\u2014 ' + (payload.name || 'a friend'), W - pad, H - pad * 1.25);
      c.font = '500 ' + Math.max(10, W * 0.026) + 'px ui-monospace, monospace';
      c.fillStyle = 'rgba(29,36,51,.52)';
      c.fillText(payload.email, W - pad, H - pad * 0.7);
    }

    /* ── WebGL2 Folding & Flight ──────────────────────────────────────── */
    var VS = '#version 300 es\nin vec3 p; in vec2 uv; uniform mat4 mv; uniform mat4 pr; out vec2 vUv; out vec3 vP;\nvoid main(){ vUv = uv; vec4 w = mv * vec4(p,1.); vP = w.xyz; gl_Position = pr * w; }';
    var FS = '#version 300 es\nprecision highp float; in vec2 vUv; in vec3 vP; uniform sampler2D tx; uniform float fade; out vec4 o;\nvoid main(){\n  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));\n  vec3 L = normalize(vec3(-.55,.35,.76));\n  float d = abs(dot(n, L));\n  float sh = .6 + .44 * d + .06 * pow(d, 30.);\n  vec3 c = gl_FrontFacing ? texture(tx, vUv).rgb : vec3(.958,.948,.93);\n  o = vec4(c * sh, fade);\n}';
    function easeCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function clamp01(t) { return Math.max(0, Math.min(1, t)); }

    function fly(rect, tex, onDone) {
      var vw = window.innerWidth, vh = window.innerHeight;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var wrapEl = document.createElement('div');
      wrapEl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none';
      var cv = document.createElement('canvas');
      cv.width = Math.round(vw * dpr);
      cv.height = Math.round(vh * dpr);
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      var trail = document.createElement('canvas');
      trail.width = cv.width;
      trail.height = cv.height;
      trail.style.cssText = cv.style.cssText;
      wrapEl.appendChild(trail);
      wrapEl.appendChild(cv);
      document.body.appendChild(wrapEl);

      var gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: false, alpha: true });
      if (!gl) {
        wrapEl.parentNode && wrapEl.parentNode.removeChild(wrapEl);
        onDone();
        return function () {};
      }
      function sh(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      }
      var pg = gl.createProgram();
      gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pg);
      gl.useProgram(pg);

      var W = rect.width, H = rect.height;
      var P = buildPlane(W, H);
      var pos = new Float32Array(P.count * 3);
      var pb = gl.createBuffer(), ub = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ub);
      gl.bufferData(gl.ARRAY_BUFFER, P.uv, gl.STATIC_DRAW);
      var aUv = gl.getAttribLocation(pg, 'uv');
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      var aP = gl.getAttribLocation(pg, 'p');
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.idx, gl.STATIC_DRAW);

      var txObj = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, txObj);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      var fov = (30 * Math.PI) / 180;
      var D = vh / 2 / Math.tan(fov / 2);
      var pr = persp(fov, vw / vh, 20, D * 6);
      var view = tr(0, 0, -D);
      var uMv = gl.getUniformLocation(pg, 'mv');
      var uPr = gl.getUniformLocation(pg, 'pr');
      var uFade = gl.getUniformLocation(pg, 'fade');
      gl.uniformMatrix4fv(uPr, false, pr);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.viewport(0, 0, cv.width, cv.height);

      var cx0 = rect.left + W / 2 - vw / 2;
      var cy0 = vh / 2 - (rect.top + H / 2);
      var tc = trail.getContext('2d');
      var pts = [];

      var T = { f1: [0.15, 0.75], f2: [0.8, 1.35], f3: [1.4, 1.9], f4: [1.95, 2.35], tilt: [1.2, 2.3], launch: [2.55, 3.75] };
      function span(r, s) { return clamp01((s - r[0]) / (r[1] - r[0])); }
      var t0 = performance.now();
      var raf = 0;
      var done = false;

      function frame(now) {
        var s = (now - t0) / 1000;
        var stage = 0, prog = 0;
        if (s >= T.f4[0]) { stage = 3; prog = easeCubic(span(T.f4, s)); }
        else if (s >= T.f3[0]) { stage = 2; prog = easeCubic(span(T.f3, s)); }
        else if (s >= T.f2[0]) { stage = 1; prog = easeCubic(span(T.f2, s)); }
        else { stage = 0; prog = easeCubic(span(T.f1, s)); }
        if (prog >= 1 && stage < 3) { stage++; prog = 0; }
        if (stage === 3 && prog >= 1) { stage = 4; prog = 0; }
        P.pose(stage, prog, pos);
        gl.bindBuffer(gl.ARRAY_BUFFER, pb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);

        var tl = easeCubic(span(T.tilt, s));
        var ln = span(T.launch, s);
        var pitch = ((-58 * Math.PI) / 180) * tl;
        var yaw = ((-38 * Math.PI) / 180) * tl;
        var roll = Math.sin(s * 7) * 0.16 * ln * (1 - ln) * 4 - ((6 * Math.PI) / 180) * tl;
        var k = 1 - 0.12 * tl;
        var lift = -H * 0.22 * tl;
        var dist = ln < 0.14
          ? -50 * Math.sin((ln / 0.14) * Math.PI * 0.5)
          : -50 + Math.pow((ln - 0.14) / 0.86, 2.2) * Math.max(vw, vh) * 2.4;
        var rot = mul(rz(yaw), mul(rx(pitch), ry(roll)));
        var dir = xf(rot, [0, 1, 0]);
        var base = tr(cx0 + dir[0] * dist, cy0 + dir[1] * dist, dir[2] * dist);
        var model = mul(base, mul(rot, mul(sc(k), tr(0, lift / k, 0))));
        var mv = mul(view, model);
        gl.uniformMatrix4fv(uMv, false, mv);
        gl.uniform1f(uFade, 1 - clamp01((ln - 0.85) / 0.15));
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, P.idx.length, gl.UNSIGNED_SHORT, 0);

        if (ln > 0.12) {
          var tail = xf(mul(pr, mv), [0, -H * 0.35, 0]);
          pts.push([(tail[0] * 0.5 + 0.5) * trail.width, (0.5 - tail[1] * 0.5) * trail.height]);
        }
        tc.clearRect(0, 0, trail.width, trail.height);
        var cPos = xf(mul(pr, mv), [0, H * 0.05, 0]);
        var px = (cPos[0] * 0.5 + 0.5) * trail.width;
        var py = (0.5 - cPos[1] * 0.5) * trail.height;
        var up = tl * 0.6 + ln * 2;
        var rVal = (W * 0.32 * (1 - 0.35 * tl) + up * 40) * dpr;
        var alpha = 0.22 * (1 - clamp01(ln * 1.6)) * clamp01(s / 0.3);
        if (alpha > 0.003) {
          var ox = (18 + up * 60) * dpr, oy = (26 + up * 80) * dpr;
          var grad = tc.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rVal);
          grad.addColorStop(0, 'rgba(40,30,10,' + alpha.toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(40,30,10,0)');
          tc.fillStyle = grad;
          tc.beginPath();
          tc.ellipse(px + ox, py + oy, rVal, rVal * 0.62, -0.5, 0, Math.PI * 2);
          tc.fill();
        }
        if (pts.length > 1) {
          tc.lineWidth = 2.2 * dpr;
          tc.setLineDash([2 * dpr, 9 * dpr]);
          tc.lineCap = 'round';
          tc.strokeStyle = 'rgba(255,107,142,' + (0.65 * (1 - clamp01((s - T.launch[1] + 0.1) / 0.8))).toFixed(3) + ')';
          tc.beginPath();
          tc.moveTo(pts[0][0], pts[0][1]);
          for (var pi = 1; pi < pts.length; pi++) tc.lineTo(pts[pi][0], pts[pi][1]);
          tc.stroke();
        }
        if (s > T.launch[0] + 0.9 && !done) {
          done = true;
          onDone();
        }
        if (s < T.launch[1] + 0.9) raf = window.requestAnimationFrame(frame);
        else if (wrapEl.parentNode) wrapEl.parentNode.removeChild(wrapEl);
      }
      raf = window.requestAnimationFrame(frame);
      return function () {
        window.cancelAnimationFrame(raf);
        if (wrapEl.parentNode) wrapEl.parentNode.removeChild(wrapEl);
      };
    }

    function showSent(payload, autoOpenMailbox) {
      form.hidden = true;
      form.removeAttribute('data-hide');
      sendBtn.disabled = false;
      sentBox.hidden = false;

      var mailUrls = fallbackEmail ? buildMailUrls(payload) : null;
      if (mailUrls) {
        lastComposedText =
          'To: ' + fallbackEmail +
          '\nSubject: ' + mailUrls.subjectText +
          '\n\n' + mailUrls.bodyText;
        if (openMailLink) openMailLink.setAttribute('href', mailUrls.mailtoUrl);
        if (openGmailLink) openGmailLink.setAttribute('href', mailUrls.gmailUrl);
        if (sendMethodsEl) sendMethodsEl.hidden = false;
      } else if (sendMethodsEl) {
        sendMethodsEl.hidden = true;
      }

      if (sentSubEl) {
        if (fallbackEmail && !formEndpoint) {
          sentSubEl.textContent =
            'Opening your mailbox to send to ' + fallbackEmail + ' — or pick a send approach below:';
        } else if (payload.email) {
          sentSubEl.textContent = toName + ' will read it soon and reply to ' + payload.email + '.';
        } else {
          sentSubEl.textContent = toName + ' will read it soon.';
        }
      }

      if (autoOpenMailbox && mailUrls && !formEndpoint) {
        launchMailClient(mailUrls.mailtoUrl);
      }
    }

    function triggerShake(message) {
      if (errEl) errEl.textContent = message;
      form.removeAttribute('data-shake');
      void form.offsetWidth;
      form.setAttribute('data-shake', '');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: msgInput.value.trim()
      };

      if (!payload.message) {
        triggerShake('Write a few words first.');
        msgInput.focus();
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
        triggerShake('Add an email so the reply can find you.');
        emailInput.focus();
        return;
      }
      if (errEl) errEl.textContent = '';

      if (formEndpoint) {
        fetch(formEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(function () {});
      }

      if (prefersReducedMotion) {
        showSent(payload, true);
        return;
      }

      sendBtn.disabled = true;
      var startFlight = function () {
        var rect = form.getBoundingClientRect();
        var tex = document.createElement('canvas');
        drawLetter(tex, rect.width, rect.height, Math.min(2, window.devicePixelRatio || 1), payload);
        form.setAttribute('data-hide', '');
        stopFlight = fly(rect, tex, function () {
          showSent(payload, true);
        });
      };

      if (document.fonts && typeof document.fonts.load === 'function') {
        document.fonts.load('600 30px "Caveat"').then(startFlight, startFlight);
      } else {
        startFlight();
      }
    });

    if (againBtn) {
      againBtn.addEventListener('click', function () {
        if (stopFlight) {
          stopFlight();
          stopFlight = null;
        }
        msgInput.value = '';
        sentBox.hidden = true;
        form.hidden = false;
        form.removeAttribute('data-hide');
        sendBtn.disabled = false;
        msgInput.focus();
      });
    }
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
    renderFooterSocials(window.SITE_DATA);
    initPaperPlaneContact(window.SITE_DATA);
    initFadeIns();
    initScrollEffects();
    initCircuitScrollGlow();
    initFooterYear();
  });
})();
