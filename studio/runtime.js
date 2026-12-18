/* 手机 App 壳：固定顶栏和底栏，页面从右侧推进，左缘滑回，底部弹层可下拉关闭，列表可下拉刷新。 */
(function () {
  const phone = document.createElement('div');
  phone.className = 'phone';
  phone.innerHTML = '<div class="splash"><img alt="" src="../app/img/brand-180.png"><b>圣爱工坊</b><small>VERITAS CARITAS</small></div><div class="stage"></div><nav class="tabs" aria-label="底部导航"></nav><div class="sheet-layer"><div class="scrim"></div><div class="sheet"><div class="grab"></div><div class="sheet-body"></div></div></div><div class="toast" role="status"></div>';
  document.body.appendChild(phone);

  const stage = phone.querySelector('.stage');
  const tabsEl = phone.querySelector('.tabs');
  const layer = phone.querySelector('.sheet-layer');
  const sheet = phone.querySelector('.sheet');
  const toastEl = phone.querySelector('.toast');
  const stack = [];
  let tabs = [];
  let renderScreen = function () { return ''; };
  let sheetCloser = null;

  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  function icon(name) {
    const paths = {
      home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M7 10.5V20h10v-9.5"/>',
      people: '<circle cx="9" cy="8" r="2.4"/><path d="M4.5 18c.4-2.4 2.2-4 4.5-4s4.1 1.6 4.5 4"/>',
      pray: '<path d="M12 20s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8z"/>',
      book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 5.5V21"/>',
      heart: '<path d="M12 20s-6.5-4-6.5-8.2A3.6 3.6 0 0 1 12 9a3.6 3.6 0 0 1 6.5 2.8C18.5 16 12 20 12 20z"/>',
      me: '<circle cx="12" cy="8" r="3"/><path d="M5 19c.8-3 3.2-5 7-5s6.2 2 7 5"/>',
      box: '<path d="M3 8 12 4l9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8"/>',
      coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.6 3.1 3 7 3s7-1.4 7-3V7"/>',
      more: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
      back: '<path d="M15 5 8 12l7 7"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || paths.more) + '</svg>';
  }

  function current() { return stack[stack.length - 1]; }

  function paintTabs() {
    const cur = current();
    const hide = cur && cur.detail;
    tabsEl.style.display = hide ? 'none' : 'grid';
    tabsEl.innerHTML = tabs.map(function (t) {
      const on = cur && !cur.detail && cur.tab === t.id;
      return '<button class="tab' + (on ? ' on' : '') + '" data-tab="' + t.id + '">' + icon(t.icon) + '<span>' + t.label + '</span></button>';
    }).join('');
  }

  function screenEl(item, mode) {
    const el = document.createElement('section');
    el.className = 'screen' + (item.detail ? ' detail' : '') + (mode === 'enter' ? ' enter' : '');
    const back = item.detail ? '<button class="iconbtn" data-back aria-label="返回">' + icon('back') + '</button>' : '<span></span>';
    const over = item.hero ? ' over' : '';
    el.innerHTML = '<header class="top' + over + '"><div>' + back + '</div><h1>' + (item.title || '') + '</h1><div class="top-right"></div></header><div class="scroll"><div class="ptr"><i></i><span>下拉刷新</span></div><div class="body"></div></div>';
    el.querySelector('.body').innerHTML = renderScreen(item);
    bindScroll(el);
    return el;
  }

  function show(mode) {
    const item = current();
    stage.innerHTML = '';
    if (stack.length > 1 && mode !== 'tab') {
      const prev = stack[stack.length - 2];
      const under = screenEl(prev);
      under.classList.add('under');
      stage.appendChild(under);
    }
    const top = screenEl(item, mode === 'push' ? 'enter' : '');
    stage.appendChild(top);
    if (mode === 'push') requestAnimationFrame(function () { top.classList.remove('enter'); });
    paintTabs();
  }

  function push(item) {
    stack.push(item);
    show('push');
  }
  function pop() {
    if (stack.length < 2) return;
    const top = stage.querySelector('.screen:last-child');
    if (top) {
      top.style.transform = 'translateX(100%)';
      setTimeout(function () { stack.pop(); show('pop'); }, 280);
    } else {
      stack.pop();
      show('pop');
    }
  }
  function goTab(id) {
    const tab = tabs.find(function (t) { return t.id === id; }) || tabs[0];
    stack.length = 0;
    stack.push({ tab: tab.id, name: tab.root, title: tab.title, hero: !!tab.hero });
    show('tab');
  }

  function openSheet(html, onReady) {
    sheet.querySelector('.sheet-body').innerHTML = html;
    layer.classList.add('open');
    sheet.style.transform = '';
    if (onReady) onReady(sheet);
  }
  function closeSheet() {
    layer.classList.remove('open');
    sheet.style.transform = '';
    if (sheetCloser) { const fn = sheetCloser; sheetCloser = null; fn(); }
  }

  function bindScroll(el) {
    const sc = el.querySelector('.scroll');
    const ptr = el.querySelector('.ptr');
    let y0 = 0, pulling = false, dist = 0;
    sc.addEventListener('touchstart', function (e) {
      if (sc.scrollTop > 0) return;
      y0 = e.touches[0].clientY;
      pulling = true;
      dist = 0;
    }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (!pulling) return;
      dist = e.touches[0].clientY - y0;
      if (dist > 8 && sc.scrollTop <= 0) {
        ptr.classList.add('show');
        ptr.querySelector('span').textContent = dist > 64 ? '松开刷新' : '下拉刷新';
      }
    }, { passive: true });
    sc.addEventListener('touchend', function () {
      if (!pulling) return;
      pulling = false;
      if (dist > 64) {
        ptr.classList.add('show', 'spin');
        ptr.querySelector('span').textContent = '正在刷新';
        setTimeout(function () {
          const body = el.querySelector('.body');
          body.innerHTML = renderScreen(current());
          ptr.classList.remove('show', 'spin');
          toast('已刷新');
        }, 520);
      } else ptr.classList.remove('show');
    });
  }

  let sx = 0, sy = 0, tracking = false;
  phone.addEventListener('touchstart', function (e) {
    const t = e.touches[0];
    if (t.clientX > 28 || stack.length < 2 || layer.classList.contains('open')) return;
    sx = t.clientX; sy = t.clientY; tracking = true;
  }, { passive: true });
  phone.addEventListener('touchmove', function (e) {
    if (!tracking) return;
    const t = e.touches[0];
    const dx = t.clientX - sx;
    if (Math.abs(t.clientY - sy) > 40 && dx < 24) { tracking = false; return; }
    const top = stage.querySelector('.screen:last-child');
    if (top && dx > 0) {
      top.classList.add('drag');
      top.style.transform = 'translateX(' + dx + 'px)';
    }
  }, { passive: true });
  phone.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - sx;
    const top = stage.querySelector('.screen:last-child');
    if (top) { top.classList.remove('drag'); top.style.transform = ''; }
    if (dx > 80) pop();
  });

  let sheetY = 0, sheetDrag = false;
  sheet.addEventListener('touchstart', function (e) {
    if (sheet.scrollTop > 0) return;
    sheetY = e.touches[0].clientY;
    sheetDrag = true;
  }, { passive: true });
  sheet.addEventListener('touchmove', function (e) {
    if (!sheetDrag) return;
    const dy = e.touches[0].clientY - sheetY;
    if (dy > 0) {
      sheet.classList.add('drag');
      sheet.style.transform = 'translateY(' + dy + 'px)';
    }
  }, { passive: true });
  sheet.addEventListener('touchend', function (e) {
    if (!sheetDrag) return;
    sheetDrag = false;
    const dy = e.changedTouches[0].clientY - sheetY;
    sheet.classList.remove('drag');
    if (dy > 70) closeSheet();
    else sheet.style.transform = '';
  });

  phone.addEventListener('click', function (e) {
    if (e.target.closest('[data-back]')) { pop(); return; }
    const tab = e.target.closest('[data-tab]');
    if (tab) { goTab(tab.dataset.tab); return; }
    if (e.target.closest('.scrim')) closeSheet();
  });

  setTimeout(function () { phone.querySelector('.splash').classList.add('hide'); }, 1100);

  window.NativeApp = {
    start: function (opt) {
      tabs = opt.tabs;
      renderScreen = opt.render;
      goTab(tabs[0].id);
    },
    push: push,
    pop: pop,
    toast: toast,
    sheet: openSheet,
    closeSheet: closeSheet,
    refresh: function () { show('tab'); },
    current: current,
    icon: icon
  };
})();
