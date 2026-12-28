/*
   Garlic handbook: credits
   Created and written by @mvknd (https://x.com/mvknd)
   Special thanks to @NBA7 and @Yesch for their valuable help and checking
   Full list: CREDITS.md
*/
// Matches the text a visitor enters to a problem or guide in content.js.
// New wording: add a phrase to the k list of that problem.
const Finder = (() => {
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');
  const plain = s => s.replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([a-z0-9-]+)\]\]/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '');

  // Different wordings of the same thing. The order matters.
  const REWRITE = [
    [/[’‘`´]/g, "'"], [/\bre[\s-]?sign/g, 'resign'], [/\bre[\s-]?region/g, 'reregion'], [/\bsign(ed|ing)?[\s-]?in\b|\blog(ged|ging)?[\s-]?in\b/g, 'login'],
    [/\bplay\s?station\s?5\b|\bps\s5\b/g, 'ps5'], [/\bplay\s?station\s?4\b|\bps\s4\b/g, 'ps4'], [/\bplay\s?station\b(?! (network|store|support))/g, 'ps5'],
    [/\bsce[\s_-]sys\b/g, 'scesys'], [/\bparam[\s._-]sfo\b/g, 'paramsfo'], [/\bsdimg_?\w*/g, 'sdimg'], [/\.(bin|sav|zip)\b/g, ' $1'], [/\bgta\s?(6|vi)\b/g, 'gta6'],
    [/\bwi[\s-]?fi\b/g, 'network'], [/\bfree up\b/g, 'freeup'], [/\b\d+\s?(mb|gb|megabytes?)\b/g, 'too large'], [/\b(big|bigger|huge)\b/g, 'large'], [/\b(website|site|web page|webpage)\b/g, 'website'], [/\bback(ing|ed)?[\s-]up\b/g, 'backup'], [/\bjailbreak/g, 'jailbreak'], [/\bpower[\s-]?button\b/g, 'powerbutton'], [/\btitle[\s-]?ids?\b|\bgame[\s-]?ids?\b/g, 'titleid'],
    [/\b(account|acc|psn|user)[\s-]?ids?\b/g, 'accountid'], [/\bsub(scription)?s?\b/g, 'subscription'],
    [/\b(some(one|body)( else)?'?s?|friend'?s?|another|other|different|new|second|wrong|my brother'?s?)\s+(psn\s+)?(account|acc|user|profile)s?\b/g, 'otheraccount'],
    [/\bsaves?\s+(from|of|by)\s+(a |my )?(friend|someone|somebody|other people)( else)?\b/g, 'save otheraccount'],
    [/\b(friend|someone else|somebody else)'?s\s+(save|game)/g, 'otheraccount $2'],
    [/\b(another|other|different|wrong)\s+(region|country|edition|version)\b/g, 'region otheredition'], [/\b(us|usa|eu|european|american|japanese|asian|jp|uk)\s+(save|version|disc|copy|game|edition)\b/g, 'region $2'],
    [/\b(not|never|no longer|n't|cant|cannot|can not|can't|dont|don't|doesnt|doesn't|isnt|isn't|wont|won't|didnt|didn't|arent|aren't)\s+(\w+\s+){0,2}?(show|showing|shows|shown|appear|appearing|appears|visible|there|see|seeing|sees|display|displayed|find|finding|finds|found|listed|detect|detecting|detects|detected|recognise|recognize|recognized|recognizing|pop|exist)(\s+(up|in there))?\b/g, ' $2 notfound '],
    [/\bno (save|console|user|game|ps5|device|file)s?\s*(data)?\s*(found|detected|listed)?\b/g, '$1 notfound '], [/\b(nothing|nowhere)\s*(shows?( up)?|appears?|found|there|in the list)?/g, ' notfound '],
    [/\b(missing|gone|disappeared|disappears|vanished|lost|invisible|absent|unable to (find|see|locate|detect))\b/g, 'notfound'],
    [/notfound\s+(up\s+)?(my |the |a |any )*(ps5|console)s?\b(?! (save|version|game))/g, 'nops5 notfound'], [/\b(ps5|console)s?\s+(is |are |was |isn't |just |still )*\s*(\w+ )?notfound/g, 'nops5 notfound'],
    [/\b(takes?|taking|took)\s+(too\s+|so\s+|very\s+|a\s+)?(long|forever|ages|while)( time)?\b|\bfor (hours|ages|ever)\b|\bforever\b/g, 'stuck slow'],
    [/\b(stuck|hangs?|hanging|frozen|freezes|freezing|never (finish(es)?|ends?|completes?|loads?)|not (finish(ing)?|loading|moving|progressing)|(doesn't|does not|doesnt|won't|wont) (finish|end|complete|load|move))\b/g, 'stuck'],
    [/\b(corrupt(ed|ion|s)?|damaged|broken)\b/g, 'corrupt'], [/\b(unreadable|gibberish|garbage|scrambled|random (characters|symbols|letters)|nonsense)\b/g, 'unreadable'],
    [/\b(fail(s|ed|ing|ure)?|error(s|ed)?|not work(ing)?|(doesn't|doesnt|does not|won't|wont|didn't|didnt|not|isn't|isnt) (work|working|function)|unsuccessful|problem|issue|trouble)\b/g, 'fail'],
    [/\b(reject(s|ed|ing)?|refus(e|es|ed|ing)|den(y|ied|ies)|declin(e|es|ed)|not accept(ed|ing)?|(doesn't|doesnt|won't|wont) accept)\b/g, 'reject'],
    [/\b(copy|move|get|take|pull|grab|save|transfer|bring|download|export|back up|backup)(ing|ed)?\s+(\w+\s+){0,3}(off|from|out of)\s+(\w+\s+)?(ps5|console)\b/g, 'download save from ps5'], [/\bps5 to (my )?(pc|computer|laptop)\b/g, 'download save from ps5'],
    [/\b(copy|move|get|put|send|transfer|install|import|inject|load|bring|upload)(ing|ed|s)?\s+(\w+\s+){0,4}(on|onto|to|into|in|back on|back to)\s+(\w+\s+)?(ps5|console)\b/g, 'upload save ps5'], [/\b(pc|computer|laptop) to (my )?ps5\b/g, 'upload save ps5'],
    [/\b(send|sent|sending|import(ed|ing)?|inject(ed|ing)?|transferr?(ed|ing)?|transfers)\b/g, 'transfer'], [/\b(uploads|uploaded|uploading)\b/g, 'upload'], [/\b(downloads|downloaded|downloading)\b/g, 'download'],
    [/\b(modif(y|ied|ying)|chang(e|ed|ing)|hex edit(or|ing|ed)?|edit(ed|ing|or|s)?|tweak(ed|ing)?)\b/g, 'edit'], [/\b(cheats?|codes? for|mods?|hacks?|trainer)\b/g, 'cheat'], [/\b(cash|gold|coins?|money|currency|credits)\b/g, 'money'],
    [/\b(price|prices|cost|costs|expensive|how much|pay|paid|premium|subscribe)\b/g, 'price'], [/\b(ban|bans|banned|banning|suspended|suspension)\b/g, 'ban'],
    [/\b(crash|crashes|crashed|crashing)\b/g, 'crash'], [/\b(remove|removed|delet(e|es|ed|ing)|erase|wipe)\b/g, 'delete'], [/\b(replace|overwrit(e|es|ten)|override)\b/g, 'replace'],
    [/\b(mac|macos|macbook|osx|imac)\b/g, 'macos'], [/\b(jailbroken|jailbreak|jailbreaking|jb|hen|exploit)\b/g, 'jailbreak'], [/\b(connect(s|ed|ing|ion)?|link(ed|ing)?)\b/g, 'connect'], [/\b(pair(s|ed|ing)?)\b/g, 'pair'],
    [/\b(crypted|encrypt(ed|ing|ion|s)?)\b/g, 'encrypt'], [/\b(decrypt(ed|ing|ion|s)?|unencrypted|unlock save)\b/g, 'decrypt'], [/\b(closed|offline|down|unavailable)\b/g, 'closed'], [/\b(pc|computer|laptop|desktop)\b/g, 'pc']
  ];
  const STOP = new Set('a an the i im me my mine we you your it its it s t is am are was were be been being do does did done has have had having and or but if then so that this these those of for to in on at by with as from up down out into just really very please help hi hello hey need want wanna trying try tried get got getting keep keeps how what why when where who which can could would should will there here they he she them now still also after before again any some no not when im ive id ll ve m re while says say said shows show message tell tells something thing anyone know because about than too only even all go going went make'.split(' '));
  const stem = w => { if (w.length > 3 && !/ss$/.test(w)) w = w.replace(/ies$/, 'y').replace(/([sx]|ch|sh)es$/, '$1').replace(/s$/, ''); if (w.length > 5) w = w.replace(/(ing|ed)$/, ''); return w.length > 3 ? w.replace(/e$/, '') : w; };
  const rewrite = text => { let s = ' ' + text.toLowerCase() + ' '; for (const [a, b] of REWRITE) s = s.replace(a, b); return s; };
  const words = text => rewrite(text).replace(/'/g, '').split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w)).map(stem);

  // Damerau-Levenshtein, stops early above max.
  const distance = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = [], p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        low = Math.min(low, c[j]);
      }
      if (low > max) return max + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  };

  // Everything that can be an answer.
  const answers = [];
  for (const g of GUIDES) {
    answers.push({ id: g.id, kind: 'guide', t: g.t, guide: g, st: '', phrases: [g.t, g.s, ...(g.k || [])], body: plain(g.intro + ' ' + (g.steps || []).join(' ')) });
    for (const p of g.probs) { p.id = slug(p.q); answers.push({ id: p.id, kind: 'problem', t: p.q, guide: g, st: p.st, p, phrases: [p.q, ...(p.k || [])], body: plain([].concat(p.a).join(' ')) }); }
  }
  for (const c of TRANSFER_CODES) answers.push({ id: 'code-' + c.codes[0], kind: 'code', t: c.codes[0] + ': ' + c.m, code: { ...c, code: c.codes[0] }, st: c.st, phrases: [c.m, ...c.k], body: plain([].concat(c.a).join(' ')) });
  for (const [a, b, m, fix, derived] of SAVE_CODES) answers.push({ id: 'code-' + b, kind: 'code', t: m, code: { code: b, codes: [a, b], m, a: fix, derived }, st: 'game', low: 1, phrases: [m], body: plain(fix) });

  const df = {};
  for (const a of answers) {
    a.ph = a.phrases.map(x => [...new Set(words(x))]).filter(x => x.length);
    a.bw = new Set(words(a.body));
    for (const w of new Set([...a.ph.flat(), ...a.bw])) df[w] = (df[w] || 0) + 1;
  }
  const vocab = Object.keys(df);
  // Words that appear everywhere say little about the problem.
  const COMMON = Object.fromEntries(Object.entries({ save: .35, ps5: .45, game: .5, fail: .55, file: .6, garlicsave: .3, garlictransfer: .3, garlic: .3, app: .5, pc: .6, use: .3, see: .3, ps4: .9, work: .3, open: .7, data: .5, click: .3, button: .5, start: .4, choose: .3 }).map(([w, v]) => [stem(w), v]));
  const idf = w => (COMMON[w] ?? 1) * Math.log(1 + answers.length / (df[w] || .5)) ;

  const fix = w => {                                   // typos
    if (df[w] || w.length < 4 || /\d/.test(w)) return w;
    const max = w.length > 7 ? 2 : 1; let best = w, bd = max + 1;
    for (const v of vocab) if (v.length > 3 && v[0] === w[0] || v.length > 5) { const d = distance(w, v, max); if (d <= max && (d < bd || d === bd && df[v] > (df[best] || 0))) { bd = d; best = v; } }
    return best;
  };
  // Correct obvious typos before the rewriting, because the rewriting needs whole words.
  const LEX = 'doesnt showing appear appearing found detected missing disappeared corrupted corrupt encrypted encrypt decrypt decrypted account region another different upload uploaded download downloaded transfer finished connection pairing jailbreak jailbroken working playstation console banned firewall metadata waiting stuck profile button invalid characters priority license password unreadable'.split(' ');
  const LEXSET = new Set(LEX);
  const spell = text => text.replace(/[a-z]{5,}(?!['’a-z])/gi, m => { const w = m.toLowerCase(); if (LEXSET.has(w) || df[stem(w)]) return m; for (const v of LEX) if (v[0] === w[0] && distance(w, v, w.length > 7 ? 2 : 1) <= (w.length > 7 ? 2 : 1)) return v; return m; });

  const STAGE_HINT = {
    setup: /\bpair|\bauthori[sz]|find playstation|firewall|discover|\binstall(ing)? (the )?app|locate/i, download: /download|from (the |my )?ps5|metadata|browse/i,
    website: /web ?site|garlicsaves\.com|\bjob\b|profile|dashboard|\bzip\b/i, edit: /\bedit|chang|modif|cheat|hex/i, upload: /upload|to (the |my )?ps5|onto|start transfer/i,
    game: /in[- ]?game|in the game|game (says|shows|doesn|does not|wont|won't|crash)/i, queue: /queue|waiting|priority|workers?\b/i
  };

  function rank(text, stage, skip = []) {
    const q = [...new Set(words(spell(text)).map(fix))];
    const total = q.reduce((s, w) => s + idf(w), 0) || 1, set = new Set(q);
    const out = [];
    for (const a of answers) {
      if (skip.includes(a.id)) continue;
      let best = 0;
      for (const ph of a.ph) {
        let hit = 0, all = 0; let peak = 0, key = ''; for (const w of ph) { const v = idf(w); all += v; if (v > peak) peak = v, key = w; if (set.has(w)) hit += v; }
        if (!hit) continue;
        const inPhrase = hit / all, inQuery = hit / total;
        best = Math.max(best, (.5 * inPhrase + .5 * inQuery) * Math.min(1, .45 + hit / 8) * (set.has(key) ? 1 : .75)); // the phrase's most telling word should be there
      }
      let any = 0; const keys = new Set(a.ph.flat());
      for (const w of q) any += keys.has(w) ? idf(w) : a.bw.has(w) ? .4 * idf(w) : 0;
      let s = .7 * best + .3 * any / total;
      if (stage) s = (a.st === stage ? s + .22 : a.kind === 'guide' ? s * .8 : s * .55);
      else for (const k in STAGE_HINT) if (a.st === k && STAGE_HINT[k].test(text)) s *= 1.08;
      if (a.p?.top) s *= 1.06;
      if (a.low) s *= .72;
      if (a.guide?.dev) s *= .85;
      if (s > .08) out.push({ a, s });
    }
    out.sort((x, y) => y.s - x.s);
    if (out[0]?.a.kind === 'guide' && q.some(w => ['notfound', 'fail', 'stuck', 'reject', 'corrupt'].includes(w))) {                  // a concrete fix beats the guide it belongs to when both fit about equally
      const i = out.findIndex(x => x.a.kind === 'problem' && x.a.guide === out[0].a.guide && x.s > .85 * out[0].s);
      if (i > 0 && i < 4) { const [p] = out.splice(i, 1); p.s = out[0].s; out.unshift(p); }
    }
    return { list: out, q };
  }

  // Error codes
  let db = null, loading = null;
  const CODES_URL = new URL('codes.js', document.currentScript ? document.currentScript.src : location.href).href;
  // The list is a script, so it also loads when the site is opened by double-click.
  const readList = () => new Promise((ok, no) => { const el = document.createElement('script'); el.src = CODES_URL; el.onload = () => ok(window.CODES_CSV); el.onerror = () => { el.remove(); no(Error('codes.js')); }; document.head.append(el); });
  const load = () => loading = loading || readList().then(t => {
    db = t.trim().split('\n').slice(1).map(l => { const [p, c, h, s, ...d] = l.split(','); return { p, c, h, s, d: d.join(',') === '-' ? '' : d.join(',') }; }); return db;
  }).catch(e => { loading = null; throw e; });

  function codesIn(text) {
    const found = [], add = c => found.includes(c) || found.push(c); let rest = text;
    rest = rest.replace(/\b(CE|NW|WS|SU|NP|E1|WC|WV)[\s_:-]*(\d{5,6})(?:[\s_-]*(\d))?\b/gi, (m, a, n, d) => { // CE-107113-3, ce 107113 3, ce1071133
      if (!d && n.length === 6 && +n > 150000) { d = n[5]; n = n.slice(0, 5); }
      add(`${a.toUpperCase()}-${n}${d ? '-' + d : ''}`); return ' '; });
    rest = rest.replace(/\b(CE|NW|WS|SU|NP)(\d{6})(\d)\b/gi, (m, a, n, d) => { add(`${a.toUpperCase()}-${n}-${d}`); return ' '; });
    rest = rest.replace(/(^|[^\w-])(\d{5,6})-(\d)\b/g, (m, x, n, d) => { add(`CE-${n}-${d}`); return ' '; });        // prefix left out
    rest = rest.replace(/\b0x([0-9a-f]{1,8})\b/gi, (m, h) => { add('0x' + (h.length > 2 ? h.toUpperCase() : h.toLowerCase())); return ' '; });
    rest = rest.replace(/\b(8[0-9a-f]{7})\b/gi, (m, h) => { if (!/[a-f]/i.test(h)) return m; add('0x' + h.toUpperCase()); return ' '; });
    rest = rest.replace(/\bSCE_[A-Z0-9_]{4,}\b/gi, m => { add(m.toUpperCase()); return ' '; });
    return { codes: found, rest: rest.replace(/\s+/g, ' ').trim() };
  }
  const curated = code => {
    const c = code.replace(/^(NW-102264)-\d$/, '$1');
    const t = TRANSFER_CODES.find(x => x.codes.some(y => y.toLowerCase() === c.toLowerCase()) || (/^\D+-\d+$/.test(c) && x.codes.some(y => y.startsWith(c + '-'))));
    if (t) return { ...t, code: t.codes[0] };
    const s = SAVE_CODES.find(x => x[0] === c || x[1] === c || (/^\D+-\d+$/.test(c) && (x[0].startsWith(c + '-') || x[1].startsWith(c + '-'))));
    return s && { code: [s[0], s[1]].find(y => y.startsWith(c)) || c, codes: [s[0], s[1]], m: s[2], a: s[3], derived: s[4] };
  };
  const inDb = code => (db || []).filter(r => r.c === code || r.h === code || r.s === code || (/^\D+-\d+$/.test(code) && r.c.startsWith(code + '-')));
  const readable = s => s.replace(/^\*?SCE_/, '').replace(/_ERROR_|_ERROR$|_/g, ' ').trim().toLowerCase().replace(/^./, c => c.toUpperCase());

  async function explain(code) {
    let k = curated(code), rows = [], offline = false;
    if (!/^0x.{1,2}$/.test(code)) try { await (k ? Promise.race([load(), new Promise(r => setTimeout(r, 900))]) : load()); rows = inDb(code); } catch { offline = true; } // a code with a written fix doesn't wait for the big list
    if (!k && rows.length) for (const r of rows) if (k = curated(r.c)) break;          // 0x809F000F → CE-107113-3
    if (k) { if (!rows.length && db) rows = inDb(k.code); return { type: 'known', code, k, rows, offline }; }
    if (rows.length) {
      const r = rows.find(x => x.s) || rows[0], f = FAMILIES.find(x => x[0].test(r.s));
      return { type: 'listed', code, r, rows, meaning: r.d || (r.s ? readable(r.s) : ''), fam: f && { what: f[1], fix: f[2], guide: f[3] } };
    }
    return { type: 'unknown', code, offline };
  }

  function ask(text, { stage = '', skip = [] } = {}) {
    const { codes, rest } = codesIn(text);
    const { list, q } = rank(rest || (codes.length ? '' : text), stage, skip);
    const top = list[0]?.s || 0, gap = top - (list[1]?.s || 0);
    const real = q.filter(w => df[w] && (COMMON[w] ?? 1) > .6);
    const sure = skip.length && top < .65 ? 'low' : top > .52 && real.length > 0 ? (gap > .05 || top > .7 ? 'high' : 'medium') : top > .3 && real.length > 0 ? 'medium' : 'low';
    return { codes, rest, list: list.slice(0, 7), sure, seen: q };
  }
  const stageAnswers = stage => answers.filter(a => a.st === stage && a.kind === 'problem').sort((a, b) => (b.p.top || 0) - (a.p.top || 0));
  return { ask, explain, load, answers, stageAnswers, slug, plain, codesIn, byId: id => answers.find(a => a.id === id), search: async t => { await load(); const u = t.trim().toUpperCase(), ws = u.split(/\s+/); return db.filter(r => { const h = (r.c + ' ' + r.h + ' ' + r.s + ' ' + r.d).toUpperCase(); return ws.every(w => h.includes(w)); }); } };
})();
