// Victor Tarra — Portfolio
(() => {
  const year = new Date().getFullYear();
  const ghYear = document.getElementById('github-year');
  if (ghYear) ghYear.textContent = year;

  // ----- Top bar: border once scrolled, highlight the section in view -----
  const bar = document.querySelector('.topbar');
  const links = [...document.querySelectorAll('.topnav a[data-station]')];
  const stations = links.map(a => document.getElementById(a.dataset.station));
  let ticking = false;
  const update = () => {
    ticking = false;
    bar?.classList.toggle('scrolled', scrollY > 8);
    document.getElementById('to-top')?.classList.toggle('show', scrollY > innerHeight * 1.2);
    const prog = document.getElementById('progress');
    const maxY = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = `scaleX(${maxY > 0 ? Math.min(1, scrollY / maxY) : 0})`;
    const mark = innerHeight * 0.4;
    let current = -1;
    stations.forEach((s, i) => { if (s && s.getBoundingClientRect().top - mark <= 0) current = i; });
    if (scrollY >= document.documentElement.scrollHeight - innerHeight - 2) current = stations.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle('active', i === current);
      if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  // ----- Scroll reveals: things appear as you reach them, once -----
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    const groups = [
      '.section-head', '.tile', '.project', '.edu li',
      '.sub', '.certs tbody tr', '.gh-head', '.gh-chart', '.orgs li',
      '.contact-card', '.footer-inner > *'
    ];
    const targets = new Set();
    groups.forEach(sel => document.querySelectorAll(sel).forEach(el => targets.add(el)));
    targets.forEach(el => {
      // stagger siblings that share a parent (rows, list items, project text)
      const sibs = [...el.parentElement.children].filter(c => targets.has(c));
      el.style.setProperty('--i', Math.min(sibs.indexOf(el), 8));
      el.setAttribute('data-reveal', '');
    });
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(el => io.observe(el));
    // anything above the fold on load (e.g. deep link) shows right away
    addEventListener('load', () => targets.forEach(el => {
      if (el.getBoundingClientRect().bottom < 0) el.classList.add('is-in');
    }));
  }

  // ----- Theme toggle (remembers choice; otherwise follows the device) -----
  const root = document.documentElement;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const themeBtns = document.querySelectorAll('.js-theme');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : darkQuery.matches;
  const paintTheme = () => {
    const dark = isDark();
    themeBtns.forEach(btn => {
      btn.classList.toggle('is-dark', dark);
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      const label = btn.querySelector('.theme-label');
      if (label) label.textContent = dark ? 'Light theme' : 'Dark theme';
    });
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#0F1312' : '#F5F6F3'));
  };
  themeBtns.forEach(btn => btn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    paintTheme();
  }));
  darkQuery.addEventListener?.('change', paintTheme);
  paintTheme();

  // ----- Project details pop-up -----
  const pb = document.getElementById('projbox');
  const $ = id => document.getElementById(id);
  let opener = null;
  const fill = (target, source) => { target.replaceChildren(...(source ? [...source.childNodes].map(n => n.cloneNode(true)) : [])); };
  const openProject = (article, from) => {
    const shot = article.querySelector('.shot');
    const body = article.querySelector('.project-body');
    const link = body.querySelector('a.text-link');
    const pic = shot?.querySelector('picture, img');
    const media = $('projbox-media');
    media.replaceChildren();
    if (pic) {
      const clone = pic.cloneNode(true);
      clone.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
      if (clone.tagName === 'IMG') clone.loading = 'eager';
      clone.querySelectorAll('source').forEach(s => s.setAttribute('sizes', '(min-width: 900px) 860px, 100vw'));
      media.append(clone);
    }
    fill($('projbox-course'), body.querySelector('.course'));
    $('projbox-title').textContent = body.querySelector('h3')?.textContent || '';
    const desc = [...body.children].find(el => el.tagName === 'P' && !el.classList.contains('course') && !el.classList.contains('note'));
    $('projbox-text').textContent = desc ? desc.textContent : '';
    fill($('projbox-facts'), body.querySelector('.facts'));
    const note = body.querySelector('.note');
    $('projbox-note').textContent = note ? note.textContent : '';
    $('projbox-note').hidden = !note;
    const cta = $('projbox-link');
    if (link) {
      cta.href = link.href;
      cta.textContent = link.textContent.trim();
      if (link.target === '_blank') { cta.target = '_blank'; cta.rel = 'noopener noreferrer'; } else { cta.removeAttribute('target'); }
      cta.hidden = false;
    } else cta.hidden = true;
    opener = from;
    if (pb.showModal) { pb.showModal(); pb.scrollTop = 0; } else if (link) location.href = link.href;
  };
  document.querySelectorAll('.project').forEach(article => {
    article.querySelectorAll('button.shot, .js-details').forEach(btn => btn.addEventListener('click', () => openProject(article, btn)));
  });
  // Click anywhere on a card (except its links and buttons) to open the details
  document.querySelectorAll('.project').forEach(article => article.addEventListener('click', e => {
    if (e.target.closest('a, button')) return;
    openProject(article, article.querySelector('.js-details'));
  }));

  // ----- Project filters -----
  const cards = [...document.querySelectorAll('.project[data-kind]')];
  const chips = [...document.querySelectorAll('.js-filter')];
  chips.forEach(chip => {
    const f = chip.dataset.filter;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.kind === f).length;
    const span = chip.querySelector('.count'); if (span) span.textContent = n;
    chip.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.kind === f;
        c.hidden = !show;
        if (show) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); c.classList.add('is-in'); }
      });
    });
  });

  $('projbox-close')?.addEventListener('click', () => pb.close());
  pb?.addEventListener('click', e => { if (e.target === pb) pb.close(); });
  pb?.addEventListener('close', () => opener?.focus());


  // ----- CV access request (the CV is shared by email on request) -----
  const cvd = document.getElementById('cvreq');
  if (cvd) {
    const form = document.getElementById('cvreq-form');
    const err = document.getElementById('cvreq-error');
    const stepForm = document.getElementById('cvreq-form-step');
    const stepDone = document.getElementById('cvreq-done');
    let cvOpener = null;
    const TO = 'victordanielle.tarra@gmail.com';
    const reset = () => { stepForm.hidden = false; stepDone.hidden = true; err.textContent = ''; };
    document.querySelectorAll('.js-cvreq').forEach(b => b.addEventListener('click', () => {
      cvOpener = b; reset();
      if (cvd.showModal) { cvd.showModal(); cvd.scrollTop = 0; setTimeout(() => document.getElementById('cv-name')?.focus(), 60); }
      else location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent('CV access request');
    }));
    cvd.querySelectorAll('.js-cvreq-close').forEach(b => b.addEventListener('click', () => cvd.close()));
    cvd.addEventListener('click', e => { if (e.target === cvd) cvd.close(); });
    cvd.addEventListener('close', () => cvOpener?.focus());
    const clean = v => String(v || '').replace(/[\r\n]+/g, ' ').trim();
    const btn = form.querySelector('.cvreq-submit');
    const btnLabel = btn.querySelector('span');
    const ENDPOINT = 'https://api.web3forms.com/submit';
    const ACCESS_KEY = '2af0f4a2-50a9-4ba8-91da-0a2e13efc85e'; // public Web3Forms key (safe to ship)
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const f = form.elements;
      const name = clean(f.name.value), email = clean(f.email.value), reason = clean(f.reason.value);
      let bad = null;
      if (!name) bad = [f.name, 'Please enter your full name.'];
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad = [f.email, 'Please enter a valid email address.'];
      else if (!reason) bad = [f.reason, 'Please choose a reason.'];
      else if (!document.getElementById('cv-consent').checked) bad = [document.getElementById('cv-consent'), 'Please agree to the privacy note.'];
      [f.name, f.email, f.reason].forEach(el => el.removeAttribute('aria-invalid'));
      if (bad) { err.textContent = bad[1]; bad[0].setAttribute('aria-invalid', 'true'); bad[0].focus(); return; }
      if (f._honey.value) return; // bot
      err.textContent = '';
      const org = clean(f.org.value), role = clean(f.role.value), msg = String(f.message.value || '').trim().slice(0, 600);
      const payload = {
        access_key: ACCESS_KEY,
        subject: 'CV access request: ' + name + (org ? ' (' + org + ')' : ''),
        from_name: 'Portfolio CV request',
        replyto: email,
        Name: name, Email: email,
        'Company or school': org || '—', Role: role || '—',
        Reason: reason, Message: msg || '—',
        botcheck: false
      };
      btn.disabled = true; btnLabel.textContent = 'Sending…';
      const slow = setTimeout(() => { btnLabel.textContent = 'Still sending, please wait…'; }, 6000);
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false || String(data.success) === 'false') throw new Error(data.message || 'send failed');
        document.getElementById('cvreq-who').textContent = name.split(' ')[0];
        document.getElementById('cvreq-to').textContent = email;
        form.reset();
        stepForm.hidden = true; stepDone.hidden = false;
        stepDone.querySelector('.js-cvreq-close')?.focus();
      } catch (ex) {
        const why = String(ex && ex.message || '');
        if (why) console.warn('CV request:', why);
        err.textContent = 'Sorry, your request couldn’t be sent. Please check your connection and try again, or email me at ' + TO + '.';
      } finally {
        clearTimeout(slow);
        btn.disabled = false; btnLabel.textContent = 'Request access';
      }
    });
  }

  // ----- Copy email -----
  const toast = document.getElementById('toast');
  const copyBtn = document.getElementById('copy-email');
  let timer;
  copyBtn?.addEventListener('click', async () => {
    const label = copyBtn;
    try {
      await navigator.clipboard.writeText('victordanielle.tarra@gmail.com');
    } catch {
      location.href = 'mailto:victordanielle.tarra@gmail.com';
      return;
    }
    label.textContent = 'Copied';
    toast.textContent = 'Email copied';
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.classList.remove('show');
      label.textContent = 'Copy';
    }, 3000);
  });

  // ----- Load Jotform only when opened -----
  document.getElementById('form-details')?.addEventListener('toggle', e => {
    const box = document.getElementById('jotform-container');
    if (!e.target.open || box.childElementCount) return;
    const iframe = document.createElement('iframe');
    iframe.title = 'Contact Victor Tarra';
    iframe.src = 'https://form.jotform.com/262283000382043';
    iframe.loading = 'lazy';
    box.append(iframe);
  });

  // ----- Seal fallback -----
  document.querySelectorAll('.seal[id]').forEach(img => img.addEventListener('error', () => {
    if (img.id === 'seal-dlscsb') img.src = 'dlscsb.svg'; else img.hidden = true;
  }, { once: true }));
})();
