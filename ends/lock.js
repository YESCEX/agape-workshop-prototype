/* 把完整牧区后台锁在一个角色上。身份切换只留在本端允许的几个人之间。 */
(function () {
  const root = document.documentElement;
  const role = root.dataset.end;
  const allow = (root.dataset.allow || role || '').split(',').filter(Boolean);
  const title = root.dataset.title || '圣爱工坊';
  const note = root.dataset.note || '本页是这个身份能看的完整后台。是否独立上线，待定。';
  if (!role) return;

  const css = document.createElement('style');
  css.textContent = '@media(max-width:800px){.banner, #end-lock-bar{display:block}.banner a, #end-lock-bar a{display:inline-block;margin:6px 8px 0 0;white-space:nowrap}#end-lock-bar select{display:block;margin:8px 0 0;max-width:100%}}';
  document.head.appendChild(css);

  function stripSupplyBanner() {
    if (typeof VIEWS === 'undefined') return;
    ['dash', 'nd_props', 'nd_boxes', 'nd_returns', 'nd_settle'].forEach(function (id) {
      const f = VIEWS[id];
      if (!f || f._endStrip) return;
      const g = function () {
        let h = f.apply(this, arguments);
        if (typeof h === 'string' && typeof perm === 'function' && perm('sp_home') === 'none') {
          h = h.replace(/<div class="banner">厂商供货（产地牧区 \+ 合作商家）[\s\S]*?<\/div>/g, '');
        }
        return h;
      };
      g._endStrip = 1;
      VIEWS[id] = g;
    });
  }

  function paint() {
    document.querySelectorAll('[data-role-switch]').forEach(function (b) { b.style.display = 'none'; });
    const sys = document.querySelector('.sb-sys');
    if (sys) sys.textContent = title;
    document.title = title + ' · 圣爱工坊';
    const content = document.querySelector('.content');
    if (!content || document.getElementById('end-lock-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'end-lock-bar';
    bar.className = 'banner';
    bar.innerHTML = note + ' <a href="../ends/index.html">全部端</a>';
    if (allow.length > 1 && window.ROLES && window.DB) {
      const sel = document.createElement('select');
      sel.style.marginLeft = '8px';
      allow.forEach(function (id) {
        const r = ROLES[id];
        if (!r) return;
        const o = document.createElement('option');
        o.value = id;
        o.textContent = r.person + ' · ' + r.name;
        if (DB.session && DB.session.role === id) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = function () { if (typeof loginAs === 'function') loginAs(sel.value); };
      bar.appendChild(sel);
    }
    content.insertBefore(bar, content.firstChild);
  }

  function boot() {
    if (typeof loginAs !== 'function' || typeof DB === 'undefined' || typeof route !== 'function') {
      setTimeout(boot, 40);
      return;
    }
    stripSupplyBanner();
    const prev = route;
    route = function () {
      const out = prev.apply(this, arguments);
      paint();
      return out;
    };
    window.removeEventListener('hashchange', prev);
    window.addEventListener('hashchange', route);
    const cur = DB.session && DB.session.role;
    const wanted = window.END_HASH || '';
    if (allow.indexOf(cur) < 0) {
      loginAs(role);
      if (wanted && wanted.indexOf('#/') === 0 && wanted !== '#/dash' && wanted !== '#/login') location.hash = wanted;
    } else route();
  }
  boot();
})();
