/* 合作商家端完整审阅页。供货单与 App v12、牧区后台 v7 共用 sag_supply_v12。 */
(function () {
  const S = window.SAG_SUPPLY;
  let shop = 'm-bne';
  try { shop = sessionStorage.getItem('sag_end_shop') || 'm-bne'; } catch (e) {}
  const UI = { tab: 'home', id: '', status: 'all', q: '' };

  const GOODS = {
    'm-bne': [
      { id: 'g1', name: '橄榄木小十字架', sku: 'BNE-CROSS-S', grc: 200, demoAgp: 20, stock: 18, path: '分发节点核销', ship: '布里斯班门店' },
      { id: 'g2', name: '蜂蜡香薰蜡烛', sku: 'BNE-CANDLE-1', grc: 180, demoAgp: 18, stock: 12, path: '集采发往牧区', ship: '悉尼恩典堂' },
      { id: 'g3', name: '亚麻祷告手帕', sku: 'BNE-CLOTH', grc: 90, demoAgp: 9, stock: 40, path: '待定', ship: '待定' },
      { id: 'g4', name: '橄榄木书签', sku: 'BNE-MARK', grc: 60, demoAgp: 6, stock: 55, path: '待定', ship: '待定' }
    ],
    'm-hcm': [
      { id: 'h1', name: '灵修笔记本（亚麻封面）', sku: 'HCM-NOTE', grc: 150, demoAgp: 15, stock: 40, path: '集采发往牧区', ship: '悉尼恩典堂' },
      { id: 'h2', name: '亚洲公平贸易茶 · 100g', sku: 'HCM-TEA', grc: 90, demoAgp: 9, stock: 30, path: '集采发往牧区', ship: '已分发' },
      { id: 'h3', name: '手绘主日程序单夹', sku: 'HCM-CLIP', grc: 70, demoAgp: 7, stock: 22, path: '待定', ship: '待定' }
    ]
  };

  function actor() {
    const hcm = shop === 'm-hcm';
    return { role: 'merchant', partyId: shop, name: hcm ? '示例商家 · Lan 姊妹' : '示例商家 · 吴老板' };
  }
  function esc(s) { return S.esc(s); }
  function toast(t) {
    const n = document.getElementById('toast');
    n.textContent = t; n.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { n.classList.remove('show'); }, 2000);
  }
  function orders() { return S.visibleOrders(S.load(), actor()); }
  function go(tab, id) { UI.tab = tab; UI.id = id || ''; location.hash = '#/' + tab + (id ? '/' + id : ''); render(); }

  function orderTable(rows) {
    if (!rows.length) return '<div class="empty">这家店没有符合筛选的供货单。</div>';
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th>单号</th><th>品名</th><th>路径</th><th>数量</th><th>去向</th><th>状态</th><th>会友</th></tr></thead><tbody>'
      + rows.map(function (o) {
        return '<tr class="click" data-open="' + o.id + '"><td><b>' + esc(o.id) + '</b></td><td>' + esc(o.title) + '</td><td>' + (o.path === 'node' ? '分发节点核销' : '集采发往牧区') + ' <span class="pend">待定</span></td><td>' + o.qty + ' ' + esc(o.unit) + '</td><td>' + esc(S.partyName(o.destId)) + '</td><td><span class="tag ' + (S.tone(o.status) === 'sage' ? 'sage' : S.tone(o.status) === 'terra' ? 'terra' : '') + '">' + esc(S.statusLabel(o)) + '</span></td><td>' + (o.lines || []).length + ' 人</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function steps(o) {
    const prog = S.merchantProgress(o);
    return '<div class="sp-steps">' + prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      return '<span class="sp-step ' + cls + '">' + st.label + '</span>';
    }).join(' <b style="color:#C2A04E">›</b> ') + '</div>' + (prog.hint ? '<p>' + esc(prog.hint) + '</p>' : '');
  }
  function detail(id) {
    const o = S.orderById(S.load(), id);
    if (!o || !S.canSee(o, actor())) return '<div class="empty">这张单不是本店的。<button class="btn" data-tab="orders">返回</button></div>';
    const acts = S.actionsFor(S.load(), o, actor());
    const lines = (o.lines || []).map(function (l) {
      return '<tr><td>' + esc(l.who) + '</td><td>' + l.qty + ' ' + esc(o.unit) + '</td><td><code>' + esc(l.code) + '</code></td><td>' + esc(S.lineLabel(l.lineStatus)) + '</td><td>' + (l.grc ? S.num(l.grc) + ' GRC' : '') + (l.pickedAt ? '<div class="xs muted">' + esc(l.pickedAt) + '</div>' : '') + '</td></tr>';
    }).join('');
    const cases = S.casesOf(S.load(), o.id);
    const price = o.price || {};
    return '<button class="btn" data-tab="orders">← 供货单</button><div class="grid cols-2-1" style="margin-top:12px"><div>'
      + '<div class="card"><div class="card-h"><h2>' + esc(o.title) + '</h2><span class="tag">' + esc(S.statusLabel(o)) + '</span></div><div class="card-b">'
      + '<p><b>' + esc(o.id) + '</b> · ' + esc(o.qty) + ' ' + esc(o.unit) + ' · 供货方 ' + esc(S.partyName(o.vendorId)) + '</p>'
      + steps(o)
      + '<div class="form-grid" style="margin-top:10px">'
      + kv('路径', (o.path === 'node' ? '商家分发节点核销' : '集采发往认领牧区') + '（规则待定）')
      + kv('去向', S.partyName(o.destId))
      + kv('见证牧区', o.witnessId ? S.partyName(o.witnessId) : '—')
      + kv('兑换口径', (price.grc ? S.num(price.grc) + ' GRC / ' + o.unit : '—') + ' · 约 ' + (price.demoAgp || '—') + ' AGP（不是合同价）')
      + kv('合同单价', '待定')
      + kv('运费谁出', o.freightPayer || '待定')
      + kv('清关', o.customs && o.customs.needed === null ? '跨境是否清关，待定' : (o.customs && o.customs.needed ? '需要' : '本单按境内演示'))
      + kv('物流', o.tracking ? (o.courier + ' ' + o.tracking + ' · 接口演示，尚未对接') : '还没有运单')
      + kv('分箱', (o.boxes && o.boxes.length) ? o.boxes.map(function (b) { return b.id + ' ' + b.kg + 'kg ' + b.status; }).join('；') : '未分箱')
      + '</div>'
      + (o.pendingNotes || []).map(function (n) { return '<p><span class="pend">待定</span> ' + esc(n) + '</p>'; }).join('')
      + '</div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>会友与兑换码</h2></div>' + (lines ? '<table class="tbl"><thead><tr><th>会友</th><th>数量</th><th>兑换码</th><th>状态</th><th>恩典金</th></tr></thead><tbody>' + lines + '</tbody></table>' : '<div class="empty">这张集采单还没有写到具体会友。汇总 ' + (o.unnamedQty || 0) + '。</div>') + '</div>'
      + '<div class="card mt16"><div class="card-h"><h2>售后</h2></div><div class="card-b">' + (cases.length ? cases.map(function (c) { return '<p><b>' + esc(c.id) + '</b> ' + esc(S.AS_TYPE[c.type] || '') + ' · ' + esc(S.AS_STATUS[c.status] || '') + '<br>' + esc(c.title) + (c.resolution ? '<br><span class="muted">' + esc(c.resolution) + '</span>' : '') + '</p>'; }).join('') : '还没有售后。终裁规则待定。') + '</div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>操作记录</h2></div><div class="card-b">' + (o.logs || []).map(function (l) { return '<div style="margin-bottom:8px"><div class="xs muted">' + esc(l.at) + ' · ' + esc(l.actor) + '</div><div>' + esc(l.text) + '</div></div>'; }).join('') + '</div></div>'
      + '</div><div><div class="card"><div class="card-h"><h2>本店可做的</h2></div><div class="card-b"><div class="btn-row">'
      + (acts.length ? acts.map(function (a) { return '<button class="btn primary" data-act="' + a.id + '" data-order="' + o.id + '">' + esc(a.label) + (a.pending ? '（待定）' : '') + '</button>'; }).join('') : '<span class="muted">这一步在平台或认领牧区。审核、清关、牧区签收不在商家端。</span>')
      + '</div><p class="small"><a href="../app/v12.html#/supply/order/' + o.id + '">信徒 App 同一张单</a><br><a href="../admin/v7.html#/sp_order/' + o.id + '">牧区后台 v7 同一张单</a></p></div></div></div></div>';
  }
  function kv(k, v) { return '<div class="field"><label>' + k + '</label><div>' + v + '</div></div>'; }

  function bills() {
    const rows = S.load().settlements.filter(function (st) { return st.vendorId === shop; });
    return rows.map(function (st) {
      const acts = S.settlementActions(st, actor());
      return '<div class="card"><div class="card-h"><h2>' + esc(st.title) + '</h2><span class="tag">' + esc(st.status) + '</span></div><div class="card-b">'
        + '<p>恩典金汇总 <b>' + S.num(st.grc) + ' GRC</b> · 演示折合 <b>' + (st.amountAgp ? S.agp(st.amountAgp) : '合同价待定') + '</b></p>'
        + '<p class="small">' + esc(st.note || '') + '</p>'
        + (st.warning ? '<p><span class="pend">待定</span> ' + esc(st.warning) + '</p>' : '')
        + '<p class="small">关联 ' + (st.orders || []).map(function (id) { return '<a href="#/order/' + id + '" data-open="' + id + '">' + id + '</a>'; }).join(' · ') + '</p>'
        + (st.merchantRead ? '<p class="small">已阅 ' + esc(st.merchantRead.at) + ' · ' + esc(st.merchantRead.by) + '</p>' : '')
        + '<div class="btn-row">' + acts.map(function (a) { return '<button class="btn primary" data-act="' + a.id + '" data-st="' + st.id + '">' + esc(a.label) + '</button>'; }).join('') + '</div></div></div>';
    }).join('') || '<div class="empty">没有对账单。</div>';
  }

  function home() {
    const rows = orders();
    const wait = rows.filter(function (o) { return ['accept', 'prepare', 'ready_verify', 'review'].indexOf(o.status) >= 0; }).length;
    return '<div class="grid g4"><div class="kpi"><div class="k-top"><span>本店供货单</span></div><div class="k-val">' + rows.length + '</div></div>'
      + '<div class="kpi"><div class="k-top"><span>待处理</span></div><div class="k-val">' + wait + '</div><div class="k-sub">审核、接单、备货或核销</div></div>'
      + '<div class="kpi"><div class="k-top"><span>在售货品</span></div><div class="k-val">' + GOODS[shop].length + '</div></div>'
      + '<div class="kpi"><div class="k-top"><span>对账单</span></div><div class="k-val">' + S.load().settlements.filter(function (s) { return s.vendorId === shop; }).length + '</div></div></div>'
      + '<div class="card mt16"><div class="card-h"><h2>最近的供货单</h2></div>' + orderTable(rows) + '</div>';
  }
  function goods() {
    return '<div class="card"><div class="card-h"><h2>供货商品</h2></div><table class="tbl"><thead><tr><th>货品</th><th>SKU</th><th>兑换口径</th><th>库存</th><th>演示路径</th><th>送到</th></tr></thead><tbody>'
      + GOODS[shop].map(function (g) { return '<tr class="click" data-good="' + g.id + '"><td><b>' + esc(g.name) + '</b></td><td>' + esc(g.sku) + '</td><td>' + g.grc + ' GRC · 约 ' + g.demoAgp + ' AGP<br><span class="pend">合同价待定</span></td><td>' + g.stock + '</td><td>' + esc(g.path) + '</td><td>' + esc(g.ship) + '</td></tr>'; }).join('')
      + '</tbody></table></div>';
  }
  function goodDetail(id) {
    const g = GOODS[shop].find(function (x) { return x.id === id; });
    if (!g) return goods();
    return '<button class="btn" data-tab="goods">← 商品</button><div class="card mt16"><div class="card-h"><h2>' + esc(g.name) + '</h2></div><div class="card-b"><p>SKU ' + esc(g.sku) + '</p><p>兑换 ' + g.grc + ' 恩典金，演示约 ' + g.demoAgp + ' AGP。合同单价、结算周期、运费归属：<span class="pend">待定</span></p><p>库存 ' + g.stock + ' · 路径 ' + esc(g.path) + ' · 送到 ' + esc(g.ship) + '</p><p class="small muted">恩典金（GRC）仅可兑换实物，不可提现、不可转让。</p></div></div>';
  }
  function shopCard() {
    const p = S.party(shop);
    return '<div class="card"><div class="card-h"><h2>' + esc(p.name) + '</h2><span class="pend">尚未签约</span></div><div class="card-b"><div class="form-grid">'
      + kv('负责人', p.lead) + kv('城市', p.city + ' · ' + p.country) + kv('角色', '合作商家，也可作认证分发节点')
      + kv('结算', '平台用金库 AGP 统一集采。周期与单价待定。')
      + kv('发货', '谁发起采购、接到单后货送到牧区还是本店，待定。')
      + '</div><p class="small">同工机构/产地节点：演示，尚未签约。实际法币结算与合规方案待定。</p></div></div>'
      + '<div class="card"><div class="card-h"><h2>员工</h2><span class="pend">权限待定</span></div><table class="tbl"><thead><tr><th>人</th><th>演示岗位</th><th>能做的</th></tr></thead><tbody>'
      + '<tr><td>' + esc(p.lead) + '</td><td>店主</td><td>接单、备货、发货、核销、看对账</td></tr>'
      + '<tr><td>示例店员</td><td>核销</td><td>只核销兑换码。岗位是否单设，待定。</td></tr></tbody></table></div>';
  }

  function render() {
    const p = S.party(shop);
    const tabs = [['home', '总览'], ['shop', '店铺'], ['goods', '商品'], ['orders', '供货单'], ['verify', '核销'], ['bill', '对账'], ['open', '待定']];
    let main = '';
    if (UI.tab === 'home') main = home();
    else if (UI.tab === 'shop') main = shopCard();
    else if (UI.tab === 'goods') main = UI.id ? goodDetail(UI.id) : goods();
    else if (UI.tab === 'orders' || UI.tab === 'order') main = UI.id ? detail(UI.id) : filterOrders();
    else if (UI.tab === 'verify') main = '<div class="banner">到店核销。教会如何见证，待定。核销后信徒端显示已核销。</div>' + orderTable(orders().filter(function (o) { return o.path === 'node' || o.status === 'ready_verify'; }));
    else if (UI.tab === 'bill') main = '<div class="banner terra">平台用金库 AGP 与商家统一集采结算。结算周期、单价、是否另有费用：待定。</div>' + bills();
    else main = S.OPEN.map(function (q) { return '<div class="card"><div class="card-b"><b>' + esc(q.id) + ' ' + esc(q.title) + '</b> <span class="pend">待定</span><p class="small">' + esc(q.detail) + '</p></div></div>'; }).join('');
    document.getElementById('app').innerHTML = '<div class="layout"><aside class="sidebar"><div class="sb-brand"><div><b>圣爱工坊</b><small>MERCHANT</small></div></div><div class="sb-ver">合作商家端</div><nav class="sb-nav">'
      + tabs.map(function (t) { return '<button class="sb-item' + (UI.tab === t[0] || (t[0] === 'orders' && UI.tab === 'order') ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('')
      + '</nav><div class="sb-foot">演示，未上链<br>恩典金（GRC）仅可兑换实物，不可提现、不可转让<br>同工机构/产地节点：演示，尚未签约<br>实际法币结算与合规方案待定<div style="margin-top:8px"><a href="./index.html">全部端</a></div></div></aside>'
      + '<div class="main"><header class="topbar"><div class="tb-title"><div class="crumb">是否独立上线：待定</div><h1>' + esc(p.name) + '</h1></div><div class="tb-right"><select data-shop><option value="m-bne"' + (shop === 'm-bne' ? ' selected' : '') + '>绿篮亚洲杂货</option><option value="m-hcm"' + (shop === 'm-hcm' ? ' selected' : '') + '>西贡手作坊</option></select></div></header><div class="content"><div class="banner">这是商家自己的完整页面，不是跳到别处的目录。谁发起采购、如何接单、货送到哪里：待定。</div>' + main + '</div></div></div>';
  }
  function filterOrders() {
    let rows = orders();
    if (UI.status !== 'all') rows = rows.filter(function (o) { return o.status === UI.status; });
    if (UI.q) rows = rows.filter(function (o) { return (o.id + o.title).indexOf(UI.q) >= 0; });
    const statuses = ['all'].concat(orders().map(function (o) { return o.status; }).filter(function (s, i, a) { return a.indexOf(s) === i; }));
    return '<div class="toolbar"><input class="input" style="max-width:220px" data-q placeholder="搜索单号或品名" value="' + esc(UI.q) + '">'
      + statuses.map(function (s) { return '<button class="chip' + (UI.status === s ? ' on' : '') + '" data-status="' + s + '">' + (s === 'all' ? '全部' : S.STATUS[s] || s) + '</button>'; }).join('')
      + '</div><div class="card">' + orderTable(rows) + '</div>';
  }

  function need(action) {
    return { decline: 1, resolve_as: 1, ship: 1, verify: 1, apply_as: 1 }[action] || 0;
  }
  function run(action, payload) {
    const d = S.load();
    const res = S.apply(d, actor(), action, payload);
    if (!res.ok) { toast(res.error); return; }
    S.save(d); toast('已更新，其他端同一单号会一起变'); render();
  }
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-tab],[data-open],[data-good],[data-act],[data-status]');
    if (!t) return;
    if (t.hasAttribute('data-tab')) { UI.id = ''; go(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-open')) { UI.tab = 'order'; UI.id = t.getAttribute('data-open'); render(); return; }
    if (t.hasAttribute('data-good')) { UI.tab = 'goods'; UI.id = t.getAttribute('data-good'); render(); return; }
    if (t.hasAttribute('data-status')) { UI.status = t.getAttribute('data-status'); render(); return; }
    const action = t.getAttribute('data-act');
    const orderId = t.getAttribute('data-order');
    const stId = t.getAttribute('data-st');
    let extra = {};
    if (need(action)) {
      const v = window.prompt(action === 'verify' ? '兑换码' : action === 'ship' ? '运单号，可留空' : '说明', action === 'verify' ? 'GRACE-BNE-2218' : '');
      if (v == null) return;
      extra = { note: v, code: v, tracking: v, courier: '国内演示物流' };
    }
    extra.orderId = orderId; extra.settlementId = stId;
    run(action, extra);
  });
  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-shop]')) return;
    shop = e.target.value; UI.id = '';
    try { sessionStorage.setItem('sag_end_shop', shop); } catch (err) {}
    render();
  });
  document.addEventListener('input', function (e) {
    if (!e.target.matches('[data-q]')) return;
    UI.q = e.target.value; render();
    const n = document.querySelector('[data-q]'); if (n) { n.focus(); const i = UI.q.length; n.setSelectionRange(i, i); }
  });
  const hash = location.hash.replace(/^#\/?/, '').split('/');
  if (hash[0]) UI.tab = hash[0];
  if (hash[1]) UI.id = decodeURIComponent(hash[1]);
  render();
})();
