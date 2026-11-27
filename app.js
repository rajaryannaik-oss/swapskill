/* SkillSwap – vanilla JS, no build step. Data persists in localStorage. */
const KEY = 'skillswap.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.trim().toLowerCase();
const splitSkills = t => [...new Set(t.split(',').map(s => s.trim()).filter(Boolean))];

/* ---------- Data ---------- */
function seed() {
  return {
    view: 'discover', tab: 'incoming', query: '',
    users: [
      { id: 'me', name: 'Raj Aryan Naik', city: 'Panipat', email: 'raj@example.com', bio: 'Student developer who enjoys building web apps.', offers: ['Web Development', 'Python'], wants: ['Guitar', 'Spanish', 'Photography'] },
      { id: 'u1', name: 'Aisha Khan', city: 'Delhi', email: 'aisha@example.com', bio: 'Freelance photographer and weekend guitarist.', offers: ['Guitar', 'Photography'], wants: ['Web Development'] },
      { id: 'u2', name: 'Carlos Ruiz', city: 'Madrid', email: 'carlos@example.com', bio: 'Spanish teacher moving into data work.', offers: ['Spanish'], wants: ['Python', 'Excel'] },
      { id: 'u3', name: 'Meera Iyer', city: 'Chennai', email: 'meera@example.com', bio: 'Yoga instructor and home cook.', offers: ['Yoga', 'Cooking'], wants: ['Python'] },
      { id: 'u4', name: 'Dev Malhotra', city: 'Pune', email: 'dev@example.com', bio: 'Video editor looking to eat better.', offers: ['Video Editing', 'Photography'], wants: ['Cooking'] },
      { id: 'u5', name: 'Sofia Rossi', city: 'Milan', email: 'sofia@example.com', bio: 'Designer who wants to code her own portfolio.', offers: ['UI Design', 'Italian'], wants: ['Web Development', 'Spanish'] },
      { id: 'u6', name: 'Tom Becker', city: 'Berlin', email: 'tom@example.com', bio: 'Musician teaching guitar for ten years.', offers: ['Guitar', 'Music Theory'], wants: ['Spanish', 'Video Editing'] },
      { id: 'u7', name: 'Nisha Rao', city: 'Bengaluru', email: 'nisha@example.com', bio: 'Marketer who writes for a living.', offers: ['Copywriting', 'SEO'], wants: ['Web Development', 'Photography'] }
    ],
    requests: [
      { id: 'r1', from: 'u2', to: 'me', message: 'Hi Raj, I can help you practise Spanish if you teach me Python basics.', status: 'pending', ts: Date.now() - 36e5 }
    ]
  };
}
let S = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage unavailable */ } }
const user = id => S.users.find(u => u.id === id);
const me = () => user('me');

/* ---------- Two-way matching rule ----------
   A skill counts when one person's OFFER equals the other person's WANT.
   mutual  = I can teach them something AND they can teach me something.
   partial = only one direction works. */
const overlap = (give, want) => give.filter(g => want.some(w => norm(w) === norm(g)));
function matchWith(other) {
  const m = me();
  const iTeach = overlap(m.offers, other.wants);
  const theyTeach = overlap(other.offers, m.wants);
  const type = iTeach.length && theyTeach.length ? 'mutual' : (iTeach.length || theyTeach.length) ? 'partial' : 'none';
  return { iTeach, theyTeach, type, score: iTeach.length + theyTeach.length + (type === 'mutual' ? 10 : 0) };
}
const others = () => S.users.filter(u => u.id !== 'me');
const pairRequest = id => S.requests.find(r => ((r.from === 'me' && r.to === id) || (r.from === id && r.to === 'me')) && r.status !== 'declined');

/* ---------- UI helpers ---------- */
const colors = ['#F4B942', '#D3E6F6', '#D8EEE3', '#F6D2C4', '#E3D9F2'];
const avatar = u => `<div class="av" style="background:${colors[[...u.name].reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length]}">${esc(u.name.split(' ').map(w => w[0]).slice(0, 2).join(''))}</div>`;
const chips = (arr, cls = '', hits = []) => `<div class="chips">${arr.length ? arr.map(s => `<span class="chip ${cls} ${hits.some(h => norm(h) === norm(s)) ? 'hit' : ''}">${esc(s)}</span>`).join('') : '<span class="lbl">None listed</span>'}</div>`;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function openModal(html) { $('#sheet').innerHTML = html; $('#modal').hidden = false; const f = $('#sheet textarea,#sheet button'); f && f.focus(); }
function closeModal() { $('#modal').hidden = true; }

