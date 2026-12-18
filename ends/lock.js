/* 把完整牧区后台锁在一个角色上。身份切换只留在本端允许的几个人之间。 */
(function () {
  const root = document.documentElement;
  const role = root.dataset.end;
  const allow = (root.dataset.allow || role || '').split(',').filter(Boolean);
  const title = root.dataset.title || '圣爱工坊';
  const note = root.dataset.note || '本页是这个身份能看的完整后台。是否独立上线，待定。';
  if (!role) return;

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
    } else paint();
  }
  boot();
})();
