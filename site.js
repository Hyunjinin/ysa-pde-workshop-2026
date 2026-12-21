'use strict';

function workshopView(d, page, staticPage = false) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g,
    c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const icons = {
    document: '<path d="M14 2.75H6.25a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11.5a2 2 0 0 0 2-2V8.5L14 2.75Z"/><path d="M14 2.75V8.5h5.75M8 12h8M8 16h5.5"/>',
    chevron: '<path d="m7 10 5 5 5-5"/>'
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
  const time = t => {
    if (!t.start) return 'Time TBA';
    const start = `<time>${escape(t.start)}</time>`;
    return t.end ? `${start} – <time>${escape(t.end)}</time>` : start;
  };
  const pages = {index:'Home', abstracts:'Programs'};
  const heading = page === 'index' ? 'h1' : 'div';
  const brand = `<${heading} class="brand"><a href="index.html">${escape(fullName)}</a></${heading}>`;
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
  const venueUrl = /^https:\/\//i.test(d.venueUrl) ? d.venueUrl :
    'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([d.venue,d.address || d.city].filter(Boolean).join(', '));
  const venueLink = `href="${escape(venueUrl)}" target="_blank" rel="noopener noreferrer" title="Open venue details in a new tab"`;
  const venue = `<a ${venueLink} class="venue">${join(d.room,d.venue)}</a>`;
  const header = `<div class="wrap head">
    <div class="top">${brand}<nav aria-label="Main">${nav}</nav></div>
    <div class="meta"><time datetime="${escape(d.date)}">${escape(longDate)}</time>${venue}</div>
  </div>`;
  const mail = email => email ? `<a class="textlink email" href="mailto:${escape(email.replace(/\s+at\s+/i,'@'))}">${escape(email)}</a>` : '';
  const notice = d.tentative ? 'Tentative · All times in KST (UTC+9)' : 'All times in KST (UTC+9)';
  const mathText = text => escape(text).replaceAll('--', '–')
    .replaceAll('$\\alpha$', '<math><mi>α</mi></math>')
    .replaceAll('$(1+u)^{m-1}$', '<math><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><mi>u</mi><mo>)</mo></mrow><mrow><mi>m</mi><mo>−</mo><mn>1</mn></mrow></msup></math>')
    .replaceAll('$0&lt;m&lt;1$', '<math><mn>0</mn><mo>&lt;</mo><mi>m</mi><mo>&lt;</mo><mn>1</mn></math>')
    .replaceAll('$n\\ge 2$', '<math><mi>n</mi><mo>≥</mo><mn>2</mn></math>')
    .replace(/\$\\mathbb\{R\}\^\{?(\d+)\}?\$/g, '<math><msup><mi mathvariant="normal">ℝ</mi><mn>$1</mn></msup></math>')
    .replace(/\$O\(t\^\{(\d+)\/(\d+)\}\)\$/g, '<math><mi>O</mi><mo>(</mo><msup><mi>t</mi><mrow><mn>$1</mn><mo>/</mo><mn>$2</mn></mrow></msup><mo>)</mo></math>')
    .replace(/\$([A-Za-z])\^\{?(\d+)\}?\$/g, '<math><msup><mi>$1</mi><mn>$2</mn></msup></math>');
  function home() {
    const registration = /^https?:\/\//i.test(d.registrationUrl)
      ? `<a class="textlink" href="${escape(d.registrationUrl)}">${escape(d.registration || 'Register')}</a>`
      : escape(d.registration);
    const speakers = [...talks].sort((a,b) => compare(a.speaker,b.speaker)).map(t =>
      `<li>${linkedName(t,true)}${t.affiliation?` <span>(${escape(t.affiliation)})</span>`:''}</li>`).join('');
    const list = organizers.map(p => `<div class="organizer"><b>${linkedName(p)}</b><span>${escape(p.affiliation)}</span>${mail(p.email)}</div>`).join('');
    // Match names independently of their order in the editor.
    const logos = new Map([
      ['연세대학교 G-LAMP 사업단', 'yonsei-glamp.svg'],
      ['서울대학교 RIM 수학연구소', 'rim.jpg'],
      ['아주대학교 기초과학연구소', 'ajou.jpg'],
      ['한국연구재단', 'nrf.svg']
    ]);
    const sponsors = (d.sponsor || '').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(name => {
      const label = /^아주대학교 기초과학.*연구소$/.test(name) ? '아주대학교 기초과학연구소' : name;
      const file = logos.get(label.normalize('NFC').replace(/\s+/g,' '));
      if (!file) return `<li>${escape(name)}</li>`;
      return `<li class="sponsor-row ${file.split('.')[0]}">
        <span class="sponsor-logo"><img src="assets/sponsors/${file}" alt="${escape(label)}" title="${escape(label)}"></span>
      </li>`;
    }).join('');
    const poster = 'assets/YSA-PDE-Workshop-2026-Poster.pdf?v=21F';
    return `<div class="wrap columns">
      ${registration ? `<section class="registration"><h2>Registration</h2>${registration}</section>` : ''}
      <section class="invited" aria-labelledby="speakers"><h2 id="speakers">Invited Speakers</h2>${speakers ? `<ul>${speakers}</ul>` : '<p>To be announced</p>'}</section>
      ${list || d.contact ? `<section id="contact"><h2>Organizers</h2>${list}${d.contact ? mail(d.contact):''}</section>`:''}
      ${sponsors ? `<section class="sponsors"><h2>Sponsors</h2><ul lang="ko">${sponsors}</ul></section>` : ''}
      <figure class="poster" id="poster">
        <div class="poster-sheet">
          <a class="poster-view" href="${poster}" target="_blank" rel="noopener"
             aria-label="Open the YSA PDE Workshop poster in a new tab (PDF)">
            <img src="assets/YSA-PDE-Workshop-2026-Poster.svg?v=21F" width="297" height="420"
                 alt="YSA PDE Workshop, December 21, 2026 at Talk &amp; Play (21F), L7 HONGDAE. Invited speakers, organizers and sponsors."
                 loading="lazy" decoding="async">
          </a>
          <a class="poster-venue" ${venueLink} aria-label="Open Talk &amp; Play venue details in a new tab"></a>
        </div>
        <figcaption>
          <a class="poster-download" href="${poster}" download="YSA-PDE-Workshop-2026-Poster.pdf">
            ${icon('document')}<span>Download poster (PDF)</span>
          </a>
        </figcaption>
      </figure>
    </div>`;
  }
  function programSlot(t) {
    if (!t.speaker) {
      return `<div class="slot break"><div class="time">${time(t)}</div><span>${escape(t.title)}</span></div>`;
    }
    const affiliation = join(t.department, t.affiliation);
    const who = `<b>${linkedName(t)}</b>${affiliation ? ' · '+affiliation : ''}`;
    const abstract = t.abstract?.trim();
    const panelId = id(t) + '-abstract';
    const title = t.title ? mathText(t.title) : 'Title TBA';
    const content = abstract && abstract.split(/\n\s*\n/).map(a=>`<p class="abstract">${mathText(a)}</p>`).join('');
    const summary = `<span>${title}</span><span class="abstract-label">Abstract ${icon('chevron')}</span>`;
    // Native disclosure remains usable if JavaScript is disabled or unavailable.
    const details = !abstract
      ? `${t.title ? `<p class="talk-title">${title}</p>` : ''}<p class="forthcoming">${t.title?'Abstract TBA':'Title and abstract TBA'}</p>`
      : staticPage
        ? `<details><summary class="abstract-toggle">${summary}</summary><div class="abstract-body">${content}</div></details>`
        : `<button type="button" class="abstract-toggle" aria-expanded="false" aria-controls="${panelId}">${summary}</button>
           <div id="${panelId}" class="abstract-body" hidden>${content}</div>`;
    return `<article id="${id(t)}" tabindex="-1" class="slot${t.title||abstract?'':' pending'}">
      <div class="time">${time(t)}</div>
      <div class="session"><h2 class="author">${who}</h2>${details}</div>
    </article>`;
  }
  function programs() {
    return `<div class="wrap inside">
      <div class="tools"><h1>${pages.abstracts}</h1><small>${notice}</small></div>
      ${slots.map(programSlot).join('') || '<p>To be announced</p>'}
    </div>`;
  }
  // Keep the HTML snapshot and the live, editable workshop in sync.
  const base = 'https://hyunjinin.github.io/ysa-pde-workshop-2026/';
  const homePage = page === 'index';
  const url = homePage ? base : base + 'abstracts.html';
  const eventName = fullName + ' ' + year;
  const title = homePage ? eventName : 'Programs | ' + eventName;
  const date = new Date(d.date + 'T12:00:00').toLocaleDateString('en-GB',
    {day:'numeric', month:'long', year:'numeric'});
  const place = [d.room, d.venue].filter(Boolean).join(', ');
  const description = homePage
    ? eventName + ' on ' + date + ' at ' + place + '. Invited speakers, organizers and the program for the workshop on partial differential equations.'
    : 'Schedule, talk titles and abstracts for ' + eventName + ' on ' + date + ' at ' + place + '. All times are in KST.';
  const image = base + 'assets/workshop-poster.png';
  const person = p => ({
    '@type': 'Person', name: p.speaker || p.name,
    ...(p.affiliation && {affiliation: {'@type':'Organization', name:p.affiliation}}),
    ...(/^https?:\/\//i.test(p.homepage) && {url:p.homepage})
  });
  const eventId = base + '#workshop';
  const start = slots.find(t => t.start)?.start;
  const schema = homePage ? {
    '@context': 'https://schema.org', '@type': 'Event', '@id': eventId,
    name: eventName, description, url, image,
    startDate: start ? d.date + 'T' + start + ':00+09:00' : d.date,
    eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type':'Place', name: place, url: venueUrl,
      address: d.address === '141, Yanghwa-ro, Mapo-gu, Seoul, South Korea'
        ? {'@type':'PostalAddress', streetAddress:'141, Yanghwa-ro, Mapo-gu', addressLocality:'Seoul', addressCountry:'KR'}
        : d.address || d.city
    },
    organizer: organizers.map(person), performer: talks.map(person)
  } : {
    '@context': 'https://schema.org', '@type': 'WebPage', name: title,
    description, url, about: {'@id':eventId}
  };
  return {title, header, body: homePage ? home() : programs(), description, url, image, schema};
}

