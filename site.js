'use strict';
(() => {
  const d = window.WORKSHOP;
  const main = document.querySelector('main');
  if (!d) {
    main.textContent = 'Workshop information could not be loaded. Please check event.js.';
    return;
  }
  const page = document.body.dataset.page;
  const escape = value => String(value ?? '').replace(/[&<>"']/g,
    c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const icons = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3h2"/>',
    pin: '<path d="M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    mail: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    registration: '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="white"/><path d="m9 14 2 2 4-4"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    print: '<path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v8H6zM17 11h1"/>'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
  const join = (...parts) => parts.filter(Boolean).map(escape).join(', ');
  const fullName = [d.title, d.subtitle].filter(Boolean).join(' ');
  const year = d.date.slice(0, 4);
  const longDate = new Date(d.date+'T12:00:00').toLocaleDateString('en-US',
    {weekday:'long', month:'long', day:'numeric', year:'numeric'});
  const slots = d.program.slice().sort((a,b) => (a.start || '24:00').localeCompare(b.start || '24:00'));
  const talks = slots.filter(t => t.speaker);
  const id = t => 'talk-' + t.start.replace(':','');
  const time = t => !t.start ? 'Time TBA' : `<time>${escape(t.start)}</time> – <time>${escape(t.end)}</time>`;
  const pages = {index:'Home', schedule:'Schedule', abstracts:'Titles and Abstracts'};
  const brand = `<a class="brand" href="index.html"><span>${escape(d.shortName)} <em>${escape(year)}</em></span></a>`;
  const printer = `<button type="button" data-print>${icon('print')}Print</button>`;
  const nav = Object.entries(pages).map(([key, label]) =>
    `<a href="${key}.html"${key===page?' aria-current="page"':''}>${label}</a>`).join('');
  const bySurname = name => {
    const words = name.trim().split(/\s+/);
    return [words.pop(), ...words].join(' ');
  };
  const compare = (a,b) => bySurname(a).localeCompare(bySurname(b),'en',{sensitivity:'base'});
  const organizers = d.organisers;
  function linkedName(person, inList = false) {
    const label = escape(person.speaker || person.name);
    const classes = inList ? 'profile speaker' : 'profile';
    if (person.homepage) {
      try {
        const url = new URL(person.homepage);
        if (['https:', 'http:'].includes(url.protocol)) {
          return `<a class="${classes}" href="${escape(url.href)}" target="_blank" rel="noopener noreferrer" title="${label} · Personal website (new tab)">${label}</a>`;
        }
      } catch { /* An incomplete address must not break the speaker list. */ }
    }
    return inList ? `<a class="speaker" href="abstracts.html#${id(person)}" title="${label} · Talk and abstract">${label}</a>` : label;
  }
  document.title = (page==='index' ? '' : pages[page]+' | ') + fullName + ' ' + year;
  document.querySelector('header').innerHTML = `<div class="wrap head">${brand}<nav aria-label="Main">${nav}</nav></div>`;
  const meta = `<div class="meta"><span>${icon('calendar')}${escape(longDate)}</span>
      <span>${icon('pin')}${join(d.venue,d.city)}</span></div>`;
  const hero = `<section class="hero compact"><div class="wrap">
    <h1>${pages[page]}</h1>${meta}
  </div></section>`;
  const info = (key, label, body) => `<div class="info">${icon(key)}<div><h3>${label}</h3>${body}</div></div>`;
  const mail = email => email ? `<a class="textlink email" href="mailto:${escape(email.replace(/\s+at\s+/i,'@'))}">${escape(email)}</a>` : '';
  const notice = d.tentative ? 'Tentative · All times in KST (UTC+9)' : 'All times in KST (UTC+9)';
  const mathText = text => escape(text)
    .replaceAll('$\\alpha$', '<math><mi>α</mi></math>')
    .replace(/\$([A-Za-z])\^\{?(\d+)\}?\$/g, '<math><msup><mi>$1</mi><mn>$2</mn></msup></math>');
  function home() {
    const map = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([d.venue,d.address || d.city].filter(Boolean).join(', '));
    const registration = /^https?:\/\//i.test(d.registrationUrl)
      ? `<a class="textlink" href="${escape(d.registrationUrl)}">${escape(d.registration || 'Register')}</a>`
      : escape(d.registration);
    const speakers = [...talks].sort((a,b) => compare(a.speaker,b.speaker)).map(t =>
      `<li>${linkedName(t,true)}${t.affiliation?` <span>(${escape(t.affiliation)})</span>`:''}</li>`).join('');
    const list = organizers.map(p => `<div class="organizer"><b>${linkedName(p)}</b><span>${escape(p.affiliation)}</span>${mail(p.email)}</div>`).join('');
    // Match names independently of their order in the editor.
    const logos = new Map([
      ['연세대학교 G-LAMP 사업단', 'yonsei-glamp.svg'],
      ['서울대학교 RIM 수학연구소', 'rim.png'],
      ['아주대학교 기초과학 자율운영 중점연구소', 'ajou.png'],
      ['한국연구재단', 'nrf.svg']
    ]);
    const sponsors = (d.sponsor || '').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(name => {
      const file = logos.get(name.normalize('NFC').replace(/\s+/g,' '));
      if (!file) return `<li>${escape(name)}</li>`;
      return `<li class="sponsor-row">
        <span class="sponsor-logo ${file.split('.')[0]}"><img src="assets/sponsors/${file}" alt=""></span>
        <span>${escape(name)}</span>
      </li>`;
    }).join('');
    return `<section class="hero">
      <div class="wrap introduction">
        <h1>${escape(d.title)}${d.subtitle?`<span>${escape(d.subtitle)}</span>`:''}</h1>
        <section class="when" aria-label="Date and venue">
          ${info('calendar','Date',`<time datetime="${escape(d.date)}">${escape(longDate)}</time>`)}
          ${info('pin','Venue',`<a href="${map}" class="venue">${join(d.room,d.venue)}<span>${escape(d.address || d.city)}</span></a>`)}
          ${registration ? info('registration','Registration',registration) : ''}
        </section>
        <div class="actions"><a class="primary" href="schedule.html">View schedule ${icon('arrow')}</a></div>
      </div>
    </section>
    <div class="wrap columns">
      <section class="invited" aria-labelledby="speakers"><h2 id="speakers">Invited Speakers</h2>${speakers ? `<ul>${speakers}</ul>` : '<p>To be announced</p>'}</section>
      ${list || d.contact ? `<section id="contact"><h2>Organizers</h2>${list}${d.contact ? info('mail','Contact',mail(d.contact)):''}</section>`:''}
      ${sponsors ? `<section class="sponsors"><h2>Sponsors</h2><ul lang="ko">${sponsors}</ul></section>` : ''}
    </div>`;
  }
  function schedule() {
    // Leave unassigned intervals visible without creating extra sessions.
    const rows = slots.flatMap((t, i) => {
      const previousEnd = slots[i-1]?.end;
      if (previousEnd && t.start && previousEnd < t.start) {
        return [{start:previousEnd, end:t.start, gap:true}, t];
      }
      return [t];
    });
    return `<div class="wrap inside">
      <div class="tools"><h2>Program <small>${notice}</small></h2>
        <div class="actions">${printer}</div>
      </div>
      ${rows.map(t => `<div class="slot ${t.gap?'gap':t.speaker?'':'break'}">
        <div class="time">${time(t)}</div>
        ${t.speaker ? `<div class="session"><h3>${linkedName(t)}${t.affiliation?`<span> · ${escape(t.affiliation)}</span>`:''}</h3>
          <a class="talk-link" href="abstracts.html#${id(t)}" aria-label="${escape(t.speaker)} · Talk and abstract">
            <span class="${t.title?'':'forthcoming'}">${t.title ? mathText(t.title) : 'Title to be announced'}</span>${icon('chevron')}
          </a></div>` :
          t.gap ? '<div aria-label="No scheduled session">—</div>' : `<div>${escape(t.title)}</div>`}
        </div>`).join('') || '<p>To be announced</p>'}
    </div>`;
  }
  function abstracts() {
    return `<div class="wrap inside">
      <div class="tools"><h2>Talks <small>${notice}</small></h2>${printer}</div>
      ${talks.map(t => {
        const affiliation = join(t.department,t.affiliation);
        const who = `<b>${linkedName(t)}</b>${affiliation?' · '+affiliation:''}`;
        const abstract = t.abstract?.trim();
        const panelId = id(t) + '-abstract';
        const title = t.title ? mathText(t.title) : 'Title to be announced';
        const heading = abstract ? `<button type="button" class="abstract-toggle" aria-expanded="false" aria-controls="${panelId}">
          <span>${title}</span>
          <span class="abstract-label">Abstract ${icon('chevron')}</span>
        </button>` : title;
        const body = abstract
          ? `<div id="${panelId}" class="abstract-body" hidden>${abstract.split(/\n\s*\n/).map(a=>`<p class="abstract">${mathText(a)}</p>`).join('')}</div>`
          : `<p class="forthcoming">${t.title?'Abstract to be announced.':'Title and abstract to be announced.'}</p>`;
        return `<article id="${id(t)}" tabindex="-1" class="${t.title||abstract?'':'pending'}">
          <div class="time">${time(t)}</div>
          <div>${t.title||abstract ? `<h3>${heading}</h3><p class="author">${who}</p>` : `<h3 class="speakerhead">${who}</h3>`}
          ${body}</div>
        </article>`;
      }).join('') || '<p>To be announced</p>'}
      <a class="textlink" href="schedule.html">View full schedule</a>
    </div>`;
  }
  main.innerHTML = page === 'index' ? home() : hero + (page === 'schedule' ? schedule() : abstracts());
  document.querySelector('footer').innerHTML = `<div class="wrap bottom">
    <span>${escape(d.shortName)} ${escape(year)} · ${escape(d.city)}</span>
    <span>${d.contact?mail(d.contact):`<a class="textlink" href="schedule.html">${d.tentative?'Tentative schedule':'Schedule'}</a>`}</span></div>`;
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  main.querySelectorAll('.abstract-toggle').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    });
  });
  const target = document.getElementById(location.hash.slice(1));
  if (target) document.fonts.ready.then(() => target.scrollIntoView());
})();
