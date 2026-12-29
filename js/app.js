const $ = (s) => document.querySelector(s);
const app = $('#app'), dialog = $('#dialog');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const day = (s) => new Date(s + 'T00:00');
const fmt = (s) => (s ? day(s).toLocaleDateString('pt-BR') : '');
let db, user = null, items = [];

function say(text) {
  $('#message').textContent = text;
  clearTimeout(say.timer);
  say.timer = setTimeout(() => ($('#message').textContent = ''), 5000);
}
const icons = () => window.lucide.createIcons();
const of = (kind) => items.filter((i) => i.kind === kind);
const card = (heading, body, cls = '') => `<section class="card ${cls}"><div class="card-header"><h2>${heading}</h2></div>${body}</section>`;
const bar = (g) => `<progress class="bar" max="${g.total || 1}" value="${g.done || 0}" aria-label="${esc(g.title)}"></progress>`;

async function load() {
  if (!user) return;
  const { data, error } = await db.from('items').select('*').order('date', { nullsFirst: false }).order('created_at');
  if (error) return say('Não foi possível carregar: ' + error.message);
  items = data;
  render();
}

function itemRow(i) {
  const info = [fmt(i.date), i.end_date && 'até ' + fmt(i.end_date), i.time?.slice(0, 5), STATUS[i.status],
    i.kind === 'meta' && `${i.done || 0} de ${i.total || 0}`].filter(Boolean).join(', ');
  return `<div class="item"><div><strong>${esc(i.title)}</strong><div class="muted">${info}</div><div class="muted">${esc(i.notes)}</div></div>
    <div class="row"><button class="btn" data-edit="${i.id}">Editar</button><button class="btn" data-delete="${i.id}">Excluir</button></div>
    ${i.kind === 'meta' ? bar(i) : ''}</div>`;
}

function weeks() {
  const today = day(new Date().toLocaleDateString('en-CA'));
  const s = of('semestre').filter((x) => x.date && x.end_date).pop();
  if (!s) return '<p>Cadastre o semestre, com início e fim, em <a href="#faculdade">Faculdade</a>.</p>';
  const week = 6048e5;
  const total = Math.max(1, Math.ceil((day(s.end_date) - day(s.date) + 864e5) / week));
  const now = Math.min(total, Math.max(0, Math.floor((today - day(s.date)) / week) + 1));
  const track = Array.from({ length: total }, (_, n) => `<li class="${n + 1 < now ? 'past' : n + 1 === now ? 'now' : ''}" title="Semana ${n + 1}"></li>`).join('');
  return `<p class="highlight">${now ? `Semana ${now} de ${total}` : 'Ainda não começou'}</p><ol class="weeks">${track}</ol>`;
}

const stats = (list) => `<dl class="stats">${Object.entries(STATUS).map(([k, label]) =>
  `<div><dt>${label}</dt><dd>${list.filter((i) => i.status === k).length}</dd></div>`).join('')}</dl>`;

function dashboard() {
  const h = new Date().getHours(), today = new Date().toLocaleDateString('en-CA');
  const next = items.filter((i) => ['rotina', 'tarefa'].includes(i.kind) && i.date >= today && i.status !== 'concluida').slice(0, 5);
  const quick = MODULES.slice(1).map((m) => `<a class="quick-link" href="#${m.id}"><i data-lucide="${m.icon}"></i><strong>${m.label}</strong></a>`).join('');
  return `<header class="page-header"><h1>${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}! Bem-vindo ao seu semestre.</h1>
    <p class="muted">${new Date().toLocaleDateString('pt-BR', { dateStyle: 'full' })}</p></header>
    <div class="grid">${card('Progresso do semestre', weeks(), 'wide')}
    ${card('Resumo de tarefas', stats(of('tarefa')))}
    ${card('Próximos compromissos', next.map((i) => `<div class="item"><span>${esc(i.title)}</span><span class="muted">${fmt(i.date)}</span></div>`).join('') || '<p>Nada agendado.</p>')}
    ${card('Metas semanais', of('meta').map((g) => `<div class="goal"><span>${esc(g.title)}</span><span class="muted">${g.done || 0} de ${g.total || 0}</span>${bar(g)}</div>`).join('') || '<p>Cadastre metas em <a href="#progresso">Meu progresso</a>.</p>', 'wide')}</div>
    <h2 class="section-title">Acesso rápido</h2><div class="quick-grid">${quick}</div>`;
}

let year = new Date().getFullYear();
let selected = new Date().toLocaleDateString('en-CA');

function calendar() {
  const today = new Date().toLocaleDateString('en-CA');
  const dated = items.filter((i) => ['rotina', 'tarefa'].includes(i.kind) && i.date);
  const marked = new Set(dated.map((i) => i.date));
  const months = Array.from({ length: 12 }, (_, m) => {
    const blanks = '<span></span>'.repeat(new Date(year, m, 1).getDay());
    const days = Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, n) => {
      const iso = `${year}-${String(m + 1).padStart(2, '0')}-${String(n + 1).padStart(2, '0')}`;
      const cls = [iso === today && 'today', marked.has(iso) && 'marked', iso === selected && 'selected'].filter(Boolean).join(' ');
      return `<button class="${cls}" data-day="${iso}" aria-label="${fmt(iso)}${marked.has(iso) ? ', com registro' : ''}">${n + 1}</button>`;
    }).join('');
    const name = new Date(year, m, 1).toLocaleDateString('pt-BR', { month: 'long' });
    return `<div class="month"><h3>${name}</h3><div class="days">${[...'DSTQQSS'].map((d) => `<span>${d}</span>`).join('')}${blanks}${days}</div></div>`;
  }).join('');
  const list = dated.filter((i) => i.date === selected).map(itemRow).join('') || '<p class="muted">Nada neste dia.</p>';
  return card(`Calendário ${year}`,
    `<div class="row"><button class="btn" data-year="-1">Ano anterior</button><button class="btn" data-year="1">Próximo ano</button></div><div class="months">${months}</div>`)
    + card(`Dia ${fmt(selected)}`, `<button class="btn primary" data-add-day>Adicionar neste dia</button>${list}`);
}

