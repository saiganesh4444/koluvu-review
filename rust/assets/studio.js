import { steps } from './narration.js';
import {
  $,
  $$,
  esc,
  icon,
  note,
  state,
  save,
  read,
  call,
  dateStr,
  roleData,
  current,
  savedRoles,
  custom,
  newRole,
  download,
  clean,
} from './core.js';
const tool = $('#tool'),
  role = $('#role'),
  tabs = $$('[data-tab]'),
  params = new URLSearchParams(location.search);
const modes = ['overview', 'interview', 'resume', 'plan', 'recruiter', 'salary'];
let mode = { qa: 'recruiter', roadmap: 'plan' }[params.get('mode')] || params.get('mode') || 'overview',
  job,
  w,
  q = 0,
  stopTimer,
  version = 0;
if (!modes.includes(mode)) mode = 'overview';
const mood = (detail) => document.dispatchEvent(new CustomEvent('twinny', { detail }));
const link = (m, label) =>
  '<a class="k-link" href="?mode=' +
  m +
  '" data-to="' +
  m +
  '">' +
  label +
  ' ' +
  icon('ArrowRight') +
  '</a>';
const speak = (id, label = 'Read aloud') =>
  !w?.narration?.live
    ? ''
    : '<button type="button" class="k-icon" data-say="' +
      id +
      '" aria-label="' +
      label +
      '">' +
      icon('Volume2') +
      '</button>';
const mic = (id) =>
  '<button type="button" class="k-icon" data-mic="' +
  id +
  '" aria-label="Dictate answer">' +
  icon('Mic') +
  '</button>';
const art = () =>
  '<div class="k-loader"><img src="/assets/img/twinny-mini.webp" alt="">Twinny is reviewing…</div>';
