import { $, $$, esc, icon, note, state, current, read, save, dateStr, download } from './core.js';
const day = dateStr(),
  panel = $('#today') || $('#insights');
async function mount() {
  const w = await state();
  if (!w.account) return;
  const target = await current(w),
    items = (w.tracker || []).filter((t) => t.stage !== 'archived');
  const checks = [
    ['interview', 'Practise one interview answer'],
    ['resume', 'Tailor your résumé'],
    ['plan', 'Review this week’s task'],
  ];
  if ($('#today')) {
    const hr = new Date().getHours();
    $('.dash-title').textContent =
      'Good ' + (hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening') + ', ' + w.name + '.';
    $('.dash-lede').textContent =
      new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) +
      ' · ' +
      w.profile +
      '% of your profile complete';
  }
  function insights() {
    const waiting = items.filter((t) => t.stage === 'applied'),
      interviews = items.filter((t) => t.stage === 'interviewing'),
      offers = items.filter((t) => t.stage === 'offer');
    const dates = items
      .map((t) => ({ ...t, due: read('due.' + t.id) }))
      .filter((t) => /^\d{4}-\d\d-\d\d$/.test(t.due))
      .sort((a, b) => a.due.localeCompare(b.due));
    const urgent = dates.filter((t) => t.due <= day).length;
    $('#followups').innerHTML =
      '<div class="k-row"><h3>Applications</h3>' +
      ($('#today')
        ? '<a href="/dashboard/tracker#insights" class="k-link">Tracker ↗</a>'
        : '<a href="#add" class="k-link" id="jump-add">Add a role ↗</a>') +
      '</div><div class="k-metrics">' +
      [
        [waiting.length, 'Applied'],
        [interviews.length, 'Interviewing'],
        [offers.length, 'Offers'],
      ]
        .map(([n, name]) => '<span><b>' + n + '</b>' + name + '</span>')
        .join('') +
      '</div><h4>Follow-ups' +
      (urgent ? ' · ' + urgent + ' due' : '') +
      '</h4>' +
      (dates.length
        ? dates
            .slice(0, $('#today') ? 3 : dates.length)
            .map(
              (t) =>
                '<div class="k-row k-date"><span>' +
                esc(t.company) +
                ' · ' +
                esc(t.title) +
                '</span><button data-ics="' +
                t.id +
                '" class="k-link" title="Add to calendar">' +
                (t.due < day ? 'Overdue · ' : t.due === day ? 'Today · ' : '') +
                new Date(t.due + 'T12:00:00').toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }) +
                icon('Download') +
                '</button></div>',
            )
            .join('') + '<small>Download a date to add it to your calendar.</small>'
        : '<p>' +
          (waiting.length
            ? 'Set a reminder to follow up with ' + esc(waiting[0].company) + ' in your tracker.'
            : 'Pick a date on a tracker card to schedule a reminder.') +
          '</p>');
    if ($('#jump-add')) $('#jump-add').onclick = () => ($('#add').open = true);
    for (const b of $$('[data-ics]'))
      b.onclick = () => {
        const t = dates.find((t) => t.id == b.dataset.ics),
          date = t.due.replaceAll('-', ''),
          stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        const safe = (s) =>
          s
            .replace(/\\/g, '\\\\')
            .replace(/[;\u002c]/g, (m) => '\\' + m)
            .replace(/[\r\n]+/g, ' ');
        download(
          'Follow-up-' + t.due + '.ics',
          [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Koluvu//Follow-up//EN',
            'BEGIN:VEVENT',
            'UID:koluvu-' + w.account + '-' + t.id + '-' + date + '@koluvu.local',
            'DTSTAMP:' + stamp,
            'DTSTART;VALUE=DATE:' + date,
            'SUMMARY:Follow up with ' + safe(t.company),
            'DESCRIPTION:' + safe(t.title),
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:Follow up',
            'TRIGGER:PT9H',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR',
            '',
          ].join('\r\n'),
          'text/calendar',
        );
      };
  }
  const prefix = 'daily.' + day + '.';
  panel.innerHTML =
    ($('#today')
      ? '<div class="k-grid"><section class="k-panel"><div class="k-row"><h3>Today’s plan</h3><b id="done"></b></div><p>' +
        esc(target?.title || w.goal || 'Interview prep') +
        '</p><progress max="3"></progress>' +
        checks
          .map(
            ([mode, t], i) =>
              '<div class="k-task"><input aria-label="' +
              t +
              '" type="checkbox" data-task="' +
              i +
              '" ' +
              (read(prefix + i) ? 'checked' : '') +
              '><a href="/twinny?mode=' +
              mode +
              '">' +
              t +
              ' ↗</a></div>',
          )
          .join('') +
        '</section>'
      : '') +
    '<section class="k-panel" id="followups"></section>' +
    ($('#today') ? '</div>' : '');
  function update() {
    const n = $$('[data-task]:checked').length;
    if ($('#done')) {
      $('#done').textContent = n + ' / 3';
      $('progress', panel).value = n;
    }
  }
  for (const b of $$('[data-task]'))
    b.onchange = () => {
      save(prefix + b.dataset.task, b.checked);
      update();
    };
  for (const e of $$('[data-due]')) {
    const key = 'due.' + e.dataset.due;
    e.value = read(key, '');
    e.onchange = () => {
      save(key, e.value);
      insights();
    };
  }
  update();
  insights();
}
mount().catch((e) => note(e.message));
