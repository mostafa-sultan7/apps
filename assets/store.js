(() => {
  // ----- home: search + category filter -----
  const chips = [...document.querySelectorAll('.chip')];
  const cards = [...document.querySelectorAll('.cat-sec .card')];
  const input = document.querySelector('.search input');
  const params = new URLSearchParams(location.search);
  let cat = params.get('cat') || 'All';
  let q = (params.get('q') || '').trim().toLowerCase();
  if (input && q) input.value = params.get('q');

  function apply() {
    if (!cards.length) return;
    let shown = 0;
    cards.forEach(c => {
      const ok = (cat === 'All' || c.dataset.cat === cat) && (!q || c.dataset.name.includes(q));
      c.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll('.cat-sec').forEach(s => {
      s.hidden = ![...s.querySelectorAll('.card')].some(c => !c.hidden);
    });
    chips.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === cat)));
    const count = document.querySelector('.count');
    if (count) count.textContent = shown === 1 ? count.dataset.one : count.dataset.many.replace('{n}', shown);
    document.querySelector('.empty').hidden = shown > 0;
  }

  chips.forEach(b => b.addEventListener('click', () => {
    cat = b.dataset.f;
    const u = new URL(location.href);
    cat === 'All' ? u.searchParams.delete('cat') : u.searchParams.set('cat', cat);
    history.replaceState(null, '', u);
    apply();
  }));

  if (input && cards.length) {
    // on the home page, search filters in place instead of reloading
    input.form.addEventListener('submit', ev => { ev.preventDefault(); document.getElementById('apps').scrollIntoView(); });
    input.addEventListener('input', () => {
      q = input.value.trim().toLowerCase();
      const u = new URL(location.href);
      q ? u.searchParams.set('q', input.value.trim()) : u.searchParams.delete('q');
      history.replaceState(null, '', u);
      apply();
    });
  }
  apply();
  if ((params.get('cat') || params.get('q')) && document.getElementById('apps')) {
    document.getElementById('apps').scrollIntoView();
  }

  // ----- app page: screenshot lightbox -----
  const dlg = document.querySelector('.lightbox');
  const shots = [...document.querySelectorAll('.shot')];
  if (dlg && shots.length) {
    const img = dlg.querySelector('img');
    let i = 0;
    const show = n => {
      i = (n + shots.length) % shots.length;
      img.src = shots[i].dataset.full;
      img.alt = shots[i].querySelector('img').alt;
    };
    shots.forEach((s, n) => s.addEventListener('click', () => { show(n); dlg.showModal(); }));
    dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
    dlg.querySelector('.prev').addEventListener('click', () => show(i - 1));
    dlg.querySelector('.next').addEventListener('click', () => show(i + 1));
    dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowLeft') show(i - 1);
      if (ev.key === 'ArrowRight') show(i + 1);
    });
  }

  // ----- copy checksum -----
  document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', async () => {
    const text = document.getElementById(b.dataset.copy).textContent;
    try {
      await navigator.clipboard.writeText(text);
      const label = b.querySelector('span'), orig = label.textContent;
      label.textContent = b.dataset.done;
      setTimeout(() => { label.textContent = orig; }, 1600);
    } catch { /* clipboard unavailable: the checksum stays selectable */ }
  }));
})();