function finish() {
  mood('happy');
  setTimeout(() => mood(''), 1800);
}
function key(i) {
  return 'draft.' + job.id + '.' + i;
}
function summary(i, follow = false) {
  return read('report.' + job.id + '.' + i + (follow ? '.follow' : ''));
}
function questions() {
  const [a = 'your strongest skill', b = 'testing'] = job.skills;
  return [
    'Tell me about a time you used ' + a + ' to solve a problem. How did you measure success?',
    'How would you approach your first project as a ' +
      job.title +
      '? Explain where ' +
      b +
      ' would help.',
    'Describe a difficult trade-off with a teammate. What did you decide, and what was the outcome?',
  ];
}
function match() {
  return (
    '<section class="k-panel"><div class="k-row"><div><span class="k-note">' +
    (job.custom ? 'Skill overlap' : 'Practice match') +
    '</span><h3>' +
    esc(job.title) +
    '</h3><p>' +
    esc([job.company, job.city].filter(Boolean).join(' · ')) +
    '</p></div><b class="k-score" style="--value:' +
    (job.score || 0) +
    '%"><span>' +
    (job.score == null ? '—' : job.score + '%') +
    '</span></b></div><div class="k-pills">' +
    job.found.map((s) => '<span>' + icon('Check') + esc(s) + '</span>').join('') +
    job.missing.map((s) => '<span class="gap">' + esc(s) + ' · To learn</span>').join('') +
    '</div><details><summary>How this match works</summary>' +
    (job.custom
      ? '<p>Counts terms found in the description that match your listed skills. It may miss synonyms or industry-specific terms.</p>'
      : '<p>Skills 50%, role 15%, experience 15%, location 12% and work mode 8%.</p>') +
    (job.reasons || []).map((r) => '<p>' + esc(r.text) + '</p>').join('') +
    '</details><div class="k-row"><a class="k-link" href="' +
    esc(job.href || '/live') +
    '">' +
    (job.href ? 'View role' : 'Live openings') +
    ' ↗</a><a href="/dashboard/profile" class="k-link">Edit profile ↗</a></div></section>'
  );
}
function overview() {
  const count = [0, 1, 2].filter((i) => read(key(i), '').trim()).length;
  const rows = [
    ['interview', 'GraduationCap', 'Mock interview', count + ' of 3 answers drafted'],
    ['resume', 'FileText', 'Optimise my résumé', 'Compare your résumé with this role'],
    [
      'plan',
      'CalendarCheck',
      'Four-week plan',
      planItems().filter((_, i) => read('plan.' + job.id + '.' + i)).length + ' of 4 tasks complete',
    ],
    ['recruiter', 'ShieldCheck', 'Preview recruiter answers', 'Choose what to share'],
  ];
  tool.innerHTML =
    '<div class="k-grid">' +
    match() +
    '<section class="k-panel k-steps">' +
    rows
      .map(
        ([m, ic, title, detail]) =>
          '<a href="?mode=' +
          m +
          '" data-to="' +
          m +
          '">' +
          icon(ic) +
          '<span><strong>' +
          title +
          '</strong><small>' +
          detail +
          '</small></span>' +
          icon('ChevronRight') +
          '</a>',
      )
      .join('') +
    '</section></div>';
}
function planItems() {
  return [
    'Build a small demo with ' +
      (job.missing[0] || job.skills[0] || 'your strongest skill') +
      '. Show how to run it.',
    job.missing[1]
      ? 'Use ' + job.missing[1] + ' to improve the demo. Test an edge case.'
      : 'Test an unusual case and record the before and after results.',
    'Practise all three questions. Use the feedback to improve one answer.',
    'Review your résumé and recruiter answers for ' + job.title + '.',
  ];
}
function plan() {
  tool.innerHTML =
    '<div class="k-grid"><section class="k-panel"><div class="k-row"><h3>Weekly checklist</h3><strong id="count"></strong></div><progress max="4"></progress>' +
    planItems()
      .map(
        (text, i) =>
          '<label class="k-task"><input type="checkbox" data-plan="' +
          i +
          '" ' +
          (read('plan.' + job.id + '.' + i) ? 'checked' : '') +
          '><span><strong>Week ' +
          (i + 1) +
          '</strong>' +
          esc(text) +
          '</span></label>',
      )
      .join('') +
    link('interview', 'Interview coach') +
    '</section>' +
    match() +
    '</div>';
  function update() {
    const n = $$('[data-plan]:checked').length;
    $('#count').textContent = n + ' of 4';
    $('progress', tool).value = n;
  }
  update();
  for (const e of $$('[data-plan]'))
    e.onchange = () => {
      save('plan.' + job.id + '.' + e.dataset.plan, e.checked);
      update();
      if (e.checked) {
        if (w.account) save('daily.' + dateStr() + '.2', true);
        finish();
      }
    };
}
function interview() {
  const follow = read('session.' + job.id + '.' + q, '');
  const report = summary(q, !!follow);
  const prompt = follow || questions()[q];
  const epoch = version;
  tool.innerHTML =
    '<div class="k-grid"><section class="k-panel"><div class="k-row"><div class="k-row k-mini">' +
    questions()
      .map(
        (_, i) =>
          '<button class="k-icon ' +
          (i === q ? 'k-solid' : '') +
          '" aria-label="Question ' +
          (i + 1) +
          '" data-q="' +
          i +
          '">' +
          (i + 1) +
          '</button>',
      )
      .join('') +
    '</div><div class="k-row k-mini"><button id="timer" class="k-link">' +
    icon('Timer') +
    ' 1:30</button><button class="k-icon" id="reset" aria-label="Reset timer">' +
    icon('RotateCcw') +
    '</button></div></div><div class="k-row"><p class="k-note">' +
    (follow ? 'Follow-up' : 'Question ' + (q + 1) + ' of 3') +
    '</p>' +
    speak('question', 'Read interview question aloud') +
    '</div><h3 id="question">' +
    esc(prompt) +
    '</h3><textarea id="draft" rows="6" maxlength="4500" placeholder="Explain your role, what you did and what changed…" aria-label="Interview answer">' +
    esc(read(key(q) + (follow ? '.follow' : ''), '')) +
    '</textarea><div class="k-row"><span class="k-note" id="words"></span>' +
    mic('draft') +
    '</div><div class="k-row"><button id="feedback" class="btn btn-verm">Get feedback</button><button class="k-link" id="next-q">' +
    (follow ? 'Main question' : 'Next question') +
    ' →</button></div></section><aside class="k-panel k-muted" id="evaluation"></aside></div><section class="k-panel k-report"><div class="k-row"><h3>Practice report</h3><button class="k-link" id="export">Download report ' +
    icon('Download') +
    '</button></div><div id="scores"></div></section>';
  let secs = 90,
    tick,
    until;
  const timer = $('#timer');
  const show = () =>
    (timer.innerHTML =
      icon(tick ? 'Pause' : 'Timer') +
      ' ' +
      Math.floor(secs / 60) +
      ':' +
      String(secs % 60).padStart(2, '0'));
  stopTimer = () => {
    clearInterval(tick);
    tick = null;
    show();
  };
  timer.onclick = () => {
    if (tick) return stopTimer();
    if (!secs) secs = 90;
    until = Date.now() + secs * 1000;
    tick = setInterval(() => {
      secs = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      if (!secs) {
        stopTimer();
        note('Time is up. You can keep editing.');
      }
      show();
    }, 250);
    show();
  };
  $('#reset').onclick = () => {
    secs = 90;
    stopTimer();
  };
  const draft = $('#draft'),
    btn = $('#feedback');
  function words() {
    const n = draft.value.trim().split(/\s+/).filter(Boolean).length;
    $('#words').textContent = n + ' words · 45 s voice limit';
    btn.disabled = !n;
  }
  draft.oninput = () => {
    words();
    save(key(q) + (follow ? '.follow' : ''), draft.value);
  };
  words();
  function scores() {
    $('#scores').innerHTML = questions()
      .map(
        (_, i) =>
          '<button class="k-link" data-q="' +
          i +
          '">Q' +
          (i + 1) +
          ' · ' +
          (summary(i) ? summary(i).score + '/100' : 'Unreviewed') +
          '</button>',
      )
      .join('');
    for (const b of $$('[data-q]'))
      b.onclick = () => {
        q = Number(b.dataset.q);
        render();
      };
  }
  function display(r) {
    const panel = $('#evaluation');
    panel.innerHTML = r
      ? '<div class="k-row"><h3>Last review</h3><strong>' +
        r.score +
        '/100</strong></div><p class="k-note">Five writing checks · practice only</p><progress max="100" value="' +
        r.score +
        '"></progress><p id="advice">' +
        esc(r.answer) +
        '</p><div class="k-row"><small>' +
        esc(r.source) +
        '</small>' +
        speak('advice', 'Read feedback aloud') +
        '</div><ul>' +
        r.tips.map((t) => '<li>' + esc(t) + '</li>').join('') +
        '</ul><div class="k-row"><h4>Follow-up</h4>' +
        speak('follow-text', 'Read follow-up aloud') +
        '</div><p id="follow-text">' +
        esc(r.follow) +
        '</p><button class="btn btn-line" id="follow">Practise follow-up</button>'
      : '<h3>Answer with STAR</h3><p>Try a 90-second answer aloud. Then type or dictate your key points.</p><h4>Situation</h4><p>What was happening?</p><h4>Task</h4><p>What were you responsible for?</p><h4>Action</h4><p>What did you do and why?</p><h4>Result</h4><p>How did you measure the impact?</p>';
    if (r)
      $('#follow').onclick = () => {
        save('session.' + job.id + '.' + q, r.follow);
        if (follow || (summary(q, true) && summary(q, true).question !== r.follow)) {
          save(key(q) + '.follow', '');
          save('report.' + job.id + '.' + q + '.follow', null);
        }
        render();
        $('#draft').focus();
      };
    scores();
  }
  display(report);
  $('#next-q').onclick = () => {
    if (follow) save('session.' + job.id + '.' + q, '');
    else q = (q + 1) % 3;
    render();
  };
  btn.onclick = async () => {
    document.dispatchEvent(new Event('twinny:stop'));
    const original = draft.value;
    btn.disabled = true;
    draft.readOnly = true;
    stopTimer();
    mood('thinking');
    $('#evaluation').innerHTML = art();
    try {
      const r = await call('coach', {
        mode: 'interview',
        question: prompt,
        message: original,
        ...roleData(job),
      });
      if (version !== epoch) return;
      const advice = clean(r.answer),
        last = advice.match(/[^.!?\n]+\?[^\S\n]*$/)?.[0]?.trim();
      const record = {
        ...r.evaluation,
        question: prompt,
        text: original,
        source: r.ai ? 'AI coach' : 'Guided feedback',
        answer:
          (last ? advice.slice(0, advice.lastIndexOf(last)).trim() : advice).replace(
            /^(?:specific )?suggestion:\s*/i,
            '',
          ) ||
          r.evaluation.tips[0] ||
          'You covered the five checks.',
        follow:
          last?.replace(/^(?:probing )?follow[- ]?up(?: question)?:\s*/i, '') || r.evaluation.follow,
      };
      save('report.' + job.id + '.' + q + (follow ? '.follow' : ''), record);
      if (w.account) save('daily.' + dateStr() + '.0', true);
      display(record);
      finish();
      if (innerWidth < 820) $('#evaluation').scrollIntoView({ block: 'start' });
    } catch (e) {
      note(e.message);
      if (version === epoch) display(report);
    } finally {
      btn.disabled = false;
      draft.readOnly = false;
      if (version === epoch) mood('');
    }
  };
  $('#export').onclick = () =>
    download(
      'Twinny-interview.txt',
      [
        job.title,
        ...questions().map((t, i) => {
          const r = summary(i);
          const review = summary(i, true);
          return r
            ? [
                r.question,
                r.text,
                'Score ' + r.score + '/100',
                r.answer,
                ...r.tips,
                'Follow-up: ' + r.follow,
                ...(review
                  ? [
                      review.question,
                      review.text,
                      'Follow-up score ' + review.score + '/100',
                      review.answer,
                      ...review.tips,
                    ]
                  : [read(key(i) + '.follow', '')]),
              ].join('\n')
            : [t, read(key(i), 'No answer yet')].join('\n');
        }),
      ].join('\n\n'),
    );
}
function resume() {
  const resumes = w.resumes || [];
  tool.innerHTML =
    '<div class="k-grid"><section class="k-panel"><h3>Start with your résumé</h3><p>Paste your résumé or select a saved version. Remove personal details before asking the coach.</p><select id="source" aria-label="Résumé source"><option value="">Paste text</option>' +
    (w.account ? '<option value="profile">Use my profile</option>' : '') +
    resumes.map((r, i) => '<option value="' + i + '">' + esc(r.name) + '</option>').join('') +
    '</select><textarea id="resume" rows="12" maxlength="20000" aria-label="Original résumé" placeholder="Paste your résumé here…"></textarea><button class="btn btn-ink" id="optimise">Optimise for this role</button></section><section class="k-panel" id="rewrite"><h3>What changes?</h3><p>Review the match score, missing terms and suggestions. Twinny moves relevant bullet points up within each section and keeps your original facts.</p></section></div>';
  $('#source').onchange = (e) =>
    ($('#resume').value =
      e.target.value === 'profile'
        ? w.resume
        : e.target.value === ''
          ? ''
          : resumes[Number(e.target.value)].text);
  const epoch = version;
  $('#optimise').onclick = async (e) => {
    const text = $('#resume').value;
    if (text.trim().length < 80) return note('Add at least 80 characters of résumé text.');
    const panel = $('#rewrite'),
      btn = e.currentTarget;
    btn.disabled = true;
    panel.innerHTML = art();
    mood('thinking');
    try {
      const r = await call('coach', { mode: 'resume', message: text, ...roleData(job) });
      if (epoch !== version) return;
      panel.innerHTML =
        '<h3>Résumé match · ' +
        r.report.score +
        '/100</h3><p id="resume-advice">' +
        esc(clean(r.answer)) +
        '</p><div class="k-row"><small>' +
        (r.ai ? 'AI editing suggestion · Use only claims you can verify' : 'Rule-based suggestions') +
        '</small>' +
        speak('resume-advice', 'Read editing suggestion aloud') +
        '</div><p>Terms to review · ' +
        esc(r.gaps.join(', ') || 'No missing skills detected') +
        '</p><form method="post" action="/dashboard/resumes"><label>Draft name<input name="name" maxlength="60" required value="' +
        esc(job.title.slice(0, 60)) +
        '"></label><label>Review your draft<textarea id="output" name="text" required rows="9" maxlength="20000">' +
        esc(r.draft) +
        '</textarea></label><div class="k-row"><button type="button" id="download" class="k-link">Download TXT ↓</button>' +
        (w.account
          ? '<button class="btn btn-ink">Save résumé</button>'
          : '<a href="/signin" class="k-link">Sign in to save ↗</a>') +
        '</div></form>';
      $('#download').onclick = () => download('Tailored-resume.txt', $('#output').value);
      if (w.account) save('daily.' + dateStr() + '.1', true);
      finish();
      if (innerWidth < 820) panel.scrollIntoView({ block: 'start' });
    } catch (err) {
      panel.textContent = err.message;
    } finally {
      btn.disabled = false;
      mood('');
    }
  };
}
function recruiter() {
  let previous = '';
  if (!w.account) {
    tool.innerHTML =
      '<section class="k-panel"><h3>Preview your profile</h3><p>Sign in to control sharing and test what recruiters can learn from your profile.</p><a class="btn btn-ink" href="/signin?next=/twinny%3Fmode%3Drecruiter">Sign in ↗</a></section>';
    return;
  }
  tool.innerHTML =
    '<div class="k-grid"><section class="k-panel"><h3>Ask as a recruiter</h3><p>Replies use your shared profile. Your interview drafts are separate.</p><div class="k-prompts">' +
    [
      'Skills?',
      'Experience?',
      'Tell me about a project',
      'Expected pay?',
      'Notice period?',
      'Profile links?',
      'Relocation?',
    ]
      .map((q) => '<button>' + q + '</button>')
      .join('') +
    '</div><div class="k-response" id="reply" role="status"></div><form class="k-row" id="ask-as"><input aria-label="Recruiter question" required id="rq" maxlength="300" placeholder="Ask a question…"><button class="k-icon k-solid" aria-label="Send recruiter question">' +
    icon('Send') +
    '</button></form></section><aside class="k-panel"><h3>Sharing settings</h3><p>Changes also apply to your published Twinny.</p>' +
    Object.entries({
      pay: 'Expected pay',
      notice: 'Notice period',
      experience: 'Experience',
      links: 'Profile links',
      relocation: 'Relocation',
    })
      .map(
        ([k, t]) =>
          '<label class="k-task"><input type="checkbox" data-field="' +
          k +
          '" ' +
          (w.privacy[k] ? 'checked' : '') +
          '>' +
          t +
          '</label>',
      )
      .join('') +
    '<a class="k-link" href="/dashboard/profile">Review all profile details ↗</a></aside></div>';
  let last = '',
    pending = 0;
  async function ask(msg) {
    document.dispatchEvent(new Event('twinny:stop'));
    last = msg;
    const id = ++pending,
      reply = $('#reply');
    reply.textContent = 'Checking sharing settings…';
    try {
      const r = await call('coach', { mode: 'recruiter', message: msg, previous });
      if (pending === id) previous = (previous + '\n' + msg).trim().split('\n').slice(-5).join('\n');
      if (id === pending && reply.isConnected) {
        reply.innerHTML =
          '<p id="recruiter-answer">' +
          esc(r.answer) +
          '</p>' +
          '<small>' +
          esc(r.source) +
          '</small> ' +
          (r.missing
            ? '<a class="k-link" href="/dashboard/twinny?teach=' +
              encodeURIComponent(msg) +
              '#teach">Teach this answer</a>'
            : '') +
          speak('recruiter-answer', 'Read recruiter reply aloud');
      }
    } catch (e) {
      reply.textContent = e.message;
    }
  }
  $('#ask-as').onsubmit = (e) => {
    e.preventDefault();
    ask($('#rq').value);
  };
  for (const el of $$('.k-prompts button', tool)) el.onclick = () => ask(el.textContent);
  for (const e of $$('[data-field]'))
    e.onchange = async () => {
      e.disabled = true;
      document.dispatchEvent(new Event('twinny:stop'));
      pending++;
      $('#reply').textContent = '';
      try {
        await call('sharing', { field: e.dataset.field, shared: e.checked });
        w.privacy[e.dataset.field] = e.checked;
        if (last) ask(last);
      } catch (err) {
        note(err.message);
        e.checked = !e.checked;
      } finally {
        e.disabled = false;
      }
    };
}
function salary() {
  tool.innerHTML =
    '<section class="k-panel"><label>Annual CTC in lakh rupees<input type="range" min="1" max="100" step=".5" value="12" id="ctc"></label><h3 id="pay"></h3><p id="split"></p><p>Illustrative split only. Fixed pay 82%, variable pay 10%, employer benefits 8%. Taxes and deductions vary.</p><p>Ask for a written breakdown of bonus conditions, benefits and review dates.</p></section>';
  const slider = $('#ctc');
  slider.oninput = () => {
    const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN'),
      v = slider.value * 100000;
    $('#pay').textContent = slider.value + ' LPA · ' + fmt((0.82 * v) / 12) + ' monthly fixed pay';
    $('#split').textContent = 'Annual bonus ' + fmt(v * 0.1) + ' · Benefits ' + fmt(v * 0.08);
  };
  slider.oninput();
}
function render() {
  document.dispatchEvent(new Event('twinny:stop'));
  version++;
  stopTimer?.();
  stopTimer = null;
  mood('');
  for (const el of tabs) el.setAttribute('aria-current', el.dataset.tab === mode ? 'page' : 'false');
  $('.k-studio').classList.toggle('compact', mode !== 'overview');
  $('#tool-heading').textContent = {
    overview: 'My preparation',
    interview: 'Interview coach',
    plan: 'Four-week plan',
    recruiter: 'Recruiter preview',
    salary: 'Salary estimate',
    resume: 'Résumé optimiser',
  }[mode];
  role.hidden = $('.k-source button').hidden = ['recruiter', 'salary'].includes(mode);
  $('#sync-label').textContent = w.account
    ? 'Saved to your account'
    : 'Example profile · guest progress stays on this device';
  ({ overview, interview, plan, resume, recruiter, salary })[mode]();
  const n = { overview: 1, interview: 2, plan: 3, recruiter: 4 }[mode];
  if (n !== undefined) {
    const caption = {
      overview: 'Job matching',
      interview: 'Interview guide',
      plan: 'Planning tips',
      recruiter: 'Sharing tips',
    }[mode];
    const guide = document.createElement('div');
    guide.className = 'k-recorded';
    guide.innerHTML =
      '<button type="button" class="k-link k-listen" aria-label="Play recorded ' +
      caption.toLowerCase() +
      '" data-caption="' +
      caption +
      '" data-guide="' +
      n +
      '">' +
      icon('Volume2') +
      ' ' +
      caption +
      '</button>' +
      '<details><summary>Transcript</summary><p>' +
      esc(steps[n][2]) +
      '</p></details>';
    if (mode === 'interview' && !w.narration?.live) {
      guide.insertAdjacentHTML(
        'beforeend',
        '<small>Recorded intro · Questions and feedback are text only.</small>',
      );
    }
    tool.prepend(guide);
  }
}
function route() {
  history.replaceState(null, '', '/twinny?mode=' + mode + '&job=' + job.id);
  render();
  // Tab changes replace the page contents. Keep the next tap on its target.
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}
function select() {
  const list = [...savedRoles().map((j) => custom(j.title, j.description, w.skills, j.id)), ...w.roles];
  role.innerHTML = list
    .map((r) => '<option value="' + esc(r.id) + '">' + esc(r.title + ' · ' + r.company) + '</option>')
    .join('');
  role.value = job.id;
  role.onchange = () => {
    job = list.find((j) => j.id == role.value);
    q = 0;
    save('role', job.id);
    route();
  };
}
try {
  w = await state();
  const id = params.get('job'),
    pick = w.roles.find((j) => j.id == id),
    own = read('prep.' + id);
  job = pick || (own ? custom(own.title, own.description, w.skills, id) : await current(w));
  if (id && job?.id == id && read('role') !== job.id) save('role', job.id);
  if (!job) {
    job = { id: 0, title: 'General interview', skills: [], found: [], missing: [], score: null };
  }
  select();
  render();
  if (params.get('track')) {
    const tracked = w.tracker?.find((t) => t.id == params.get('track'));
    if (tracked?.job_id) {
      const target = w.roles.find((j) => j.id === tracked.job_id);
      if (target) {
        job = target;
        save('role', job.id);
        select();
        route();
      }
    } else if (tracked) {
      const label = (tracked.title + ' at ' + tracked.company).slice(0, 150),
        own = savedRoles().find((r) => r.title === label);
      if (own) {
        job = custom(own.title, own.description, w.skills, own.id);
        save('role', job.id);
        select();
        route();
      } else {
        $('#custom-title').value = label;
        $('#custom-text').value = tracked.note || '';
        $('#custom').showModal();
      }
    }
  }

  $('.k-studio').onclick = (e) => {
    const a = e.target.closest('[data-to],[data-tab]');
    if (a) {
      e.preventDefault();
      mode = a.dataset.to || a.dataset.tab;
      route();
    }
  };
  $('#custom-role').onclick = () => $('#custom').showModal();
  $('#custom-form').onsubmit = async (e) => {
    e.preventDefault();
    const title = $('#custom-title').value,
      description = $('#custom-text').value,
      id = await newRole(title, description);
    job = custom(title, description, w.skills, id);
    q = 0;
    select();
    $('#custom').close();
    route();
  };
} catch (e) {
  tool.textContent = 'Workspace unavailable. Refresh to reconnect.';
  console.error(e);
}
