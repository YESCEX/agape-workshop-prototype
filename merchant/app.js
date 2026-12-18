/* 合作商家端。只看见自己的供货单。未定规则标「待定」。 */
(function () {
  const S = window.SAG_SUPPLY;
  const ACTORS = [
    { id: 'bne', role: 'merchant', partyId: 'm-bne', name: '示例商家 · 吴老板', title: '绿篮亚洲杂货', blurb: '布里斯班 · 也可作分发节点（演示，尚未签约）' },
    { id: 'hcm', role: 'merchant', partyId: 'm-hcm', name: '示例商家 · Lan 姊妹', title: '西贡手作坊', blurb: '胡志明市 · 也可作分发节点（演示，尚未签约）' }
  ];
  const NAV = [['home', '总览'], ['orders', '供货单'], ['verify', '分发节点核销'], ['settle', '对账'], ['questions', '待定事项']];
  const UI = { view: 'home', id: '', actorId: 'bne' };
  function actor() { return ACTORS.find(function (a) { return a.id === UI.actorId; }) || ACTORS[0]; }
  function db() { return S.load(); }
  function toast(t) {
    const n = document.getElementById('toast');
    n.textContent = t; n.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { n.classList.remove('show'); }, 2400);
  }
  function go(view, id) {
    UI.view = view; UI.id = id || '';
    const hash = view === 'order' ? '#/order/' + id : '#/' + view;
    if (location.hash !== hash) location.hash = hash;
    render();
  }
  function readHash() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'order' && p[1]) { UI.view = 'order'; UI.id = decodeURIComponent(p[1]); return; }
    if (NAV.some(function (n) { return n[0] === p[0]; })) UI.view = p[0];
    else UI.view = 'home';
  }
  function mine(d, a) { return S.visibleOrders(d, a); }
  function table(rows) {
    if (!rows.length) return '<div class="empty">这家店还没有这类供货单。</div>';
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th>供货单</th><th>路径</th><th>去向</th><th>状态</th></tr></thead><tbody>'
      + rows.map(function (o) {
        const path = o.path === 'node' ? '分发节点核销' : '集采发往牧区';
        return '<tr class="click" data-open="' + o.id + '"><td><b>' + o.id + '</b><div class="small muted">' + S.esc(o.title) + '</div></td><td>' + path + ' ' + (o.pathPending ? '<span class="pend">待定</span>' : '') + '</td><td>' + S.esc(S.partyName(o.destId)) + '</td><td><span class="tag ' + S.tone(o.status) + '">' + S.esc(S.statusLabel(o)) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function orderPage(d, a) {
    const o = S.orderById(d, UI.id);
    if (!o || !S.canSee(o, a)) return '<div class="empty">这张单不是这家店的。<button class="btn sm" data-go="orders">返回</button></div>';
    const prog = S.merchantProgress(o);
    const steps = prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      return '<span class="step ' + cls + '">' + st.label + '</span>';
    }).join('<span class="arrow">›</span>');
    const acts = S.actionsFor(d, o, a);
    const lines = (o.lines || []).map(function (l) { return '<div>' + S.esc(l.who) + ' · ' + S.esc(l.code) + ' · ' + S.esc(S.lineLabel(l.lineStatus)) + ' · ' + S.num(l.grc) + ' GRC</div>'; }).join('');
    return '<button class="btn sm ghost" data-go="orders">← 供货单</button><div class="split" style="margin-top:10px"><div class="card"><div class="card-b">'
      + '<div class="who"><img class="thumb" style="width:84px;height:84px" alt="" src="' + S.asset(o.img, 'merchant') + '"><div><div class="small muted">' + o.id + '</div><h2>' + S.esc(o.title) + '</h2><div>' + S.esc(o.qty) + ' ' + S.esc(o.unit) + '</div></div></div>'
      + '<div class="steps" style="margin:12px 0">' + steps + '</div>'
      + (prog.hint ? '<p>' + S.esc(prog.hint) + '</p>' : '')
      + '<p class="small">去向 ' + S.esc(S.partyName(o.destId)) + (o.witnessId ? ' · 教会见证 ' + S.esc(S.partyName(o.witnessId)) : '') + '</p>'
      + (o.tracking ? '<p class="small">运单 ' + S.esc(o.courier) + ' ' + S.esc(o.tracking) + ' · 接口演示，尚未对接</p>' : '')
      + '<div class="small">' + (lines || '还没有写到具体会友。') + '</div>'
      + (o.pendingNotes || []).map(function (n) { return '<p class="small"><span class="pend">待定</span> ' + S.esc(n) + '</p>'; }).join('')
      + '</div></div><div class="card"><div class="card-h"><h2>商家操作</h2></div><div class="card-b"><div class="btn-row">'
      + (acts.length ? acts.map(function (act) { return '<button class="btn sm primary" data-act="' + act.id + '" data-order="' + o.id + '">' + S.esc(act.label) + (act.pending ? '（待定）' : '') + '</button>'; }).join('') : '<span class="muted">这一步不在商家端。若是平台审核或牧区签收，请到牧区后台 v7。</span>')
      + '</div><p class="links"><a href="../admin/v7.html#/order/' + o.id + '">牧区后台 v7 打开同一张单</a><a href="../app/v12.html#/order/' + o.id + '">信徒 App v12</a></p>'
      + '<div class="log" style="margin-top:10px">' + (o.logs || []).map(function (l) { return '<div><i>' + S.esc(l.at) + ' · ' + S.esc(l.actor) + '</i><div>' + S.esc(l.text) + '</div></div>'; }).join('') + '</div>'
      + '</div></div></div>';
  }
  function settle(d, a) {
    const rows = d.settlements.filter(function (s) { return s.vendorId === a.partyId; });
    return '<div class="banner">平台用金库 AGP 与商家统一集采结算。结算周期、单价、是否另有服务费：待定。这里的「对账已阅」不是终局规则。</div>'
      + rows.map(function (st) {
        const acts = S.settlementActions(st, a);
        const amount = st.amountAgp ? S.agp(st.amountAgp) : (S.num(st.grc) + ' GRC');
        return '<div class="card" style="margin-bottom:12px"><div class="card-h"><h2>' + S.esc(st.title) + '</h2><span class="tag ' + (st.status === 'demo_settled' ? 'sage' : 'gold') + '">' + (st.status === 'demo_settled' ? '已有演示结清' : '对账中') + '</span></div><div class="card-b"><p><b>' + amount + '</b></p><p class="small">' + S.esc(st.note || '') + '</p>' + (st.warning ? '<p class="small"><span class="pend">待定</span> ' + S.esc(st.warning) + '</p>' : '') + (st.merchantRead ? '<p class="small">已阅 ' + S.esc(st.merchantRead.at) + '</p>' : '') + '<div class="btn-row">' + acts.map(function (act) { return '<button class="btn sm primary" data-act="' + act.id + '" data-st="' + st.id + '">' + act.label + '</button>'; }).join('') + '</div></div></div>';
      }).join('');
  }
  function shell(a, title, body) {
    const d = db();
    const nVerify = mine(d, a).filter(function (o) { return o.status === 'ready_verify' || o.path === 'node'; }).length;
    return '<div class="layout"><aside class="sidebar"><div class="sb-brand"><div><b>圣爱工坊</b><small>MERCHANT</small></div></div><div class="sb-ver">合作商家端 · 新页面</div><nav class="sb-nav">'
      + NAV.map(function (n) { return '<button class="sb-item' + (UI.view === n[0] ? ' on' : '') + '" data-go="' + n[0] + '">' + n[1] + (n[0] === 'verify' && nVerify ? '<span class="n">' + nVerify + '</span>' : '') + '</button>'; }).join('')
      + '</nav><div class="sb-foot">' + S.COMPLIANCE.map(function (c) { return '<div>' + S.esc(c) + '</div>'; }).join('')
      + '<div class="links" style="margin-top:8px"><a href="../admin/v7.html">牧区后台 v7</a><a href="../app/v12.html">App v12</a><a href="../partner/">旧同工端</a></div></div></aside><div class="main"><header class="topbar"><button class="btn sm menu-btn" data-nav>菜单</button><div class="tb-title"><div class="crumb">合作商家</div><h1>' + title + '</h1></div><div class="tb-right"><label class="select-pill"><span class="small">店铺</span><select data-actor>'
      + ACTORS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === a.id ? ' selected' : '') + '>' + S.esc(x.title) + '</option>'; }).join('')
      + '</select></label><button class="btn sm" data-reset>重置演示数据</button></div></header><div class="content"><p class="small muted" style="margin-top:0">' + S.esc(a.name) + ' · ' + S.esc(a.blurb) + '</p>' + body + '</div></div></div>';
  }
  function render() {
    const d = db(); const a = actor(); const rows = mine(d, a);
    let title = '总览'; let body = '';
    if (UI.view === 'home') {
      title = a.title;
      const wait = rows.filter(function (o) { return o.status === 'accept' || o.status === 'prepare' || o.status === 'ready_verify'; }).length;
      body = '<div class="banner terra">这是完整方案里的合作商家端，和 App v12、牧区后台 v7 共用同一套供货单。它不是已经并入牧区后台的旧同工机构页。谁发起采购、如何接单、货送到哪里：待定。下面两条路径都是演示。</div>'
        + '<div class="grid g3"><div class="kpi"><span>本店供货单</span><b>' + rows.length + '</b><em>只看自己</em></div><div class="kpi"><span>待处理</span><b>' + wait + '</b><em>接单、备货或核销</em></div><div class="kpi"><span>分发节点</span><b>' + rows.filter(function (o) { return o.path === 'node'; }).length + '</b><em>核销路径待定</em></div></div>'
        + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>最近的单</h2></div>' + table(rows) + '</div>';
    } else if (UI.view === 'orders') { title = '接单 · 备货 · 发货'; body = '<div class="card">' + table(rows) + '</div>'; }
    else if (UI.view === 'verify') { title = '分发节点核销'; body = '<div class="banner">商家作为认证分发节点时，在这里核销兑换码。教会如何见证：待定。</div><div class="card">' + table(rows.filter(function (o) { return o.path === 'node' || o.status === 'ready_verify'; })) + '</div>'; }
    else if (UI.view === 'settle') { title = '对账'; body = settle(d, a); }
    else if (UI.view === 'questions') {
      title = '待定事项';
      body = S.OPEN.filter(function (q) { return ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q14', 'Q15'].indexOf(q.id) >= 0; }).map(function (q) {
        return '<div class="card" style="margin-bottom:8px"><div class="card-b"><b>' + S.esc(q.title) + '</b> <span class="pend">待定</span><div class="small">' + S.esc(q.detail) + '</div></div></div>';
      }).join('');
    } else body = orderPage(d, a);
    document.getElementById('app').innerHTML = shell(a, title, body);
  }
  function needForm(action) {
    if (action === 'ship') return 'tracking';
    if (action === 'decline' || action === 'resolve_as') return 'note';
    if (action === 'verify') return 'code';
    if (action === 'apply_as') return 'aftersale';
    return null;
  }
  function openForm(action, orderId, stId) {
    let fields = '';
    if (needForm(action) === 'tracking') fields = '<label class="field"><span>物流公司</span><select class="input" name="courier"><option>国内演示物流</option><option>DHL</option><option>UPS</option></select></label><label class="field"><span>运单号</span><input class="input" name="tracking" placeholder="可留空"></label>';
    if (needForm(action) === 'note') fields = '<label class="field"><span>说明</span><textarea class="input" name="note"></textarea></label>';
    if (needForm(action) === 'code') fields = '<label class="field"><span>兑换码</span><input class="input" name="code" placeholder="GRACE-BNE-2218"></label>';
    if (needForm(action) === 'aftersale') fields = '<label class="field"><span>类型</span><select class="input" name="type"><option value="resend">补发</option><option value="exchange">退换</option></select></label><label class="field"><span>说明</span><textarea class="input" name="note"></textarea></label>';
    const box = document.createElement('div');
    box.className = 'scrim';
    box.innerHTML = '<form class="modal"><h3>填写这一步</h3><div class="b">' + fields + '<p class="xs muted">标了待定的规则不会因为这次操作变成已定。</p></div><div class="f"><button type="button" class="btn" data-close>取消</button><button class="btn primary">确认</button></div></form>';
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-close]')) box.remove(); });
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      data.orderId = orderId; data.settlementId = stId;
      const d = db(); const res = S.apply(d, actor(), action, data);
      if (!res.ok) toast(res.error); else { S.save(d); toast('已更新'); }
      box.remove(); render();
    });
    document.body.appendChild(box);
  }
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go],[data-open],[data-act],[data-reset],[data-nav]');
    if (!t) return;
    if (t.hasAttribute('data-nav')) { document.body.classList.toggle('nav'); return; }
    document.body.classList.remove('nav');
    if (t.hasAttribute('data-go')) return go(t.getAttribute('data-go'));
    if (t.hasAttribute('data-open')) return go('order', t.getAttribute('data-open'));
    if (t.hasAttribute('data-reset')) { S.reset(); toast('已恢复初始演示数据'); render(); return; }
    if (t.hasAttribute('data-act')) {
      const action = t.getAttribute('data-act');
      const orderId = t.getAttribute('data-order');
      const stId = t.getAttribute('data-st');
      if (needForm(action)) openForm(action, orderId, stId);
      else {
        const d = db(); const res = S.apply(d, actor(), action, { orderId: orderId, settlementId: stId });
        if (!res.ok) toast(res.error); else { S.save(d); toast('已更新'); render(); }
      }
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-actor]')) {
      UI.actorId = e.target.value;
      try { sessionStorage.setItem('sag_supply_v12_merchant', UI.actorId); } catch (err) {}
      render();
    }
  });
  window.addEventListener('hashchange', function () { readHash(); render(); });
  window.addEventListener('storage', function (e) { if (e.key === S.KEY) render(); });
  try { UI.actorId = sessionStorage.getItem('sag_supply_v12_merchant') || 'bne'; } catch (e) {}
  readHash(); render();
})();