function page(m) {
  const sections = m.kinds.map((k) => card(KINDS[k][0],
    `<button class="btn primary" data-new="${k}">Adicionar</button>${of(k).map(itemRow).join('') || '<p class="muted">Nenhum registro ainda.</p>'}`)).join('');
  const summary = m.id !== 'progresso' ? '' : card('Tarefas', stats(of('tarefa'))) + card('Estudos', stats(of('estudo'))) + card('Carreira', stats(of('carreira')));
  return `<header class="page-header"><h1>${m.label}</h1></header><div class="stack">${m.id === 'rotina' ? calendar() : ''}${summary}${sections}</div>`;
}

function render() {
  if (!user) return;
  const current = MODULES.find((m) => m.id === location.hash.slice(1)) || MODULES[0];
  app.innerHTML = `<div class="layout"><button class="menu-button" data-menu aria-label="Menu"><i data-lucide="menu"></i></button>
    <aside class="sidebar"><p class="brand">Semester Planner <small>ADS 3.0</small></p><nav>${MODULES.map((m) =>
      `<a class="nav-item" href="#${m.id}" ${m === current ? 'aria-current="page"' : ''}><i data-lucide="${m.icon}"></i>${m.label}</a>`).join('')}
      <button class="btn" data-logout>Sair</button></nav></aside>
    <main class="content">${current.id === 'dashboard' ? dashboard() : page(current)}</main></div>`;
  icons();
}

function openForm(kind, item = {}) {
  const [name, fields] = KINDS[kind];
  const input = ([key, label, type]) => {
    const value = esc(item[key]);
    const req = key === 'title' ? 'required maxlength="200"' : '';
    if (type === 'textarea') return `<label>${label}<textarea name="${key}">${value}</textarea></label>`;
    if (type === 'status') return `<label>${label}<select name="${key}">${Object.entries(STATUS).map(([k, v]) =>
      `<option value="${k}" ${item[key] === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
    return `<label>${label}<input name="${key}" type="${type}" value="${value}" ${type === 'number' ? 'min="0"' : ''} ${req}></label>`;
  };
  dialog.innerHTML = `<form><h2>${name}</h2>${fields.map(input).join('')}<div class="row"><button class="btn primary">Salvar</button><button type="button" class="btn" data-close>Cancelar</button></div></form>`;
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const row = { kind };
    new FormData(e.target).forEach((v, k) => (row[k] = v === '' ? null : v));
    const { error } = item.id ? await db.from('items').update(row).eq('id', item.id) : await db.from('items').insert(row);
    if (error) return say('Não foi salvo: ' + error.message);
    dialog.close();
    say('Salvo');
    load();
  };
  dialog.showModal();
}

function loginScreen() {
  app.innerHTML = `<form class="auth"><h1>Semester Planner</h1><p class="muted">Entre para acessar seus dados.</p><br>
    <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
    <label>Senha<input name="password" type="password" minlength="8" autocomplete="current-password" required></label>
    <div class="row"><button class="btn primary" value="in">Entrar</button><button class="btn" value="up">Criar conta</button></div></form>`;
  app.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const cred = Object.fromEntries(new FormData(e.target));
    const up = e.submitter?.value === 'up';
    const { data, error } = up
      ? await db.auth.signUp({ ...cred, options: { emailRedirectTo: location.origin + location.pathname } })
      : await db.auth.signInWithPassword(cred);
    if (error) say(error.message);
    else if (up && !data.session) say('Confira seu e-mail para confirmar a conta.');
  };
}

app.addEventListener('click', async (e) => {
  const el = e.target.closest('button, .nav-item');
  if (!el) return;
  const { edit, delete: del, new: kind } = el.dataset;
  if ('menu' in el.dataset) $('.sidebar').classList.toggle('is-open');
  if (el.matches('.nav-item')) $('.sidebar').classList.remove('is-open');
  if ('logout' in el.dataset) await db.auth.signOut();
  if (kind) openForm(kind);
  if (el.dataset.day) { selected = el.dataset.day; render(); }
  if (el.dataset.year) {
    year += Number(el.dataset.year);
    selected = `${year}-01-01`;
    render();
  }
  if ('addDay' in el.dataset) openForm('rotina', { date: selected });
  if (edit) { const item = items.find((i) => i.id === edit); openForm(item.kind, item); }
  if (del && confirm('Excluir este registro?')) {
    const { error } = await db.from('items').delete().eq('id', del);
    if (error) say('Não foi excluído: ' + error.message); else load();
  }
});

function start() {
  if (!window.supabase || !window.lucide) return (app.innerHTML = '<p class="auth">Sem conexão. Conecte-se à internet e recarregue.</p>');
  if (!CONFIG.url || !CONFIG.key) return (app.innerHTML = '<p class="auth">Configure o Supabase em <strong>js/config.js</strong> (veja o README).</p>');
  db = window.supabase.createClient(CONFIG.url, CONFIG.key);
  let channel;
  db.auth.onAuthStateChange((_event, session) => setTimeout(() => {
    const next = session?.user || null;
    if (next && next.id === user?.id) return;
    user = next;
    items = [];
    dialog.close();
    if (channel) db.removeChannel(channel);
    if (!user) return loginScreen();
    render();
    load();
    channel = db.channel('items').on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, load).subscribe();
  }));
  window.addEventListener('hashchange', () => { render(); load(); });
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && load());
}
start();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
