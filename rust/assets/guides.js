import { icon } from './core.js';
import { voiceCapabilities, startDictation, speakPrompt, stopSpeaking } from './voice.js';

// Each conversation is an unsaved draft. The candidate or employer reviews the result.
export function conversations({ root, make, submit, inspect, learn }) {
  for (const box of root.querySelectorAll('[data-guide-chat]')) {
    const scout = box.dataset.guideChat === 'scout';
    const find = (s) => box.querySelector(s);
    const log = find('.tw-dialogue'),
      form = find('form'),
      input = find('textarea'),
      back = find('[data-back]'),
      final = find('[data-chat-final]'),
      next = find('[type=submit]');
    const auto = find('[data-auto-question]');
    const micBtn = find('[data-guide-mic]');
    const voiceToggle = find('[data-guide-voice]');
    const voiceStatus = find('[data-guide-voice-status]');
    const meterBars = [...box.querySelectorAll('.tw-voice-meter b')];
    const responses = [],
      transcript = [];
    const status = make('p', '', 'tw-status');
    status.setAttribute('role', 'status');
    const ai = make('button', 'Ask a more specific question', 'k-link');
    ai.type = 'button';
    form.append(ai, status);
    let stopMic = null;
    const setBars = (v = 0) => {
      for (const [i, b] of meterBars.entries()) {
        b.style.height =
          4 + v * 17 * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.9 + performance.now() / 160))) + 'px';
      }
    };
    const maybeSpeak = (text) => {
      if (!voiceToggle?.checked || !text) return;
      speakPrompt(text, {
        onStart: () => {
          if (voiceStatus) voiceStatus.textContent = 'Twinny speaking…';
        },
        onEnd: () => {
          setBars(0);
          if (voiceStatus) voiceStatus.textContent = 'Your turn — speak or type';
        },
        onError: (msg) => {
          if (voiceStatus && msg) voiceStatus.textContent = msg;
        },
      });
    };
    if (micBtn) {
      micBtn.innerHTML = icon('Mic') + ' Speak answer';
      voiceCapabilities().then((caps) => {
        if (voiceStatus) voiceStatus.textContent = caps.sttLabel;
        if (!caps.speakAvailable && voiceToggle) voiceToggle.closest('label').hidden = true;
      });
      micBtn.onclick = () => {
        if (stopMic) {
          stopMic(false);
          return;
        }
        stopMic = startDictation({
          button: micBtn,
          target: input,
          onLevel: setBars,
          onState: (_k, msg) => {
            if (voiceStatus && msg) voiceStatus.textContent = msg;
          },
          onError: (msg) => {
            if (voiceStatus && msg) voiceStatus.textContent = msg;
          },
          onEnd: () => {
            stopMic = null;
            setBars(0);
          },
        });
      };
      if (voiceToggle) {
        voiceToggle.onchange = () => {
          if (!voiceToggle.checked) stopSpeaking();
          else if (keys[responses.length]) maybeSpeak(prompt());
        };
      }
      window.addEventListener('pagehide', () => {
        stopMic?.(true);
        stopSpeaking();
      });
    }
    const keys = scout
      ? [
          'title',
          'company',
          'summary',
          'hiring_context',
          'required',
          'strict',
          'preferred',
          'location',
          'pay',
          'flexibility',
          'start',
          'questions',
        ]
      : ['title', 'problem', 'work', 'result', 'trade'];
    let hints = {},
      pastedJd = '',
      custom = '',
      version = 0;
    const values = () => Object.fromEntries(responses.map((s, i) => [keys[i], s]));
    const prompt = () => {
      const v = values(),
        current = keys[responses.length],
        name = v.title || 'this project';
      const detail = (v.work || v.problem || '').replace(/[.?!]+$/, '').slice(0, 70);
      const skill = v.required?.split(',')[0];
      const prompts = scout
        ? {
            title: 'Who are you looking to hire? Enter a job title (or paste a full job description to auto-extract details).',
            company: 'Which company is hiring for the ' + name + ' role?',
            summary:
              'What should your ' +
              name +
              ' achieve in the first 90 days at ' +
              v.company +
              '? Describe the team and work or paste the job description.',
            hiring_context:
              'Is this a new role or a replacement? What went wrong last time (if anything), and what would make you say “hire” after the first call?',
            required:
              'Which skills are essential? I’ve suggested skills I found in the brief. Edit them as a comma-separated list.',
            strict:
              'Which of those must be present to shortlist someone? Use exact skill names from ' +
              v.required +
              '. Leave empty to consider partial matches.',
            preferred:
              'What would be useful but optional? Separate skills with commas or skip this step.',
            location: 'Where will the team work? Include the city or remote arrangement.',
            pay: 'What compensation range can you offer for the ' + name + ' role?',
            flexibility:
              'Would you stretch the pay band for an exceptional candidate, or buy out a 60–90 day notice period?',
            start: 'How soon would you like someone to join?',
            questions:
              'How should I check for experience with ' +
              skill +
              '? Edit the suggested interview questions below, one per line. I’ll also ask follow-ups based on each candidate’s evidence.',
          }
        : {
            title: 'Which project would you like to teach me about? Start with its name.',
            problem: 'What was going wrong before ' + name + '? Who did it affect?',
            work:
              'You mentioned “' +
              detail +
              '”. What did you personally build or change? Name the tools you used.',
            result:
              'What changed after your work on ' +
              name +
              '? Include a before-and-after number if you have one.',
            trade:
              'What trade-off did you make on ' +
              name +
              '? Tell me what you chose and why, or skip this step.',
          };
      return custom || prompts[current];
    };
    function render(prefill, focus = true) {
      const v = values(),
        key = keys[responses.length];
      version++;
      status.textContent = '';
      next.disabled = false;
      ai.disabled = false;
      log.replaceChildren();
      for (let i = 0; i < responses.length; i++) {
        log.append(
          make('p', transcript[i], 'tw-question'),
          make('p', responses[i] || 'Skipped', 'tw-response'),
        );
      }
      final.hidden = true;
      form.hidden = false;
      input.parentElement.hidden = !key;
      next.hidden = !key;
      ai.hidden = scout ? key !== 'questions' : !['work', 'result', 'trade'].includes(key);
      ai.textContent = scout ? 'Suggest another interview question' : 'Ask a more specific question';
      back.disabled = !responses.length;
      if (key) {
        const currentPrompt = prompt();
        log.append(make('p', currentPrompt, 'tw-question'));
        maybeSpeak(currentPrompt);
        if (scout && key === 'required' && (hints.evidence?.length || hints.excluded?.length)) {
          const box = make('div', '', 'tw-info');
          box.append(make('strong', 'Why Scout suggested these (verify before screening)'));
          for (const ev of (hints.evidence || []).slice(0, 12)) {
            box.append(make('p', `${ev.group.toUpperCase()}: ${ev.skill} — “${ev.sentence}”`));
          }
          if (hints.excluded?.length) {
            box.append(make('p', 'Skipped as excluded/not required: ' + hints.excluded.join(', ')));
          }
          log.append(box);
        }
        input.required = !['trade', 'strict', 'preferred', 'questions', 'hiring_context', 'flexibility'].includes(key);
        input.minLength = key === 'summary' ? 15 : input.required ? 2 : 0;
        input.maxLength = scout
          ? { summary: 3000, hiring_context: 600, flexibility: 400, required: 560, preferred: 450, questions: 1500, strict: 560 }[key] || 110
          : key === 'title'
            ? 110
            : 290;
        if (scout && key === 'title') input.maxLength = 3000;
        input.value =
          prefill ??
          ({
            summary: pastedJd || undefined,
            required: hints.required?.slice(0, 10).join(', '),
            preferred: hints.preferred
              ?.filter(
                (x) =>
                  !v.required
                    ?.toLowerCase()
                    .split(',')
                    .map((x) => x.trim())
                    .includes(x.toLowerCase()),
              )
              .slice(0, 8)
              .join(', '),
            questions: hints.questions?.join('\n'),
          }[key] ||
            '');
        next.textContent = key === keys.at(-1) ? 'Review draft' : 'Continue';
        if (focus) input.focus({ preventScroll: true });
      } else {
        final.hidden = false;
        final.replaceChildren();
        const review = make('button', scout ? 'Review role details' : 'Approve project', 'btn btn-ink');
        review.type = 'button';
        final.append(
          make('h3', scout ? 'Your draft brief is ready' : 'Review what Twinny will remember'),
        );
        if (scout) {
          const editor = root.querySelector('#new form[data-brief]');
          final.append(
            make('p', 'Check the role, skills and questions in the form below. Nothing has been sent.'),
          );
          const mergedSummary = [
            v.summary,
            v.hiring_context ? 'Hiring context: ' + v.hiring_context : '',
            v.flexibility ? 'Band & notice flexibility: ' + v.flexibility : '',
          ]
            .filter(Boolean)
            .join('\n\n')
            .slice(0, 3000);
          for (const [k, value] of Object.entries({ ...v, summary: mergedSummary })) {
            const el = editor.elements.namedItem(k);
            if (el) el.value = value;
          }
          review.onclick = () => {
            editor.scrollIntoView({ block: 'start' });
            editor.elements.namedItem('title').focus({ preventScroll: true });
          };
        } else {
          const title = make('input'),
            text = make('textarea');
          title.value = v.title;
          title.maxLength = 110;
          text.rows = 7;
          text.maxLength = 1200;
          const a = make('label', 'Project'),
            b = make('label', 'Approved story');
          const sentence = (s) => (/[.!?]$/.test(s) ? s : s + '.');
          text.value = [
            v.problem,
            v.work,
            v.result,
            v.trade && !/trade|instead|chose/i.test(v.trade) ? 'Trade-off: ' + v.trade : v.trade,
          ]
            .filter(Boolean)
            .map(sentence)
            .join('\n')
            .slice(0, 1200);
          a.append(title);
          b.append(text);
          final.append(a, b);
          review.onclick = () =>
            submit(
              review,
              learn,
              { action: 'save', kind: 'Project', prompt: title.value, text: text.value },
              'Project added to Twinny.',
              'memory',
            );
        }
        const prompts = [];
        if (scout) {
          if (!/\d+\s*\+?\s*(years|yrs)|senior|junior|entry.level/i.test(v.summary + ' ' + v.title))
            prompts.push('How much experience would someone need, and what would demonstrate it?');
          if (!/remote|hybrid|office|on.site/i.test(v.location + ' ' + v.summary))
            prompts.push('How often would this person work on site in ' + v.location + '?');
          if (!/\d|success|measur|deliver/i.test(v.summary))
            prompts.push('How will you measure success in the first 90 days?');
          if ((v.required || '').includes(',') && !v.strict)
            prompts.push('Which skills could someone learn on the job?');
        } else {
          if (!/\bi\b|my |owned|led /i.test(v.work)) prompts.push('Which part did you personally own?');
          if (
            /\d/.test(v.result) &&
            !/baseline|experiment|test|measure|compared|analytics/i.test(v.result)
          )
            prompts.push('How did you verify that result? Include the baseline if you know it.');
          else if (!/\d/.test(v.result))
            prompts.push('What changed for users? Can you give a concrete example?');
          if (!v.trade) prompts.push('Which alternative did you consider and why did you rule it out?');
        }
        if (prompts.length) {
          const prompt = make('div', '', 'tw-info'),
            question = make('p', prompts.shift()),
            answer = make('textarea'),
            add = make('button', 'Include detail', 'btn btn-line'),
            skip = make('button', 'Skip', 'k-link');
          answer.rows = 3;
          answer.maxLength = 260;
          answer.setAttribute('aria-label', 'Optional follow-up');
          add.type = skip.type = 'button';
          const nextProbe = () => {
            answer.value = '';
            if (prompts.length) question.textContent = prompts.shift();
            else prompt.remove();
          };
          add.onclick = () => {
            if (!answer.value.trim()) {
              answer.focus();
              return;
            }
            const target = scout
              ? root.querySelector('#new form[data-brief] [name=summary]')
              : final.querySelector('textarea');
            const value = target.value + '\n' + answer.value.trim();
            if (value.length > target.maxLength) {
              question.textContent = 'Shorten this detail to fit the draft.';
              return;
            }
            target.value = value;
            nextProbe();
          };
          skip.onclick = nextProbe;
          prompt.append(
            make('strong', scout ? 'Clarify your brief · optional' : 'Strengthen your story · optional'),
            question,
            answer,
            add,
            skip,
          );
          final.append(prompt);
        }
        final.append(review);
      }
      log.scrollTop = log.scrollHeight;
      if (focus) (key ? input : final).scrollIntoView({ block: 'nearest' });
    }
    ai.onclick = async () => {
      const id = version;
      ai.disabled = true;
      status.textContent = 'Thinking about a follow-up…';
      try {
        const v = values();
        const { question } = await inspect({
          action: 'prompt',
          title: v.title,
          text: scout ? v.required + ' · ' + v.summary : responses.slice(1).join(' '),
          context: scout ? 'scout' : prompt(),
        });
        if (id !== version) return;
        if (!scout && input.value.trim()) {
          status.textContent = 'Continue with your current answer.';
          return;
        }
        if (!question) {
          status.textContent = 'No additional question available. Continue with the current one.';
          return;
        }
        if (scout) {
          const lines = input.value.split('\n').filter(Boolean);
          if (lines.length >= 5) {
            status.textContent = 'Remove a question first. You can include up to five.';
            return;
          }
          input.value = [...lines, question].join('\n');
        } else {
          custom = question;
          log.lastElementChild.textContent = question;
          maybeSpeak(question);
        }
        status.textContent = '';
        log.scrollTop = log.scrollHeight;
        input.focus();
      } catch (e) {
        if (id === version) status.textContent = e.message;
      } finally {
        if (id === version) ai.disabled = false;
      }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      stopMic?.(true);
      stopSpeaking();
      const key = keys[responses.length];
      let value = input.value.trim();
      if (!key || next.disabled) return;
      if (input.required && value.length < input.minLength) {
        status.textContent = 'Please add more detail.';
        return;
      }
      if (scout && key === 'title' && (value.includes('\n') || value.length > 120)) {
        pastedJd = value.slice(0, 3000);
        const firstLine = value.split('\n')[0].trim().slice(0, 100);
        value = firstLine || 'Open Role';
      }
      if (key === 'summary' || key === 'required') {
        next.disabled = true;
        const id = version;
        try {
          const h = await inspect({
            action: 'brief',
            title: responses[0],
            context: key === 'required' ? 'essential-skills' : 'description',
            text: value,
          });
          if (id !== version) return;
          if (key === 'summary') hints = h;
          else hints.questions = h.questions;
        } catch (e) {
          if (id === version) {
            next.disabled = false;
            status.textContent = e.message;
          }
          return;
        }
      }
      transcript.push(prompt());
      responses.push(value);
      custom = '';
      render();
      if (auto.checked && !ai.hidden) ai.click();
    };
    back.onclick = () => {
      if (!responses.length) return;
      const old = responses.pop();
      custom = transcript.pop();
      render(old);
    };
    find('[data-restart]').onclick = () => {
      stopMic?.(true);
      stopSpeaking();
      responses.length = 0;
      transcript.length = 0;
      custom = '';
      hints = {};
      pastedJd = '';
      render();
    };
    render(undefined, false);
  }
}