function userCard(u) {
  const m = matchWith(u), req = pairRequest(u.id);
  const badge = m.type === 'mutual' ? '<span class="badge">Two-way match</span>' : m.type === 'partial' ? '<span class="badge part">One-way match</span>' : '';
  return `<article class="card ${m.type === 'mutual' ? 'mutual' : ''}">
    ${badge}
    <div class="who">${avatar(u)}<div><h3>${esc(u.name)}</h3><small>${esc(u.city)}</small></div></div>
    <div><div class="lbl">Offers</div>${chips(u.offers, '', m.theyTeach)}</div>
    <div><div class="lbl">Wants</div>${chips(u.wants, 'want', m.iTeach)}</div>
    <div class="actions">
      <button class="btn small" data-act="view" data-id="${u.id}">View profile</button>
      <button class="btn small primary" data-act="request" data-id="${u.id}" ${req ? 'disabled' : ''}>${req ? (req.status === 'accepted' ? 'Connected' : 'Request sent') : 'Request swap'}</button>
    </div></article>`;
}

/* ---------- Views ---------- */
const views = {
  discover() {
    const q = norm(S.query || '');
    const list = others().filter(u => !q || [u.name, u.city, u.bio, ...u.offers, ...u.wants].join(' ').toLowerCase().includes(q))
      .sort((a, b) => matchWith(b).score - matchWith(a).score);
    return `<div class="bar"><div><h2>Discover people</h2><p>Sorted by how well your skills fit. Highlighted skills are the ones that match.</p></div>
      <input class="search" id="search" type="search" placeholder="Search skill, name or city" value="${esc(S.query || '')}" aria-label="Search"></div>
      ${list.length ? `<div class="grid">${list.map(userCard).join('')}</div>` : '<div class="empty">No one matches that search. Try a different skill.</div>'}`;
  },
  matches() {
    const list = others().map(u => ({ u, m: matchWith(u) })).filter(x => x.m.type !== 'none').sort((a, b) => b.m.score - a.m.score);
    if (!list.length) return `<div class="bar"><h2>Your matches</h2></div><div class="empty">No matches yet. Add skills you offer and want in <b>My profile</b>.</div>`;
    return `<div class="bar"><div><h2>Your matches</h2><p>${list.filter(x => x.m.type === 'mutual').length} two-way, ${list.filter(x => x.m.type === 'partial').length} one-way.</p></div></div>
      ${list.map(({ u, m }) => { const req = pairRequest(u.id); return `<div class="row"><div class="head"><div class="who">${avatar(u)}<div><h3>${esc(u.name)}</h3><small>${esc(u.city)}</small></div></div>
        <span class="badge ${m.type === 'mutual' ? '' : 'part'}">${m.type === 'mutual' ? 'Two-way match' : 'One-way match'}</span></div>
        <div class="two"><div><div class="lbl">You can teach them</div>${chips(m.iTeach, '', m.iTeach)}</div><div><div class="lbl">They can teach you</div>${chips(m.theyTeach, 'want', m.theyTeach)}</div></div>
        <div class="actions"><button class="btn small" data-act="view" data-id="${u.id}">View profile</button>
        <button class="btn small primary" data-act="request" data-id="${u.id}" ${req ? 'disabled' : ''}>${req ? 'Request sent' : 'Request swap'}</button></div></div>`; }).join('')}`;
  },
  requests() {
    const inc = S.requests.filter(r => r.to === 'me'), out = S.requests.filter(r => r.from === 'me');
    const list = (S.tab === 'incoming' ? inc : out).sort((a, b) => b.ts - a.ts);
    const row = r => {
      const o = user(S.tab === 'incoming' ? r.from : r.to);
      return `<div class="row"><div class="head"><div class="who">${avatar(o)}<div><h3>${esc(o.name)}</h3><small>${new Date(r.ts).toLocaleString()}</small></div></div><span class="status ${r.status}">${r.status}</span></div>
        <div class="msg">${esc(r.message)}</div>
        ${r.status === 'accepted' ? `<div>Contact: <a href="mailto:${esc(o.email)}">${esc(o.email)}</a></div>` : ''}
        <div class="actions">
          ${S.tab === 'incoming' && r.status === 'pending' ? `<button class="btn small primary" data-act="accept" data-id="${r.id}">Accept</button><button class="btn small danger" data-act="decline" data-id="${r.id}">Decline</button>` : ''}
          ${S.tab === 'sent' && r.status === 'pending' ? `<button class="btn small" data-act="simulate" data-id="${r.id}">Simulate their reply (demo)</button><button class="btn small danger" data-act="cancel" data-id="${r.id}">Cancel</button>` : ''}
        </div></div>`;
    };
    return `<div class="bar"><div><h2>Swap requests</h2><p>Contact details are shared only after a request is accepted.</p></div></div>
      <div class="tabs"><button data-tab="incoming" class="${S.tab === 'incoming' ? 'on' : ''}">Received (${inc.length})</button><button data-tab="sent" class="${S.tab === 'sent' ? 'on' : ''}">Sent (${out.length})</button></div>
      ${list.length ? list.map(row).join('') : `<div class="empty">${S.tab === 'incoming' ? 'No requests received yet.' : 'You have not sent any requests. Find someone in Discover.'}</div>`}`;
  },
  profile() {
    const m = me();
    return `<div class="bar"><div><h2>My profile</h2><p>Others see this on Discover. Your email stays private until you accept a request.</p></div></div>
      <form class="profile" id="profile-form">
        <div class="two"><label>Full name<input name="name" required maxlength="60" value="${esc(m.name)}"></label><label>City<input name="city" maxlength="40" value="${esc(m.city)}"></label></div>
        <label>Email<input name="email" type="email" required value="${esc(m.email)}"></label>
        <label>Short bio<textarea name="bio" rows="3" maxlength="200">${esc(m.bio)}</textarea></label>
        <label>Skills I offer <span>Separate with commas, for example: Python, Cooking</span><input name="offers" value="${esc(m.offers.join(', '))}"></label>
        <label>Skills I want <span>Separate with commas</span><input name="wants" value="${esc(m.wants.join(', '))}"></label>
        <div><button class="btn primary" type="submit">Save profile</button></div>
      </form>`;
  }
};

