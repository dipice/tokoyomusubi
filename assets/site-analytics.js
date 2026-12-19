(() => {
  if (window.tmLanguageRedirect) return;

  const id = 'G-KCYFT3690P';
  const key = 'tm_analytics_v1';
  const live = location.origin === 'https://tokoyomusubi.com';
  const panel = document.querySelector('#analytics-choice');
  const settings = document.querySelector('#analytics-settings');
  const buttons = panel.querySelectorAll('[data-choice]');
  const hero = document.querySelector('.first');
  const frame = hero.querySelector('.frame');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const campaign = new URLSearchParams();
  for (const [name, value] of new URLSearchParams(location.search)) {
    if (/^(utm_(source|medium|campaign|id|content|term|source_platform)|gclid|gbraid|wbraid)$/.test(name)) {
      campaign.set(name, value);
    }
  }
  if (campaign.size) {
    for (const link of document.querySelectorAll('a[data-lang]')) link.search = campaign.toString();
  }

  let manual = false;
  let active = false;
  let loaded = false;
  let decision;
  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function tag() { window.dataLayer.push(arguments); }

  function start() {
    if (!live || active) return;
    active = true;
    window['ga-disable-' + id] = false;
    if (loaded) {
      tag('consent', 'update', {analytics_storage: 'granted'});
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    tag('js', new Date());
    const page = new URL(location.pathname, location.origin);
    page.search = campaign.toString();
    tag('config', id, {
      page_location: page.href,
      page_referrer: /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_expires: 180 * 86400, cookie_update: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  function stop() {
    if (!live) return;
    window['ga-disable-' + id] = true;
    if (active) tag('consent', 'update', {analytics_storage: 'denied'});
    active = false;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const scope of ['', '; Domain=tokoyomusubi.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + scope;
      }
    }
  }
  function apply(value) {
    decision = ['granted', 'denied'].includes(value) ? value : null;
    if (decision === 'granted') start();
    else if (active || decision === 'denied') stop();
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === decision));
    }
  }

  function display(open) {
    panel.inert = !open;
    panel.classList.toggle('open', open);
    settings.setAttribute('aria-expanded', String(open));
  }
  function update() {
    if (decision || manual) return;
    const reached = reduced.matches ? frame.getBoundingClientRect().top < innerHeight * .7
      : hero.classList.contains('on') || hero.getBoundingClientRect().bottom <= 0;
    display(scrollY > 0 && reached);
  }
  settings.hidden = false;
  settings.addEventListener('click', () => {
    manual = true;
    display(true);
    buttons[0].focus({preventScroll:true});
  });
  for (const button of buttons) button.addEventListener('click', () => {
    const value = button.dataset.choice;
    try { localStorage.setItem(key, value); } catch {}
    apply(value);
    display(false);
    if (manual) settings.focus({preventScroll:true});
    manual = false;
  });
  function sync() {
    apply(readChoice());
    if (!manual) {
      if (decision) display(false);
      else update();
    }
  }
  addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  addEventListener('pageshow', e => { if (e.persisted) sync(); });
  new MutationObserver(update).observe(hero, {attributes:true, attributeFilter:['class']});
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  sync();

  document.addEventListener('click', e => {
    if (!active) return;
    const link = e.target.closest('.stores a');
    if (!link) return;
    const store = {'apps.apple.com':'app_store', 'play.google.com':'google_play'}[link.hostname];
    if (store) tag('event', 'store_click', {
      send_to:id, store, placement:link.closest('.mini') ? 'hero' : 'end',
      page_language:document.documentElement.lang
    });
  });
})();
