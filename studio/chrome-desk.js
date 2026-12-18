/* 管理端和商家端的手机底栏。五个入口，选中为金色，上方一条金色短线。其余模块在「更多」底部弹层里，功能不减少。 */
(function () {
  const S = window.STUDIO || { tabs: [], title: '', home: 'index.html', old: 'index.html' };
  const kind = S.kind === 'app' ? 'app' : 'desk';
  if (kind === 'app') return;
  document.documentElement.classList.add('studio-desk');

  const ICONS = {
    home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M7 10.5V20h10v-9.5"/>',
    people: '<circle cx="9" cy="8" r="2.4"/><path d="M4.5 18c.4-2.4 2.2-4 4.5-4s4.1 1.6 4.5 4"/><circle cx="16" cy="9" r="2"/><path d="M14.5 14.2c1.6.3 3 1.6 3.4 3.8"/>',
    pray: '<path d="M12 20s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8z"/>',
    tag: '<path d="M4 12V5h7l8 8-7 7z"/><circle cx="8.2" cy="8.2" r="1.1"/>',
    box: '<path d="M3 8 12 4l9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
    coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.6 3.1 3 7 3s7-1.4 7-3V7"/><path d="M5 12v5c0 1.6 3.1 3 7 3s7-1.4 7-3v-5"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>'
  };

  function svg(name) {
    const d = ICONS[name] || ICONS.more;
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function mod() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('/')[0] || '';
    if (!raw) return kind === 'desk' && document.getElementById('app') ? 'home' : 'dash';
    if (raw === 'order') return 'orders';
    if (raw === 'good') return 'goods';
    return raw;
  }

  function isMerchant() {
    return !!document.getElementById('app') && typeof MENU === 'undefined';
  }

  function groups() {
    if (isMerchant()) {
      const seen = {};
      const items = [];
      document.querySelectorAll('.sb-item[data-tab]').forEach(function (b) {
        const id = b.getAttribute('data-tab');
        if (!id || seen[id]) return;
        seen[id] = 1;
        items.push({ id: id, label: (b.textContent || '').replace(/\s+/g, ' ').trim(), group: '本店' });
      });
      if (!items.length) {
        [['home', '总览'], ['shop', '店铺'], ['goods', '商品'], ['orders', '供货单'], ['verify', '核销'], ['bill', '对账'], ['open', '待定']].forEach(function (x) {
          items.push({ id: x[0], label: x[1], group: '本店' });
        });
      }
      return [{ group: '本店', items: items }];
    }
    if (typeof MENU === 'undefined') return [];
    return MENU.map(function (g) {
      const items = (g.items || []).filter(function (i) {
        return typeof perm !== 'function' || perm(i.id) !== 'none';
      }).map(function (i) {
        let n = '';
        try { if (typeof badgeFor === 'function') n = badgeFor(i.id) || ''; } catch (e) {}
        return { id: i.id, label: i.label, badge: n, group: g.group, icon: i.icon };
      });
      return { group: g.group, items: items };
    }).filter(function (g) { return g.items.length; });
  }

  function go(id) {
    closeSheet();
    if (isMerchant()) {
      const btn = document.querySelector('.sb-item[data-tab="' + id + '"]');
      if (btn) { btn.click(); return; }
      location.hash = '#/' + id;
      return;
    }
    location.hash = '#/' + id;
  }

  const scrim = document.createElement('div');
  scrim.id = 'studio-scrim';
  const sheet = document.createElement('div');
  sheet.id = 'studio-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', '全部功能');
  const bar = document.createElement('nav');
  bar.id = 'studio-tab';
  bar.setAttribute('aria-label', '底部导航');

  (S.tabs || []).forEach(function (t) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'studio-tb';
    b.dataset.id = t.id;
    b.innerHTML = svg(t.icon) + '<span>' + t.label + '</span>';
    b.addEventListener('click', function () {
      if (t.id === 'more') openSheet();
      else go(t.id);
    });
    bar.appendChild(b);
  });

  function closeSheet() {
    sheet.classList.remove('open');
    scrim.classList.remove('open');
    document.body.classList.remove('studio-lock');
  }

  function openSheet() {
    sheet.innerHTML = '';
    const grab = document.createElement('div');
    grab.className = 'studio-grab';
    const hd = document.createElement('div');
    hd.className = 'studio-sheet-h';
    const title = document.createElement('b');
    title.textContent = S.title || '全部功能';
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'studio-x';
    x.textContent = '关闭';
    x.addEventListener('click', closeSheet);
    hd.appendChild(title);
    hd.appendChild(x);
    sheet.appendChild(grab);
    sheet.appendChild(hd);
    const sc = document.createElement('div');
    sc.className = 'studio-sheet-b';
    groups().forEach(function (g) {
      const h = document.createElement('div');
      h.className = 'studio-grp';
      h.textContent = g.group;
      sc.appendChild(h);
      g.items.forEach(function (item) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'studio-row';
        const gem = document.createElement('i');
        gem.className = 'studio-gem';
        gem.innerHTML = (item.icon && typeof ic === 'function') ? ic(item.icon, 18) : svg('tag');
        const name = document.createElement('span');
        name.textContent = item.label;
        btn.appendChild(gem);
        btn.appendChild(name);
        if (item.badge) {
          const badge = document.createElement('em');
          badge.textContent = String(item.badge);
          btn.appendChild(badge);
        }
        btn.addEventListener('click', function () { go(item.id); });
        sc.appendChild(btn);
      });
    });
    const foot = document.createElement('p');
    foot.className = 'studio-fine';
    foot.textContent = '演示，未上链。恩典金（GRC）仅可兑换实物，不可提现、不可转让。同工机构/产地节点：演示，尚未签约。实际法币结算与合规方案待定。';
    const links = document.createElement('p');
    links.className = 'studio-links';
    const home = document.createElement('a');
    home.href = S.home;
    home.textContent = '新版入口';
    const old = document.createElement('a');
    old.href = S.old;
    old.textContent = '这一端的旧版';
    links.appendChild(home);
    links.appendChild(document.createTextNode(' · '));
    links.appendChild(old);
    sc.appendChild(foot);
    sc.appendChild(links);
    sheet.appendChild(sc);
    scrim.classList.add('open');
    sheet.classList.add('open');
    document.body.classList.add('studio-lock');
  }

  scrim.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  function sync() {
    const cur = mod();
    const primary = (S.tabs || []).filter(function (t) { return t.id !== 'more'; }).map(function (t) { return t.id; });
    bar.querySelectorAll('.studio-tb').forEach(function (b) {
      const id = b.dataset.id;
      const on = id === 'more' ? primary.indexOf(cur) < 0 && cur !== 'login' : id === cur;
      b.classList.toggle('on', on);
    });
  }

  document.body.appendChild(scrim);
  document.body.appendChild(sheet);
  document.body.appendChild(bar);

  if (typeof route === 'function' && !route._studio) {
    const prev = route;
    const wrapped = function () {
      const out = prev.apply(this, arguments);
      sync();
      return out;
    };
    wrapped._studio = 1;
    window.route = wrapped;
    window.removeEventListener('hashchange', prev);
    window.addEventListener('hashchange', wrapped);
  } else {
    window.addEventListener('hashchange', sync);
  }
  const root = document.getElementById('root') || document.getElementById('app');
  if (root && window.MutationObserver) {
    new MutationObserver(function () { sync(); }).observe(root, { childList: true });
  }
  sync();
})();