function render() {
  $('#app').innerHTML = views[S.view]();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.view === S.view));
  $('#c-matches').textContent = others().filter(u => matchWith(u).type === 'mutual').length || '';
  $('#c-requests').textContent = S.requests.filter(r => r.to === 'me' && r.status === 'pending').length || '';
  const first = others().map(u => ({ u, m: matchWith(u) })).sort((a, b) => b.m.score - a.m.score)[0];
  $('#swap-demo').innerHTML = first && first.m.type === 'mutual'
    ? `<div class="side">${avatar(me())}<b>You</b><span>teach ${esc(first.m.iTeach[0])}</span></div><div class="arrows">⇄</div><div class="side">${avatar(first.u)}<b>${esc(first.u.name.split(' ')[0])}</b><span>teaches ${esc(first.m.theyTeach[0])}</span></div>`
    : `<div class="side"><b>Add skills</b><span>to see a live match here</span></div>`;
  save();
}
function go(view) { S.view = view; render(); window.scrollTo({ top: view === 'discover' ? 0 : document.querySelector('main').offsetTop - 80, behavior: 'smooth' }); }

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const v = e.target.closest('[data-view]'); if (v) { e.preventDefault(); return go(v.dataset.view); }
  const t = e.target.closest('[data-tab]'); if (t) { S.tab = t.dataset.tab; return render(); }
  if (e.target === $('#modal') || e.target.closest('[data-close]')) return closeModal();
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = b.dataset.id, act = b.dataset.act;
  if (act === 'view') {
    const u = user(id), m = matchWith(u);
    openModal(`<div class="who">${avatar(u)}<div><h3>${esc(u.name)}</h3><small>${esc(u.city)}</small></div></div><p>${esc(u.bio)}</p>
      <div><div class="lbl">Offers</div>${chips(u.offers, '', m.theyTeach)}</div><div><div class="lbl">Wants</div>${chips(u.wants, 'want', m.iTeach)}</div>
      <div class="actions"><button class="btn small primary" data-act="request" data-id="${id}" ${pairRequest(id) ? 'disabled' : ''}>Request swap</button><button class="btn small" data-close>Close</button></div>`);
  }
  if (act === 'request') {
    const u = user(id), m = matchWith(u);
    const def = m.type === 'mutual' ? `Hi ${u.name.split(' ')[0]}, I can teach you ${m.iTeach.join(', ')} and I would love to learn ${m.theyTeach.join(', ')}. Interested?` : `Hi ${u.name.split(' ')[0]}, I would like to swap skills with you. Interested?`;
    openModal(`<h3>Request a swap with ${esc(u.name)}</h3><form id="req-form" data-id="${id}"><label>Your message<textarea name="message" rows="4" maxlength="300" required>${esc(def)}</textarea></label>
      <div class="actions" style="margin-top:12px"><button class="btn primary" type="submit">Send request</button><button class="btn" type="button" data-close>Cancel</button></div></form>`);
  }
  const r = S.requests.find(x => x.id === id);
  if (act === 'accept') { r.status = 'accepted'; toast('Request accepted. Contact details unlocked.'); render(); }
  if (act === 'decline') { r.status = 'declined'; toast('Request declined.'); render(); }
  if (act === 'cancel') { S.requests = S.requests.filter(x => x.id !== id); toast('Request cancelled.'); render(); }
  if (act === 'simulate') { r.status = 'accepted'; toast(`${user(r.to).name} accepted your request.`); render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'search') { S.query = e.target.value; const pos = e.target.selectionStart; render(); const s = $('#search'); s.focus(); s.setSelectionRange(pos, pos); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === 'profile-form') {
    Object.assign(me(), { name: f.get('name').trim(), city: f.get('city').trim(), email: f.get('email').trim(), bio: f.get('bio').trim(), offers: splitSkills(f.get('offers')), wants: splitSkills(f.get('wants')) });
    toast('Profile saved.'); render();
  }
  if (e.target.id === 'req-form') {
    const to = e.target.dataset.id;
    if (pairRequest(to)) return closeModal();
    S.requests.push({ id: 'r' + Date.now(), from: 'me', to, message: f.get('message').trim(), status: 'pending', ts: Date.now() });
    closeModal(); S.tab = 'sent'; toast('Request sent.'); render();
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
render();
