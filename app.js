/*
   Garlic handbook: credits
   Created and written by @mvknd (https://x.com/mvknd)
   Special thanks to @NBA7 and @Yesch for their valuable help and checking
   Full list: CREDITS.md
*/
// Pages, navigation and the answer screen. Texts are in content.js, the matching is in search.js.
{
  const $ = s => document.querySelector(s), main = $('#main');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (area, key, value) => { try { if (value === undefined) return JSON.parse(area.getItem(key)); value === null ? area.removeItem(key) : area.setItem(key, JSON.stringify(value)); } catch { return null; } };
  // Addresses. On a web server every page has its own folder, for example error-codes/.
  // Opened by double-click or inside a frame, the address stays the same and only the page changes.
  const ROOT = new URL(document.documentElement.dataset.root || './', location.href).href;
  const LOCAL = location.protocol === 'file:', PATHS = !LOCAL && self === top;
  const folder = id => id === 'home' ? '' : id === 'ask' ? 'search/' : (Finder.byId(id)?.guide?.id || id) + '/';
  const url = id => ROOT + folder(id) + (LOCAL ? 'index.html' : '');
  const to = id => `href="${url(id)}" data-to="${id}"`;
  const guide = id => GUIDES.find(g => g.id === id), group = id => GROUPS.find(g => g.id === id);

  const md = s => esc(s)
    .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => `<a ${to(id)}>${label || guide(id)?.t || id}</a>`)
    .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const list = (a, c = '') => `<ul class="bul ${c}">${a.map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
  const answer = a => Array.isArray(a) ? `<ol class="plain">${a.map(x => `<li>${md(x)}</li>`).join('')}</ol>` : `<p>${md(a)}</p>`;
  const table = t => `<table role="table"><thead role="rowgroup"><tr role="row">${t.c.map(x => `<th scope="col" role="columnheader">${esc(x)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${t.r.map(r => `<tr role="row">${r.map((x, i) => `<td role="cell"${i ? ` data-l="${esc(t.c[i])}"` : ''}>${md(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${t.note ? `<p class="fine">${md(t.note)}</p>` : ''}`;
  const problem = (p, open) => `<details class="q" id="${p.id}"${open ? ' open' : ''}><summary>${esc(p.q)}</summary><div>${answer(p.a)}</div></details>`;

  const ticks = store(localStorage, 'gh-ticks') || {};
  const steps = (key, arr, title) => {
    const on = ticks[key] || [];
    return `<section class="sec"><div class="tick"><h2>${esc(title)}</h2><button type="button" data-reset="${key}" aria-label="Clear ticks for ${esc(title)}"${on.length ? '' : ' hidden'}>Clear ticks</button></div><ol class="steps">${arr.map((s, i) => `<li><div class="step"><input type="checkbox" data-tick="${key}" value="${i}" aria-labelledby="text-${key}-${i}" id="tick-${key}-${i}"${on.includes(i) ? ' checked' : ''}><label for="tick-${key}-${i}" aria-hidden="true"></label><span id="text-${key}-${i}">${md(s)}</span></div></li>`).join('')}</ol></section>`;
  };
  main.addEventListener('change', e => {
    const k = e.target.dataset.tick; if (!k) return;
    ticks[k] = [...main.querySelectorAll(`[data-tick="${k}"]:checked`)].map(x => +x.value);
    main.querySelector(`[data-reset="${k}"]`).hidden = !ticks[k].length; store(localStorage, 'gh-ticks', ticks);
  });

  // Pages
  const tries = ['PS5 not found', 'Save missing in game', 'CE-107113-3', 'Wrong save owner'];
  const first = ['the-upload-succeeded-but-the-save-is-missing-in-the-game', 'account-belongs-to-a-different-user', 'the-ps5-is-not-found', 'waiting-for-metadata-download-does-not-finish', 'my-job-waits-a-long-time'];
  const shortTitles = {
    'the-upload-succeeded-but-the-save-is-missing-in-the-game': 'Save missing after upload',
    'waiting-for-metadata-download-does-not-finish': 'Metadata download is stuck'
  };
  const home = () => `
    <section class="hero"><div><h1 tabindex="-1">How can we help?</h1><p>Search for a PS4 or PS5 error code, or describe what happened.</p></div>
      <form class="finder" id="ask" role="search" aria-label="Handbook"><textarea id="q" rows="1" aria-keyshortcuts="Control+k Meta+k" aria-describedby="search-hint" enterkeyhint="search" aria-label="Error code or problem" placeholder="Enter an error code or problem"></textarea>
        <button class="btn">Find the fix</button><div class="live" id="live" aria-live="polite" aria-relevant="additions text"></div></form>
      <div class="tries"><span>Try a search</span>${tries.map(t => `<button type="button" data-ask="${esc(t)}">${esc(t)}</button>`).join('')}<small id="search-hint">Search stays in your browser. Press Enter to search.</small></div>
    </section>
    <div class="two"><section><h2>Step-by-step guides</h2><ul class="rows">${GOALS.map(g => `<li><a ${to(g.id)}>${esc(g.t)}<small>${esc(g.d)}</small></a></li>`).join('')}</ul></section>
      <section><h2>Common problems</h2><ul class="rows">${first.map(id => { const a = Finder.byId(id); return `<li><a ${to(id)}>${esc(shortTitles[id] || a.t)}<small>${esc(STAGES[a.st])}</small></a></li>`; }).join('')}</ul><a class="all" ${to('problems')}>All problems</a></section></div>
    <section class="dir"><h2>All guides</h2><div>${GROUPS.map(g => `<section><h3>${esc(g.t)}</h3>${GUIDES.filter(x => x.g === g.id).map(x => `<a ${to(x.id)}>${esc(x.s)}</a>`).join('')}</section>`).join('')}</div></section>`;

  const flow = id => {
    const g = GOALS.find(x => x.id === store(sessionStorage, 'gh-goal')), i = g ? g.path.indexOf(id) : -1; if (i < 0 || g.path.length < 2) return '';
    const prev = g.path[i - 1], next = g.path[i + 1];
    return `<div class="flow"><span><a ${to(g.id)}>${esc(g.t)}</a>: part ${i + 1} of ${g.path.length}</span><div>${prev ? `<a class="btn quiet" ${to(prev)}>Back</a>` : ''}${next ? `<a class="btn" ${to(next)}>Next: ${esc(guide(next).s)}</a>` : `<button type="button" class="btn" data-endflow>Finish</button>`}</div></div>`;
  };
  const AUTH = ['No sign-in needed', 'Sign-in required', 'Runs in your browser, nothing is uploaded'];
  const page = (g, open) => `
    ${flow(g.id)}<p class="crumb"><a ${to('home')}>Help</a> / ${esc(group(g.g).t)}</p><h1 tabindex="-1">${esc(g.t)}</h1><p class="lead">${md(g.intro)}</p>
    ${g.url || g.menu ? `<div class="meta">${g.url ? `<a class="btn" href="${g.url}" target="_blank" rel="noopener">Open ${esc(g.url.replace(/^https:\/\/|\/$/g, ''))}</a><span>${AUTH[g.auth]}</span>` : ''}${g.menu ? `<span>In the app: <b>${esc(g.menu)}</b>${g.classic ? `, or <b>${esc(g.classic)}</b> in the “Garlic Classic” skin` : ''}</span>` : ''}</div>` : ''}
    ${g.custom === 'codes' ? codesPage() : g.custom === 'account' ? accountPage() : g.custom === 'downloads' ? downloadsPage(g) : ''}
    ${g.need ? `<section class="sec"><h2>What you need</h2>${list(g.need)}</section>` : ''}
    ${g.id === 'skins-privacy' || g.id === 'queue' ? tables(g) : ''}
    ${g.steps ? steps(g.id, g.steps, g.stepsTitle || 'Step by step') : ''}
    ${g.check ? `<section class="sec"><h2>Check the result</h2>${list(g.check, 'ok')}</section>` : ''}
    ${g.id === 'skins-privacy' || g.id === 'queue' ? '' : tables(g)}
    ${(g.extra || []).map((x, i) => x.steps ? steps(g.id + '-' + i, x.steps, x.h) : `<section class="sec"><h2>${esc(x.h)}</h2>${x.list ? list(x.list) : table(x)}</section>`).join('')}
    ${g.warn ? `<p class="note warn">${md(g.warn)}</p>` : ''}
    ${g.probs.length ? `<section class="sec"><h2>If something goes wrong</h2>${g.probs.map(p => problem(p, p.id === open)).join('')}</section>` : ''}
    ${g.tip ? `<div class="note"><h2>Good to know</h2><p>${md(g.tip)}</p></div>` : ''}
    ${g.go?.length ? `<section class="sec"><h2>Related guides</h2><div class="links">${g.go.map(x => `<a class="chip" ${to(x)}>${esc(guide(x).s)}</a>`).join('')}</div></section>` : ''}
    ${g.thanks ? `<p class="thanks">${md(g.thanks)}</p>` : ''}
    ${turn(g)}`;
  // Previous and next guide, in the order of the sidebar
  const order = GROUPS.flatMap(x => GUIDES.filter(g => g.g === x.id));
  const turn = g => { const i = order.indexOf(g), p = order[i - 1], n = order[i + 1];
    return `<nav class="turn" aria-label="More guides">${p ? `<a ${to(p.id)}><small>Previous</small>${esc(p.s)}</a>` : '<span></span>'}${n ? `<a class="next" ${to(n.id)}><small>Next</small>${esc(n.s)}</a>` : ''}</nav>`; };
  const tables = g => (g.tables || []).map(t => `<section class="sec">${t.h ? `<h2>${esc(t.h)}</h2>` : ''}${table(t)}</section>`).join('');

  const goal = g => `<p class="crumb"><a ${to('home')}>Help</a> / What do you want to do?</p><h1 tabindex="-1">${esc(g.t)}</h1><p class="lead">${esc(g.d)}.${g.id === 'goal-setup' ? '' : ' Keep an untouched copy of the original save before you start.'}</p>
    <ol class="route">${g.path.map(id => { const x = guide(id); return `<li><a ${to(id)}>${esc(x.t)}</a><p>${md(x.intro)}</p>${g.id === 'goal-edit' && id === 'unreal-editor' ? `<p>Not an Unreal Engine game? Use ${md('[[apollo]] or [[save-decrypters]]')} instead.</p>` : ''}</li>`; }).join('')}</ol><a class="btn" ${to(g.path[0])}>Start with: ${esc(guide(g.path[0]).s)}</a>`;

  const problems = () => `<p class="crumb"><a ${to('home')}>Help</a> / Fix a problem</p><h1 tabindex="-1">All problems</h1><p class="lead">Sorted by where it happens. Open one to see the fix.</p>
    ${Object.entries(STAGES).map(([k, t]) => `<section class="sec"><h2>${esc(t)}</h2>${Finder.stageAnswers(k).filter(a => !a.guide.dev).map(a => problem({ ...a.p, a: a.p.a, id: 'x-' + a.id })).join('')}</section>`).join('')}`;

  const codeRow = (ps4, ps5, m, a, note) => `<tr role="row"><td role="cell" class="code">${ps4 ? `<small>PS5</small><code>${esc(ps5)}</code><br><small>PS4</small><code>${esc(ps4)}</code>` : `<code>${esc(ps5)}</code>`}</td><td role="cell" data-l="Meaning"><b>${esc(m)}</b></td><td role="cell" data-l="What to do">${[].concat(a).map(md).join(' ')}${note ? ` <span class="fine">${md(note)}</span>` : ''}</td></tr>`;
  const codesPage = () => `<section class="sec"><h2><label for="codeq">Look up a code</label></h2><input class="codebox" id="codeq" type="search" aria-describedby="code-hint" autocomplete="off" autocapitalize="characters" autocorrect="off" enterkeyhint="search" spellcheck="false" placeholder="CE-107113-3 or a keyword"><p class="fine" id="code-hint">Enter a code or a keyword. Results appear as you type.</p><div id="coderes" aria-live="polite"></div></section>
    <section class="sec"><h2>Errors while transferring with GarlicTransfer</h2><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Code</th><th scope="col" role="columnheader">Meaning</th><th scope="col" role="columnheader">What to do</th></tr></thead><tbody role="rowgroup">${TRANSFER_CODES.map(c => codeRow('', c.codes[0], c.m, c.a, c.note)).join('')}</tbody></table></section>
    <section class="sec"><h2>Error codes related to saves</h2><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Code</th><th scope="col" role="columnheader">Meaning</th><th scope="col" role="columnheader">What to try</th></tr></thead><tbody role="rowgroup">${SAVE_CODES.map(c => codeRow(c[0], c[1], c[2] + (c[4] ? ' *' : ''), c[3])).join('')}</tbody></table><p class="fine">* The official list only has a technical name, and the meaning is derived from it. The solutions are general recommendations.</p></section>`;

  const downloadsPage = g => `<section class="sec"><h2>Choose a language</h2>
    <ul class="files">${g.files.map(([code, name, en, size]) => `
      <li><a href="${ROOT}downloads/garlic-handbook-${code}.pdf" download>
        <span><b lang="${code}">${esc(name)}</b>
        <small>${name === en ? '' : esc(en) + ', '}PDF, ${esc(size)}</small></span>
        <span class="download-label">Download</span>
      </a></li>`).join('')}</ul></section>`;

  // Account ID check
  const accountPage = () => `<section class="sec"><h2><label for="accq">Your account ID</label></h2><input class="codebox" id="accq" aria-describedby="account-hint" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="40" placeholder="0123456789abcdef"><p class="fine" id="account-hint">Enter 16 hexadecimal characters or a 17–20 digit decimal ID. Your text stays in this browser.</p><div id="accres" aria-live="polite"></div></section>`;
  // Same rules as GarlicTransfer: 16 hex characters, or the decimal number (17 to 20 digits) converted exactly.
  function readAccount(v) {
    const t = v.trim().replace(/^0x/i, '').replace(/[\s_-]/g, '').toLowerCase(), hex = /^[0-9a-f]+$/.test(t);
    if (!t) return null;
    if (/^0+$/.test(t)) return { bad: 'An account ID cannot consist of zeros only.' };
    if (hex && t.length === 16) return { id: t, say: 'The format is correct: 16 characters.' };
    if (hex && t.length === 15) return { id: '0' + t, say: 'It had only 15 characters, so a 0 was added at the front.' };
    if (/^\d{17,20}$/.test(t) && typeof BigInt === 'function' && BigInt(t) <= BigInt('0xffffffffffffffff')) return { id: BigInt(t).toString(16).padStart(16, '0'), say: 'This was the long decimal number. Here is the 16-character form.' };
    if (!hex) return { bad: 'Only the characters 0–9 and a–f are allowed. This may be the PSN name, which does not work here.' };
    return { bad: t.length < 15 ? `${t.length} characters are too few. An account ID has 16.` : `${t.length} characters are too many. An account ID has 16.` };
  }
  function checkAccount(v) {
    const r = readAccount(v), box = $('#accres');
    $('#accq').setAttribute('aria-invalid', String(Boolean(r?.bad)));
    if (!r) return box.innerHTML = '';
    box.innerHTML = r.bad ? `<p class="note warn">${esc(r.bad)}</p>` : `<div class="fix"><p class="done">${esc(r.say)}</p><p class="big">${r.id}</p><div class="acts"><button type="button" class="btn" data-copy="${r.id}">Copy ID</button><span role="status" class="copy-status"></span></div>
      <p class="fine">Reversed byte order: <code>${r.id.match(/../g).reverse().join('')}</code>. This is what <b>Swap Endian</b> in the Dashboard produces. You only need it if the game reports “Account belongs to a different user”.</p></div>`;
  }

  // The answer screen
  let state = { text: '', stage: '', skip: [] }, run = 0;
  const remember = () => store(sessionStorage, 'gh-ask', state);
  const stageChips = () => `<div class="links">${Object.entries(STAGES).map(([k, t]) => `<button type="button" class="chip" data-stage="${k}" aria-pressed="${state.stage === k}">${esc(t)}</button>`).join('')}</div>`;
  const lookups = code => `<a class="btn quiet" href="${SITE.lookup}?q=${encodeURIComponent(code)}&platform=all" target="_blank" rel="noopener">Look up on garlicsaves.com</a><a class="btn quiet" href="${SITE.sony}" target="_blank" rel="noopener">PlayStation support</a>`;
  const codeCard = x => {
    if (x.type === 'known') { const r = x.rows[0], other = (x.k.codes || []).filter(c => c !== x.k.code && c !== x.code);
      return `<div class="fix"><p class="big">${esc(x.code)}</p><p class="mean">${esc(x.k.m)}</p>${answer(x.k.a)}${x.k.derived ? '<p class="fine">The meaning is derived from the technical name of this code. The solution is a general recommendation.</p>' : ''}${x.k.note ? `<p class="fine">${md(x.k.note)}</p>` : ''}${r || other.length ? `<p class="fine">${other.length ? `Same error on the other console: <code>${esc(other.join(', '))}</code>. ` : ''}${r?.s ? `Technical name: <code>${esc(r.s)}</code>` : ''}</p>` : ''}</div>`; }
    if (x.type === 'listed') return `<div class="fix"><p class="big">${esc(x.code)}</p><p class="mean">${x.meaning ? esc(x.meaning) : 'Sony lists this code without a description'}</p>
      <p>${x.fam ? `This is ${esc(x.fam.what)}. ${md(x.fam.fix)}` : 'There is no written solution for this code yet. If it appeared during a transfer, search again with a short description of what you were doing.'}</p>
      <p class="fine">${x.fam ? 'General advice, based on the technical name of the code. ' : ''}${esc([...new Set(x.rows.map(r => r.p.toUpperCase()))].join(' and '))}${x.r.s ? `, <code>${esc(x.r.s)}</code>` : ''}, <code>${esc(x.r.h)}</code></p><div class="acts">${lookups(x.r.c)}</div></div>`;
    const kind = { NW: 'network', CE: 'console or game', NP: 'PlayStation Network', WS: 'PlayStation Network', SU: 'system update' }[x.code.slice(0, 2)];
    return `<div class="fix"><p class="big">${esc(x.code)}</p><p class="mean">${x.offline ? 'The code list could not be loaded' : 'Not in the code list'}</p><p>${x.offline ? 'Check your connection and try again, or use one of these pages:' : `Check that you typed it exactly as shown.${kind ? ` Codes that start with ${esc(x.code.slice(0, 2))} usually point to a ${kind} problem.` : ''} Try these pages:`}</p><div class="acts">${lookups(x.code)}</div></div>`;
  };
  const answerBody = a => a.kind === 'guide' ? `<p>${md(a.guide.intro)}</p>` : a.kind === 'code' ? answer(a.code.a) : answer(a.p.a);
  const more = (arr, title) => arr.length ? `<section class="sec"><h2>${title}</h2>${arr.map(a => `<details class="q"><summary>${esc(a.t)}</summary><div>${answerBody(a)}<div class="acts"><a class="btn quiet" ${to(a.kind === 'code' ? 'error-codes' : a.guide.id)}>${a.kind === 'code' ? 'All error codes' : `Open guide: ${esc(a.guide.s)}`}</a></div></div></details>`).join('')}</section>` : '';
  const human = `<section class="sec"><h2>Not solved?</h2><p class="asked">In GarlicTransfer, open <b>Help → Export a bug report</b>. It hides names, IDs and paths. Then attach it to a <a href="${SITE.issues}" target="_blank" rel="noopener">GitHub issue</a>, or ask on <a href="${SITE.discord}" target="_blank" rel="noopener">Discord</a>.</p></section>`;

  async function ask() {
    const me = ++run, r = Finder.ask(state.text, state);
    const shell = (title, body, rest = '') => `<p class="asked">Search: ${esc(state.text.length > 160 ? state.text.slice(0, 160) + '…' : state.text)}</p><h1 tabindex="-1">${title}</h1>${body}${rest}${human}`;
    if (r.codes.length) {
      main.innerHTML = shell('Loading the code list', '');
      const cards = await Promise.all(r.codes.slice(0, 4).map(Finder.explain)); if (me !== run) return;
      const own = new Set(cards.filter(c => c.k).map(c => 'code-' + c.k.codes.slice(-1)[0]));
      const rel = r.rest && r.sure !== 'low' ? r.list.map(x => x.a).filter(a => !own.has(a.id) && a.kind !== 'guide').slice(0, 3) : [];
      const fam = cards[0].fam?.guide || (cards[0].k && /\[\[([a-z0-9-]+)/.exec([].concat(cards[0].k.a).join(' '))?.[1]);
      main.innerHTML = shell(cards.length > 1 ? 'Error codes' : cards[0].type === 'unknown' ? 'Unknown error code' : 'Error code', cards.map(codeCard).join('') + (fam ? `<div class="acts"><a class="btn" ${to(fam)}>Open guide: ${esc(guide(fam).s)}</a></div>` : ''), more(rel, 'Matching problems'));
      return focusTop();
    }
    const [first, ...others] = r.list.filter((x, i) => !i || x.s > Math.max(.3, .6 * r.list[0].s)).map(x => x.a);
    if (!first || r.sure === 'low') {
      const pool = state.stage ? [...new Set([...r.list.filter(x => x.a.st === state.stage && x.s > .5).map(x => x.a), ...Finder.stageAnswers(state.stage)])].filter(a => !state.skip.includes(a.id) && !a.guide?.dev).slice(0, 7) : [];
      main.innerHTML = shell(state.stage ? 'Common problems here' : 'Where does it happen?', `<p class="lead lead-gap">${state.stage ? 'Open the one that matches, or choose another step.' : state.skip.length ? 'No other close match. Choose the step where it happens, or search again with more detail.' : 'No clear match for this text. Choose the step where it happens, or add a detail such as the exact message.'}</p>${stageChips()}`, state.stage ? more(pool, esc(STAGES[state.stage])) : more(r.list.slice(0, 3).map(x => x.a), 'Possible matches'));
      return focusTop();
    }
    const g = first.guide, link = first.kind === 'code' ? ['error-codes', 'All error codes'] : [g.id, (first.kind === 'guide' ? 'Open the guide: ' : 'Full guide: ') + g.s];
    const seen = new Set([first.id]), alt = others.filter(a => (a.kind !== 'guide' || a.guide.id !== g?.id) && !seen.has(a.id) && seen.add(a.id)).slice(0, 4);
    main.innerHTML = shell(esc(first.t), `<div class="fix">${first.kind === 'guide' && g.steps ? `<p>${md(g.intro)}</p>${answer(g.steps.slice(0, 3))}${g.steps.length > 3 ? `<p class="fine">${g.steps.length - 3} more steps in the guide.</p>` : ''}` : answerBody(first)}
      <div class="acts" id="verdict"><a class="btn" ${to(link[0])}>${esc(link[1])}</a><button type="button" class="btn quiet" data-solved>This solved it</button><button type="button" class="btn quiet" data-skip="${first.id}">Not my problem</button></div></div>`,
      more(alt, 'Similar problems') + `<section class="sec"><h2>Where does it happen?</h2>${stageChips()}</section>`);
    focusTop();
  }
  const places = {};
  let back = false, current = 'home', entry = 0;
  const focusTop = () => {
    const heading = main.querySelector('h1');
    const restore = back ? places[entry] || 0 : 0;
    back = false;
    heading?.focus({preventScroll:true});
    scrollTo(0, restore);
  };
  function start(text) {
    text = text.trim().slice(0, 1500); if (!text) return $(document.body.classList.contains('home') ? '#q' : '#barq').focus();
    state = { text, stage: '', skip: [] }; remember(); store(sessionStorage, 'gh-draft', null);
    if (current === 'ask') route(); else visit('ask');
  }

  // Keep the whole step tappable without nesting links inside a checkbox label.
  main.addEventListener('click', e => {
    const step = e.target.closest('.step');
    if (step && !e.target.closest('a, input, label') && !window.getSelection()?.toString()) {
      const control = step.querySelector('input');
      control.focus({preventScroll:true});
      control.click();
    }
  });
  main.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ask) start(d.ask);
    if (d.copy) copy(b, d.copy);
    if (d.stage) { state.stage = state.stage === d.stage ? '' : d.stage; state.skip = []; remember(); ask(); }
    if (d.skip) { state.skip.push(d.skip, Finder.byId(d.skip)?.guide?.id || d.skip); remember(); ask(); }
    if ('solved' in d) {
      $('#verdict').innerHTML = '<p tabindex="-1" class="done">Keep your backup until the game has loaded the save and saved again.</p>';
      $('#verdict p').focus();
    }
    if (d.reset) { ticks[d.reset] = []; store(localStorage, 'gh-ticks', ticks); main.querySelectorAll(`[data-tick="${d.reset}"]`).forEach(x => x.checked = false); b.hidden = true; main.querySelector(`[data-tick="${d.reset}"]`)?.focus(); }
    if ('endflow' in d) { store(sessionStorage, 'gh-goal', null); visit('home'); }
  });
  async function copy(b, text) {
    const status = b.nextElementSibling;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'ID copied.';
    } catch {
      status.textContent = 'Copy unavailable. Select the ID above and copy it manually.';
    }
  }
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'ask') start($('#q').value); if (e.target.id === 'barform') start($('#barq').value); });
  main.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); start(e.target.value); } });
  let wait = 0;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  main.addEventListener('input', e => {
    clearTimeout(wait);
    if (e.target.id === 'q') { grow(e.target); store(sessionStorage, 'gh-draft', e.target.value); wait = setTimeout(live, 140); }
    if (e.target.id === 'accq') checkAccount(e.target.value);
    if (e.target.id === 'codeq') wait = setTimeout(() => findCode(e.target.value), 160);
  });
  function live() {
    const box = $('#live'), v = $('#q')?.value.trim() || ''; if (!box) return;
    const r = v.length > 3 && Finder.ask(v), hits = r && !r.codes.length && r.sure !== 'low' ? r.list.slice(0, 3).filter(x => x.s > .6 * r.list[0].s).map(x => x.a) : [];
    box.innerHTML = hits.map(a => `<a ${to(a.kind === 'code' ? 'error-codes' : a.id)}><span>${esc(a.t)}</span><small>${esc(a.kind === 'code' ? 'Error codes' : a.guide.s)}</small></a>`).join('');
  }
  async function findCode(v) {
    const box = $('#coderes'), q = v.trim();
    if (!box) return;
    const me = ++run;
    if (q.length < 2) return box.innerHTML = '';
    const { codes } = Finder.codesIn(q);
    if (codes.length) { const x = await Finder.explain(codes[0]); if (me === run && box.isConnected) box.innerHTML = codeCard(x); return; }
    try {
      const rows = await Finder.search(q); if (me !== run || !box.isConnected) return;
      box.innerHTML = rows.length ? `<p class="fine">${rows.length > 40 ? `${rows.length.toLocaleString('en')} matches, the first 40 are shown. Add a word to narrow it down.` : rows.length + (rows.length > 1 ? ' matches' : ' match')}</p><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Code</th><th scope="col" role="columnheader">Console</th><th scope="col" role="columnheader">Technical name</th></tr></thead><tbody role="rowgroup">${rows.slice(0, 40).map(r => `<tr role="row"><td role="cell"><button type="button" class="chip" data-code="${esc(r.c)}">${esc(r.c)}</button></td><td role="cell" data-l="Console">${esc(r.p.toUpperCase())}</td><td role="cell" data-l="Technical name"><code>${esc(r.s || r.h)}</code>${r.d ? '<br>' + esc(r.d) : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="fine">No code matches. Try the exact code, or fewer words.</p>';
    } catch { if (me === run && box.isConnected) box.innerHTML = '<p class="fine">The code list could not be loaded. Check your connection and try again.</p>'; }
  }
  main.addEventListener('click', e => { const c = e.target.closest('[data-code]')?.dataset.code; if (c) { $('#codeq').value = c; $('#codeq').focus(); findCode(c); } });
  const drawer = $('#drawer'), menuButton = $('#menu');
  const desktop = matchMedia('(min-width:941px)');
  const menu = on => {
    if (on === document.body.classList.contains('open')) return;
    document.body.classList.toggle('open', on);
    menuButton.setAttribute('aria-expanded', String(on));
    $('#wrap').inert = $('.skip').inert = on;
    if (on) {
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Guide menu');
      $('#close-menu').focus();
    } else {
      for (const attr of ['role', 'aria-modal', 'aria-label']) drawer.removeAttribute(attr);
      (desktop.matches ? $('#side [aria-current]') || $('#side a') : menuButton).focus({preventScroll:true});
    }
  };
  document.addEventListener('keydown', e => {
    if (document.body.classList.contains('open')) {
      if (e.key === 'Escape') { e.preventDefault(); menu(false); }
      if (e.key === 'Tab') {
        const items = [...drawer.querySelectorAll('button, a[href], summary')]
          .filter(el => el.tagName === 'SUMMARY' || !el.closest('details:not([open])'));
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey ? e.target === first : e.target === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      ($('#q') || $('#barq')).focus();
    }
  });
  // Keep native details behavior when motion is reduced or unsupported.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = new Map();
  const finishMotion = () => {
    for (const [details, animation] of moving) {
      for (const effect of details.getAnimations({subtree: true})) effect.finish();
      animation.onfinish();
    }
  };
  calm.addEventListener('change', finishMotion);
  document.addEventListener('click', e => {
    const details = e.target.closest('summary')?.parentElement;
    if (details?.tagName !== 'DETAILS' || calm.matches || !details.animate) return;
    e.preventDefault();
    const from = details.offsetHeight;
    const open = !details.open || details.classList.contains('closing');
    moving.get(details)?.cancel();
    details.open = open;
    const to = details.offsetHeight;
    details.open = true;
    details.classList.toggle('closing', !open);
    details.style.overflow = 'hidden';
    const timing = { duration: Math.min(420, 220 + Math.abs(to - from) * .5), easing: 'cubic-bezier(.35,.1,.2,1)' };
    if (open) {
      for (const child of [...details.children].slice(1)) {
        child.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], timing);
      }
    }
    const animation = details.animate([{ height: from + 'px' }, { height: to + 'px' }], timing);
    moving.set(details, animation);
    animation.onfinish = () => {
      if (moving.get(details) !== animation) return;
      moving.delete(details);
      details.style.overflow = '';
      details.open = open;
      details.classList.remove('closing');
    };
  });
  desktop.addEventListener('change', () => menu(false));
  menuButton.onclick = () => menu(true);
  $('#close-menu').onclick = $('#shade').onclick = () => menu(false);

  // Navigation
  $('#side').innerHTML = `<a class="brand" ${to('home')}><img src="${ROOT}garlic.svg" alt="">Garlic Handbook</a><a class="n" ${to('home')}>Search for help</a><a class="n" ${to('problems')}>All problems</a><a class="n" ${to('download-guide')}>Download guide</a>` +
    GROUPS.map(g => `<details data-g="${g.id}"><summary>${esc(g.t)}</summary>${GUIDES.filter(x => x.g === g.id && x.id !== "download-guide").map(x => `<a class="n" ${to(x.id)}>${esc(x.s)}</a>`).join('')}</details>`).join('');
  $('#notice').innerHTML = md(SITE.notice + ' ' + SITE.version);
  $('#foot').innerHTML = `<a href="https://garlicsaves.com" target="_blank" rel="noopener">garlicsaves.com</a><a href="${SITE.discord}" target="_blank" rel="noopener">Discord</a><a href="https://github.com/earthonion/GarlicTransfer" target="_blank" rel="noopener">GitHub</a><a ${to('download-guide')}>Download guide</a><a href="${ROOT}handbook.html">Full HTML handbook</a><a ${to('about')}>Limits and sources</a>`;

  function route() {
    const id = current;
    finishMotion();
    menu(false); run++;
    const a = Finder.byId(id), g = guide(id) || (a?.kind === 'problem' && a.guide), go = GOALS.find(x => x.id === id);
    if (go) store(sessionStorage, 'gh-goal', go.id);
    const saved = id === 'ask' && (state.text ? state : store(sessionStorage, 'gh-ask'));
    const isHome = !g && !go && id !== 'problems' && !saved?.text;
    document.body.classList.toggle('home', isHome);
    if (isHome) document.querySelectorAll('#side details[open]').forEach(group => group.open = false);
    document.title = (g ? g.t : go ? go.t : id === 'problems' ? 'All problems' : saved?.text ? 'Search' : '') .replace(/(.)$/, '$1 | ') + 'Garlic handbook';
    document.querySelectorAll('#side a.n').forEach(x => { const on = x.dataset.to === (g ? g.id : isHome ? 'home' : id); on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); if (on && x.parentElement.tagName === 'DETAILS') x.parentElement.open = true; if (on) { const s = $('#side'), y = x.offsetTop; if (y < s.scrollTop || y > s.scrollTop + s.clientHeight - 60) s.scrollTop = y - s.clientHeight / 2; } });
    $('#barq').value = saved?.text || '';
    if (saved?.text) { state = saved; return ask(); }
    main.innerHTML = g ? page(g, id) : go ? goal(go) : id === 'problems' ? problems() : home();
    if (isHome) { const d = store(sessionStorage, 'gh-draft'); if (d) { $('#q').value = d; grow($('#q')); live(); } }
    if (g && id !== g.id) {
      const target = document.getElementById(id)?.querySelector('summary');
      if (target) { target.focus({preventScroll:true}); target.scrollIntoView({block:'center'}); }
    } else if (entry || back) focusTop();
  }
  // Print all answers, open or not
  let closed = [];
  addEventListener('beforeprint', () => { finishMotion(); closed = [...main.querySelectorAll('details:not([open])')]; closed.forEach(d => d.open = true); });
  addEventListener('afterprint', () => closed.forEach(d => d.open = false));

  document.querySelectorAll('link[rel*=icon]').forEach(x => { x.href = x.href; });
  // Going back returns to the same place on the page; a click starts at the top.
  const known = id => id === 'home' || id === 'problems' || id === 'ask' || guide(id) || GOALS.some(g => g.id === id) || Finder.byId(id)?.guide;
  const record = (how, id) => { const s = { to: id, entry }; PATHS ? history[how](s, '', url(id)) : history[how](s, ''); };
  function visit(id) { current = id; entry = Date.now(); back = false; record('pushState', id); route(); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.addEventListener('click', e => {
    if (e.target.closest('.skip')) { e.preventDefault(); main.focus(); main.scrollIntoView({block:'start'}); return; }
    const link = e.target.closest('a[data-to]'); if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link.dataset.to === current) { menu(false); scrollTo(0, 0); } else visit(link.dataset.to);
  });
  addEventListener('scroll', () => { places[entry] = scrollY; }, { passive: true });
  addEventListener('popstate', e => { if (!e.state?.to) return; current = e.state.to; entry = e.state.entry; back = true; route(); });
  // Links from the earlier version (…/#error-codes) still work and get the new address.
  const old = () => { const id = location.hash.slice(1); if (!known(id)) return false; current = id; try { history.replaceState({ to: id, entry }, '', PATHS ? url(id) : location.pathname); } catch { record('replaceState', id); } return true; };
  addEventListener('hashchange', () => { if (old()) route(); });

  // First page: the one from before a reload, or the folder this file is in
  if (!old()) {
    const name = document.documentElement.dataset.root ? location.pathname.replace(/\/(index\.html)?$/, '').split('/').pop() : 'home';
    current = history.state?.to || (name === 'search' ? 'ask' : known(name) ? name : 'home'); entry = history.state?.entry || 0;
    record('replaceState', current);
  }
  document.querySelectorAll('#bar .brand').forEach(x => { x.href = url('home'); x.dataset.to = 'home'; });
  route();
}