function setWorkshopPage(doc, view) {
  doc.title = view.title;
  doc.querySelector('header').innerHTML = view.header;
  doc.querySelector('main').innerHTML = view.body;
  const tags = {
    'description': view.description, 'og:description': view.description,
    'og:type': 'website', 'og:title': view.title, 'og:url': view.url,
    'og:image': view.image, 'og:image:alt': view.title.replace(/^Programs \| /, '') + ' poster',
    'robots': 'index, follow, max-image-preview:large'
  };
  for (const [key, value] of Object.entries(tags)) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    let tag = doc.head.querySelector('meta['+attr+'="'+key+'"]');
    if (!tag) {
      tag = doc.createElement('meta');
      tag.setAttribute(attr, key);
      doc.head.append(tag);
    }
    tag.content = value;
  }
  let data = doc.head.querySelector('script[type="application/ld+json"]');
  if (!data) {
    data = doc.createElement('script');
    data.type = 'application/ld+json';
    doc.head.append(data);
  }
  data.textContent = JSON.stringify(view.schema,null,2).replace(/</g, '\\u003c');
}

function setupWorkshop() {
  const page = document.body.dataset.page;
  if (!window.WORKSHOP || !['index','abstracts'].includes(page)) return;
  setWorkshopPage(document, workshopView(window.WORKSHOP, page));
  const main = document.querySelector('main');
  main.querySelectorAll('.abstract-toggle').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    });
  });
  const target = document.getElementById(location.hash.slice(1));
  if (target) document.fonts?.ready.then(() => target.scrollIntoView());
}

if (typeof document !== 'undefined') setupWorkshop();
