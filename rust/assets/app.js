/* Koluvu — Twinny Papers. Small, dependency-free interactions. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // Keep all workspace links available without pushing the page below the fold on phones.
  var workspaceNav = $('.dash-side .dash-nav');
  var identity = $('.dash-side .dash-id');
  if (workspaceNav && identity) {
    var toggle = document.createElement('button');
    workspaceNav.id = 'workspace-links';
    toggle.type = 'button';
    toggle.className = 'workspace-toggle';
    toggle.textContent = 'Sections';
    toggle.setAttribute('aria-controls', workspaceNav.id);
    function expandWorkspace(open) {
      toggle.setAttribute('aria-expanded', String(open));
      workspaceNav.classList.toggle('is-collapsed', !open);
    }
    toggle.addEventListener('click', function () {
      expandWorkspace(toggle.getAttribute('aria-expanded') !== 'true');
    });
    $('.dash-side').addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.offsetWidth && toggle.getAttribute('aria-expanded') === 'true') {
        expandWorkspace(false);
        toggle.focus();
      }
    });
    identity.append(toggle);
    expandWorkspace(false);
  }

  // Fragments stay in the browser when a protected page redirects to sign-in.
  var destination = $('.auth-main form input[name="next"]');
  if (destination && location.hash) {
    var sections = {
      '/dashboard/twinny': ['#teach', '#upload', '#guided', '#manual', '#project', '#preferences', '#inbox', '#memory'],
      '/dashboard/scout': ['#roles', '#new'],
      '/dashboard/resumes': ['#compose', '#build']
    };
    var page = destination.value.split('?')[0];
    if (!destination.value.includes('#') && sections[page] && sections[page].includes(location.hash)) {
      destination.value += location.hash;
      $all('.auth-switch a').forEach(function (link) {
        link.hash = location.hash;
      });
    }
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = $('[data-menu-btn]');
  var menu = $('[data-menu]');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1020) setMenu(false);
    });
  }

  /* ---------- toast ---------- */
  $all('[data-toast]').forEach(function (toast) {
    var close = $('[data-toast-close]', toast);
    if (close) close.addEventListener('click', function () { toast.hidden = true; });
    window.setTimeout(function () { if (toast.isConnected) toast.hidden = true; }, 9000);
  });

  /* ---------- reveal on scroll ---------- */
  var revealEls = $all('[data-reveal], .reveal');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in-view'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- pointer tilt on generated art ---------- */
  if (finePointer && !reduceMotion) {
    $all('[data-tilt]').forEach(function (el) {
      var max = el.classList.contains('tool-art') ? 4 : 6;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (px * max * 2).toFixed(2) + 'deg) rotateX(' + (-py * max * 2).toFixed(2) + 'deg) translateY(-2px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- score dials ---------- */
  var circumference = 2 * Math.PI * 50;
  function setDial(root, score) {
    if (!root) return;
    var ring = $('[data-ring]', root) || $('[data-result-ring]', root);
    var num = $('[data-dial-num]', root) || $('[data-result-score]', root);
    var s = Math.max(0, Math.min(100, Number(score) || 0));
    if (ring) {
      ring.style.strokeDashoffset = String(circumference * (1 - s / 100));
      ring.style.stroke = s >= 80 ? '#1F2A6B' : (s >= 60 ? '#D93A26' : '#B22B1A');
    }
    if (num) num.textContent = String(Math.round(s));
  }
  $all('.dial[data-dial]').forEach(function (dial) {
    var score = Number(dial.getAttribute('data-dial')) || 0;
    if (reduceMotion) { setDial(dial, score); return; }
    var run = function () {
      dial.style.setProperty('--run', '1');
      setDial(dial, score);
      var num = $('[data-dial-num]', dial);
      if (num) {
        var t0 = null, dur = 1000;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          num.textContent = String(Math.round(score * (1 - Math.pow(1 - p, 3))));
          if (p < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      }
    };
    if ('IntersectionObserver' in window) {
      var dio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { run(); dio.disconnect(); } });
      }, { threshold: 0.4 });
      dio.observe(dial);
    } else { run(); }
  });

  /* ---------- hero count-up ---------- */
  $all('[data-count]').forEach(function (el) {
    if (reduceMotion) return;
    var target = Number(el.getAttribute('data-count')) || 0;
    var t0 = null, dur = 1200;
    var step = function (ts) {
      if (!t0) t0 = ts + 450;
      var p = Math.max(0, Math.min(1, (ts - t0) / dur));
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(step);
    };
    setTimeout(function () { window.requestAnimationFrame(step); }, 400);
  });

  /* ---------- ask the Twinny ---------- */
  $all('[data-ask]').forEach(function (root) {
    var form = $('[data-ask-form]', root);
    var input = form ? form.querySelector('input[name="question"]') : null;
    var log = $('[data-ask-log]', root);
    var slug = root.getAttribute('data-slug') || 'demo';
    if (!form || !input || !log) return;
    var previousQuestion = '';
    var busy = false;

    function addMsg(who, text, cls) {
      var wrap = document.createElement('div');
      wrap.className = 'ask-msg ' + cls;
      var label = document.createElement('span');
      label.className = 'ask-who';
      label.textContent = who;
      var p = document.createElement('p');
      p.textContent = text;
      wrap.appendChild(label);
      wrap.appendChild(p);
      log.appendChild(wrap);
      log.scrollTop = log.scrollHeight;
      return p;
    }

    function ask(question) {
      var q = (question || '').trim();
      if (!q || busy) return;
      if (q.length > 300) { addMsg('Twinny', 'Keep the question under 300 characters.', 'ask-a'); return; }
      busy = true;
      addMsg('You', q, 'ask-q');
      input.value = '';
      var typing = document.createElement('div');
      typing.className = 'ask-msg ask-a is-typing';
      var who = document.createElement('span');
      who.className = 'ask-who';
      who.textContent = 'Twinny';
      var tp = document.createElement('p');
      tp.textContent = 'Reading the Twinny';
      typing.appendChild(who); typing.appendChild(tp);
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;

      fetch('/api/twinny/' + encodeURIComponent(slug) + '/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, previous: previousQuestion })
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (r) {
        typing.remove();
        if (!r.ok) {
          addMsg('Twinny', (r.data && r.data.error) || 'That question could not be sent. Try again in a moment.', 'ask-a');
          busy = false;
          return;
        }
        var p = addMsg('Twinny', '', 'ask-a');
        var full = String(r.data.answer || '');
        previousQuestion = (previousQuestion + '\n' + q).trim().split('\n').slice(-5).join('\n');
        if (r.data.source) {
          var note = document.createElement('small');
          note.textContent = r.data.source;
          p.parentNode.appendChild(note);
        }
        if (reduceMotion) { p.textContent = full; busy = false; return; }
        var i = 0;
        var tick = function () {
          i += 3;
          p.textContent = full.slice(0, i);
          log.scrollTop = log.scrollHeight;
          if (i < full.length) { window.setTimeout(tick, 16); } else { busy = false; }
        };
        tick();
      }).catch(function () {
        typing.remove();
        addMsg('Twinny', 'The server did not answer. Check your connection and try again.', 'ask-a');
        busy = false;
      });
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    $all('[data-q]', root).forEach(function (chip) {
      chip.addEventListener('click', function () { ask(chip.getAttribute('data-q')); });
    });
  });

  /* ---------- privacy levers preview ---------- */
  $all('[data-levers]').forEach(function (group) {
    $all('.lever', group).forEach(function (lever) {
      lever.addEventListener('click', function () {
        var on = lever.getAttribute('aria-checked') === 'true';
        var next = !on;
        lever.setAttribute('aria-checked', next ? 'true' : 'false');
        var state = $('.lever-state', lever);
        if (state) state.textContent = next ? 'Shown' : 'Hidden';
        var key = lever.getAttribute('data-share');
        var row = document.querySelector('[data-row="' + key + '"]');
        if (row) {
          row.classList.toggle('is-hidden', !next);
          var dd = $('[data-val]', row);
          if (dd) dd.textContent = next ? lever.getAttribute('data-on') : lever.getAttribute('data-off');
        }
      });
    });
  });

  /* ---------- creators payout calculator ---------- */
  $all('[data-calc]').forEach(function (card) {
    var range = $('[data-calc-range]', card);
    var views = $('[data-calc-views]', card);
    var out = $('[data-calc-out]', card);
    var note = $('[data-calc-note]', card);
    if (!range || !out) return;
    var fmt = function (n) { return Number(n).toLocaleString('en-IN'); };
    var update = function () {
      var v = Number(range.value) || 0;
      var pay, tier;
      if (v >= 1000000) { pay = '₹50,000'; tier = 'Viral · 10 lakh+ views'; }
      else if (v >= 10000) { pay = '₹1,000'; tier = 'Growth · 10,000+ views'; }
      else if (v >= 1000) { pay = '₹100'; tier = 'Starter · 1,000+ views (per approved video)'; }
      else { pay = '₹0'; tier = 'Below 1,000 views: not eligible yet'; }
      if (views) views.textContent = fmt(v) + ' views';
      out.textContent = pay;
      if (note) note.textContent = 'Tier: ' + tier;
    };
    range.addEventListener('input', update);
    update();
  });

  /* ---------- ATS / matcher tool ---------- */
  $all('[data-tool]').forEach(function (root) {
    var mode = root.getAttribute('data-mode') || 'ats';
    var resumeEl = $('[data-resume]', root);
    var jdEl = $('[data-jd]', root);
    var resumeErr = $('[data-resume-err]', root);
    var jdErr = $('[data-jd-err]', root);
    var runBtn = $('[data-tool-run]', root);
    var runLabel = $('[data-run-label]', root);
    var resetBtn = $('[data-tool-reset]', root);
    var statusEl = $('[data-tool-status]', root);
    var placeholder = $('[data-tool-placeholder]', root);
    var result = $('[data-tool-result]', root);
    var jobSelect = $('[data-job-select]', root);
    var sampleResumeBtn = root.querySelector('[data-sample-resume]');
    var sampleJdBtn = root.querySelector('[data-sample-jd]');
    var sampleResume = root.getAttribute('data-sample-resume-text') || '';
    var sampleJd = root.getAttribute('data-sample-jd-text') || '';
    var busy = false;

    if (mode === 'ats') { if (runLabel) runLabel.textContent = 'Score my resume'; }
    else if (mode === 'jobs') { if (runLabel) runLabel.textContent = 'See how I match this role'; }
    else { if (runLabel) runLabel.textContent = 'Match my resume'; }

    function showErr(el, msg) {
      if (!el) return;
      el.textContent = msg || '';
      el.hidden = !msg;
    }
    function clearErrs() { showErr(resumeErr, ''); showErr(jdErr, ''); }

    function loadJob(id) {
      if (!id || !jdEl) return;
      if (statusEl) statusEl.textContent = 'Loading role…';
      fetch('/api/jobs/' + encodeURIComponent(id)).then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.description) {
          jdEl.value = d.description;
          if (statusEl) statusEl.textContent = 'Loaded “' + d.title + '” at ' + d.company + '. Press the button to score.';
        } else if (statusEl) {
          statusEl.textContent = 'That role could not be loaded. Pick another one.';
        }
      }).catch(function () {
        if (statusEl) statusEl.textContent = 'That role could not be loaded. Check your connection.';
      });
    }

    if (jobSelect) {
      jobSelect.addEventListener('change', function () { loadJob(jobSelect.value); });
    }

    if (sampleResumeBtn) {
      sampleResumeBtn.addEventListener('click', function () {
        if (!resumeEl) return;
        if (sampleResume) resumeEl.value = sampleResume;
        else resumeEl.value = 'ANANYA RAO\nFrontend Engineer · Hyderabad\nananya.rao@example.com · +91 98765 43210\n\nSUMMARY\nFrontend engineer with 2 years of experience building accessible React and TypeScript products.\n\nSKILLS\nReact, TypeScript, Next.js, CSS, Accessibility, Playwright, Figma\n\nEXPERIENCE\nFrontend Engineer, Nilgiri Health (Mar 2024 – Present)\n- Rebuilt the booking flow and lifted completed bookings by 18%.\n\nEDUCATION\nB.E. Computer Science, Osmania University, 2023';
        clearErrs();
        if (statusEl) statusEl.textContent = 'Sample resume loaded.';
      });
    }
    if (sampleJdBtn) {
      sampleJdBtn.addEventListener('click', function () {
        if (!jdEl) return;
        jdEl.value = sampleJd || 'Frontend Engineer at Kiran Aerospace\nLocation: Delhi NCR (Hybrid) · Mid · 3–6 yrs · ₹14–22 LPA\n\nAbout the role\nBuild the mission-control dashboards engineers use during satellite passes.\n\nWhat you will do\n- Ship real-time dashboards with charts and alerts.\n- Add tests for critical operator flows.\n\nSkills\nReact, TypeScript, Tailwind CSS\n\nNice to have\nWebSockets, D3.js';
        clearErrs();
        if (statusEl) statusEl.textContent = 'Sample job loaded.';
      });
    }

    function chip(text, cls) {
      var li = document.createElement('li');
      li.textContent = text;
      if (cls) li.className = cls;
      return li;
    }
    function render(data) {
      if (!result || !placeholder) return;
      placeholder.hidden = true;
      result.hidden = false;
      var score = Number(data.score) || 0;
      var dial = $('[data-result-dial]', result);
      setDial(dial, score);
      var band = $('[data-result-band]', result);
      if (band) band.textContent = data.band || '';
      var time = $('[data-result-time]', result);
      if (time) time.textContent = 'Scored by Rust in ' + (Number(data.elapsed_ms) || 0).toFixed(2) + ' ms · nothing stored';

      var set = function (sel, val) { var el = $(sel, result); if (el) el.textContent = String(val); };
      set('[data-stat-words]', data.word_count);
      set('[data-stat-kw]', (data.keyword_coverage || 0) + '%');
      set('[data-stat-q]', data.quantified);
      set('[data-stat-contact]', (data.has_email ? 'Email' : 'No email') + (data.has_phone ? ' + phone' : ' · no phone'));

      var matched = $('[data-kw-matched]', result);
      var missing = $('[data-kw-missing]', result);
      var sections = $('[data-sections]', result);
      var recs = $('[data-recs]', result);
      if (matched) {
        matched.textContent = '';
        if (data.matched && data.matched.length) data.matched.forEach(function (k) { matched.appendChild(chip(k)); });
        else matched.appendChild(chip('No job words found yet. Paste a fuller job description or add skills to your resume.', 'kw-empty'));
      }
      if (missing) {
        missing.textContent = '';
        if (data.missing && data.missing.length) data.missing.forEach(function (k) { missing.appendChild(chip(k)); });
        else missing.appendChild(chip('None. You cover every key word we pulled from this job post.', 'kw-empty'));
      }
      if (sections) {
        sections.textContent = '';
        (data.sections_present || []).forEach(function (s) { sections.appendChild(chip('✓ ' + s, 'is-present')); });
        (data.sections_missing || []).forEach(function (s) { sections.appendChild(chip('Missing: ' + s, 'is-missing')); });
      }
      if (recs) {
        recs.textContent = '';
        (data.recommendations || []).forEach(function (r) {
          var li = document.createElement('li');
          li.textContent = r;
          recs.appendChild(li);
        });
      }
    }

    function run() {
      if (busy || !resumeEl || !jdEl) return;
      clearErrs();
      var resume = resumeEl.value.trim();
      var jd = jdEl.value.trim();
      var rerr = '', jerr = '';
      if (resume.length < 40) rerr = 'Your resume is too short to score. Add at least a few lines (40 characters or more).';
      if (jd.length < 30) jerr = 'Add the job description too. It needs at least 30 characters.';
      if (resume.length > 30000 || jd.length > 30000) {
        if (resume.length > 30000) rerr = 'That text is too long. Keep the resume under 30,000 characters.';
        if (jd.length > 30000) jerr = 'That text is too long. Keep the job description under 30,000 characters.';
      }
      if (rerr) { showErr(resumeErr, rerr); resumeEl.setAttribute('aria-invalid', 'true'); resumeEl.focus(); }
      else resumeEl.removeAttribute('aria-invalid');
      if (jerr) { showErr(jdErr, jerr); jdEl.setAttribute('aria-invalid', 'true'); if (!rerr) jdEl.focus(); }
      else jdEl.removeAttribute('aria-invalid');
      if (rerr || jerr) {
        if (statusEl) statusEl.textContent = 'Check the boxes above and try again.';
        return;
      }
      busy = true;
      if (runBtn) runBtn.disabled = true;
      if (statusEl) statusEl.textContent = 'Reading your resume against the job post…';
      if (!reduceMotion) {
        result.hidden = false;
        placeholder.hidden = true;
        document.documentElement.classList.add('is-scanning');
      }
      fetch('/api/ats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume: resume, job_description: jd })
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (r) {
        busy = false;
        if (runBtn) runBtn.disabled = false;
        if (!r.ok) {
          var msg = (r.data && r.data.error) || 'The score could not be calculated. Try again.';
          if (statusEl) statusEl.textContent = msg;
          if (resumeErr) showErr(resumeErr, msg);
          if (result) result.hidden = true;
          if (placeholder) placeholder.hidden = false;
          return;
        }
        render(r.data);
        if (statusEl) statusEl.textContent = 'Done. Score ' + r.data.score + ' out of 100.';
        if (result && result.scrollIntoView) {
          result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        }
      }).catch(function () {
        busy = false;
        if (runBtn) runBtn.disabled = false;
        if (statusEl) statusEl.textContent = 'The server did not answer. Check your connection and try again.';
      });
    }

    if (runBtn) runBtn.addEventListener('click', run);
    $all('[data-tool-run]', result).forEach(function (b) { b.addEventListener('click', run); });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearErrs();
        if (resumeEl) { resumeEl.value = ''; resumeEl.removeAttribute('aria-invalid'); }
        if (jdEl) { jdEl.value = ''; jdEl.removeAttribute('aria-invalid'); }
        if (result) result.hidden = true;
        if (placeholder) placeholder.hidden = false;
        if (statusEl) statusEl.textContent = 'Cleared. Paste a resume and a job post to start again.';
      });
    }
    $all('[data-tool-reset]', result).forEach(function (b) {
      b.addEventListener('click', function () {
        clearErrs();
        if (resumeEl) { resumeEl.value = ''; resumeEl.removeAttribute('aria-invalid'); }
        if (jdEl) { jdEl.value = ''; jdEl.removeAttribute('aria-invalid'); }
        if (result) result.hidden = true;
        if (placeholder) placeholder.hidden = false;
        if (statusEl) statusEl.textContent = 'Cleared. Paste a resume and a job post to start again.';
        if (resumeEl) resumeEl.focus();
      });
    });

    var resumeUpload = root.querySelector('[data-resume-upload]');
    if (resumeUpload) {
      resumeUpload.addEventListener('change', function () {
        var file = resumeUpload.files && resumeUpload.files[0];
        if (!file) return;
        if (statusEl) statusEl.textContent = 'Reading ' + file.name + '…';
        var fd = new FormData();
        fd.append('file', file);
        fetch('/api/extract', { method: 'POST', body: fd }).then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, data: data }; });
        }).then(function (r) {
          if (!r.ok) {
            if (statusEl) statusEl.textContent = (r.data && r.data.error) || 'Could not read that file.';
            return;
          }
          if (resumeEl) resumeEl.value = (r.data && r.data.text) || '';
          clearErrs();
          if (statusEl) statusEl.textContent = 'Loaded ' + file.name + '. Press Score my resume.';
        }).catch(function () {
          if (statusEl) statusEl.textContent = 'The server did not answer. Check your connection.';
        });
        resumeUpload.value = '';
      });
    }

    /* Start with one live role already in the job box, so the first click works. */
    if (jobSelect && jobSelect.value) loadJob(jobSelect.value);
  });

  /* ---------- copy link buttons (share role, public Twinny) ---------- */
  $all('[data-copy]').forEach(function (btn) {
    var original = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      var done = function () {
        btn.textContent = btn.getAttribute('data-copy-label') || 'Copied';
        window.setTimeout(function () { btn.textContent = original; }, 2200);
      };
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = 'Copy failed'; }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- import a plain-text resume file ---------- */
  $all('[data-resume-file]').forEach(function (input) {
    var msg = $('[data-file-msg]');
    var form = input.closest('form');
    var textArea = form ? $('textarea[name="text"]', form) : null;
    var nameInput = form ? $('input[name="name"]', form) : null;
    var show = function (text, bad) {
      if (!msg) return;
      msg.textContent = text;
      msg.hidden = !text;
      msg.classList.toggle('is-ok', !bad);
    };
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) { show(''); return; }
      var okName = /\.(txt|md|markdown)$/i.test(file.name);
      if (!okName) {
        show('Only plain-text .txt or .md files can be imported. Open a PDF or Word file and paste its text into the box below.', true);
        input.value = '';
        return;
      }
      if (file.size > 250000) {
        show('That file is larger than 250 KB. Paste the text instead.', true);
        input.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        if (textArea) textArea.value = text;
        if (nameInput && !nameInput.value.trim()) nameInput.value = file.name.replace(/\.[^.]+$/, '').slice(0, 60);
        show('Loaded ' + file.name + '. Check the text, then press Save resume.', false);
      };
      reader.onerror = function () { show('That file could not be read. Paste the text instead.', true); };
      reader.readAsText(file);
    });
  });

  /* ---------- print view ---------- */
  $all('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });

  /* ---------- bring the focused job card into view ---------- */
  var focusEl = $('[data-focus]');
  if (focusEl) {
    try { focusEl.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) { /* older browsers */ }
  }

  /* ---------- image lightbox (picture popup) ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = document.getElementById('lightbox-img');
    var lbCap = document.getElementById('lightbox-caption');
    var lastFocus = null;
    var openLightbox = function (src, alt) {
      if (!lbImg) return;
      lastFocus = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || '';
      if (lbCap) lbCap.textContent = alt || '';
      lightbox.hidden = false;
      // force reflow then animate
      void lightbox.offsetWidth;
      lightbox.classList.add('is-open');
      document.body.classList.add('lightbox-open');
      var closeBtn = lightbox.querySelector('[data-lightbox-close]:not(.lightbox-backdrop)');
      if (closeBtn) closeBtn.focus();
    };
    var closeLightbox = function () {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('lightbox-open');
      window.setTimeout(function () { lightbox.hidden = true; if (lbImg) lbImg.src = ''; }, 280);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    $all('[data-zoom]').forEach(function (wrap) {
      wrap.addEventListener('click', function (e) {
        // do not hijack clicks on links/buttons inside
        if (e.target.closest('a,button,input,textarea,select')) return;
        var img = wrap.querySelector('img');
        if (!img) return;
        e.preventDefault();
        openLightbox(img.currentSrc || img.src, img.alt);
      });
      wrap.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var img = wrap.querySelector('img');
          if (img) { e.preventDefault(); openLightbox(img.currentSrc || img.src, img.alt); }
        }
      });
      if (!wrap.getAttribute('tabindex')) wrap.setAttribute('tabindex', '0');
      wrap.setAttribute('role', 'button');
      wrap.setAttribute('aria-label', 'Enlarge image');
    });
    if (lbImg) lbImg.addEventListener('click', closeLightbox);
    $all('[data-lightbox-close]', lightbox).forEach(function (btn) {
      btn.addEventListener('click', closeLightbox);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

})();

// Keep Studio assets isolated from Twinny, Scout and the tour.
if (document.currentScript && document.querySelector('#main #list #st-name,#main #list .form-success,#main .hire-hero')) {
  const entry = document.querySelector('#main .hire-hero') ? 'employers.js' : 'campus/studio.js';
  import(new URL(entry,document.currentScript.src).href).catch(error => console.error('Studio could not start', error));
}
