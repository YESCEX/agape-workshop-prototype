/* 牧区后台 v7 · 厂商供货原型。产地牧区使用「牧区管理员」身份，不另开产地端。 */
(function () {
  const S = window.SAG_SUPPLY;
  const ACTORS = [
    { id: 'platform', role: 'platform', partyId: null, name: '平台运营与客服（示例）', title: '平台运营与客服', blurb: '审核、转单、清关、结汇演示' },
    { id: 'deacon-syd', role: 'deacon', partyId: 's-syd', name: '示例 · 许姊妹', title: '牧区执事 · 悉尼恩典堂', blurb: '签收、破损、主日核销' },
    { id: 'pastor-syd', role: 'pastor', partyId: 's-syd', name: '示例牧者 林恩慈', title: '主任牧师 · 悉尼恩典堂', blurb: '查看本堂。联署是否必需：待定' },
    { id: 'deacon-sgp', role: 'deacon', partyId: 's-sgp', name: '示例 · 黄姊妹', title: '牧区执事 · 新加坡河畔福音堂', blurb: '本堂清关异常与部分到货' },
    { id: 'deacon-tor', role: 'deacon', partyId: 's-tor', name: '示例 · 何姊妹', title: '牧区执事 · 多伦多恩典华人团契', blurb: '查看已完成的整箱' },
    { id: 'origin-bmt', role: 'origin', partyId: 'o-bmt', name: '示例牧者 阮文恩', title: '牧区管理员 · 邦美蜀西原教会', blurb: '产地接单、备货、分箱、发运' },
    { id: 'origin-dalat', role: 'origin', partyId: 'o-dalat', name: '示例 · H\'Liên 姊妹', title: '牧区管理员 · 郎边织布姊妹小组', blurb: '产地接单、备货、分箱、发运' }
  ];
  const NAV = [
    ['home', '总览'],
    ['orders', '供货单'],
    ['review', '审核与转单'],
    ['customs', '清关与异常'],
    ['receive', '签收与破损'],
    ['aftersale', '售后'],
    ['settle', '结算对账'],
    ['questions', '待定事项']
  ];
  const UI = { view: 'home', id: '', kind: 'all', q: '', mine: false, actorId: 'platform' };

  function actor() { return ACTORS.find(function (a) { return a.id === UI.actorId; }) || ACTORS[0]; }
  function db() { return S.load(); }
  function toast(t) {
    const n = document.getElementById('toast');
    n.textContent = t;
    n.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { n.classList.remove('show'); }, 2400);
  }
  function go(view, id) {
    UI.view = view;
    UI.id = id || '';
    const hash = view === 'order' ? '#/order/' + id : '#/' + view;
    if (location.hash !== hash) location.hash = hash;
    render();
  }
  function readHash() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'order' && p[1]) { UI.view = 'order'; UI.id = decodeURIComponent(p[1]); return; }
    if (NAV.some(function (n) { return n[0] === p[0]; })) { UI.view = p[0]; UI.id = ''; return; }
    UI.view = 'home';
  }
  function todo(d, o, a) {
    return S.actionsFor(d, o, a).filter(function (x) { return x.id !== 'apply_as'; });
  }
  function mineCount(d, a) {
    return S.visibleOrders(d, a).filter(function (o) { return todo(d, o, a).length; }).length;
  }
  function visibleSettlements(d, a) {
    if (a.role === 'platform') return d.settlements;
    if (a.role === 'origin') return d.settlements.filter(function (s) { return s.vendorId === a.partyId; });
    const ids = S.visibleOrders(d, a).map(function (o) { return o.settlementId; });
    return d.settlements.filter(function (s) { return ids.indexOf(s.id) >= 0; });
  }
  function tag(text, tone) { return '<span class="tag ' + (tone || '') + '">' + S.esc(text) + '</span>'; }
  function pend(text) { return '<span class="pend">待定' + (text ? ' · ' + S.esc(text) : '') + '</span>'; }
  function moneyOf(o) {
    if (o.kind === 'merchant') {
      const g = o.price.grc ? S.num(o.price.grc) + ' GRC / ' + S.esc(o.unit) : '';
      return g + ' ' + pend('合同价');
    }
    return '销货价 ' + S.agp(o.price.sale) + ' · 产地价 ' + S.agp(o.price.origin) + ' · 结汇 ' + S.agp(o.price.pay) + ' / ' + S.esc(o.unit);
  }

  function listFor(d, a) {
    let rows = S.visibleOrders(d, a);
    if (UI.view === 'review') rows = rows.filter(function (o) { return ['review', 'returned', 'rejected', 'accept'].indexOf(o.status) >= 0; });
    if (UI.view === 'customs') rows = rows.filter(function (o) { return ['shipped', 'customs', 'customs_hold', 'port', 'partial'].indexOf(o.status) >= 0 && (o.kind === 'origin' || o.customs.needed !== false); });
    if (UI.view === 'receive') rows = rows.filter(function (o) { return ['receive', 'partial', 'sunday'].indexOf(o.status) >= 0 || o.damage; });
    if (UI.view === 'aftersale') {
      const ids = d.aftersales.map(function (c) { return c.orderId; });
      rows = rows.filter(function (o) { return ids.indexOf(o.id) >= 0; });
    }
    if (UI.kind === 'origin') rows = rows.filter(function (o) { return o.kind === 'origin'; });
    if (UI.kind === 'merchant') rows = rows.filter(function (o) { return o.kind === 'merchant'; });
    if (UI.mine) rows = rows.filter(function (o) { return todo(d, o, a).length; });
    const q = UI.q.trim();
    if (q) rows = rows.filter(function (o) { return (o.id + o.title + S.partyName(o.vendorId) + S.partyName(o.destId)).indexOf(q) >= 0; });
    return rows;
  }

  function row(d, o, a) {
    const acts = todo(d, o, a).length;
    const open = S.openAftersale(d, o.id);
    return '<tr class="click" data-open="' + o.id + '"><td><div class="who"><img class="thumb" alt="" src="' + S.asset(o.img, 'admin') + '"><div><b>' + S.esc(o.id) + '</b><div class="small muted">' + S.esc(o.title) + '</div></div></div></td>'
      + '<td>' + tag(S.vendorTypeLabel(o.vendorType), o.kind === 'merchant' ? 'terra' : 'umber') + '<div class="small">' + S.esc(S.partyName(o.vendorId)) + '</div></td>'
      + '<td>' + S.esc(S.partyName(o.destId)) + (o.witnessId && o.witnessId !== o.destId ? '<div class="small muted">见证 ' + S.esc(S.partyName(o.witnessId)) + '</div>' : '') + '</td>'
      + '<td>' + tag(S.statusLabel(o), S.tone(o.status)) + (open ? ' ' + tag('售后处理中', 'terra') : '') + (o.full ? '' : ' ' + tag('未满额', 'gold')) + (o.pathPending ? '<div class="mt">' + pend('路径') + '</div>' : '') + '</td>'
      + '<td class="small">' + (acts ? tag(acts + ' 项可操作', 'sage') : '<span class="muted">查看</span>') + '</td></tr>';
  }
  function table(d, rows, a) {
    if (!rows.length) return '<div class="empty">这个身份下没有符合条件的供货单。</div>';
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th>供货单</th><th>供货方</th><th>去向</th><th>状态</th><th></th></tr></thead><tbody>'
      + rows.map(function (o) { return row(d, o, a); }).join('') + '</tbody></table></div>';
  }
  function filters() {
    const chips = [['all', '全部'], ['origin', '产地牧区'], ['merchant', '合作商家']];
    return '<div class="toolbar"><div class="search"><input data-q placeholder="搜索单号、品名、供货方" value="' + S.esc(UI.q) + '"></div>'
      + chips.map(function (c) { return '<button class="chip' + (UI.kind === c[0] ? ' on' : '') + '" data-kind="' + c[0] + '">' + c[1] + '</button>'; }).join('')
      + '<button class="chip' + (UI.mine ? ' on' : '') + '" data-mine="1">待我处理</button></div>';
  }

  function home(d, a) {
    const all = S.visibleOrders(d, a);
    const origin = all.filter(function (o) { return o.kind === 'origin'; }).length;
    const merchant = all.filter(function (o) { return o.kind === 'merchant'; }).length;
    const hold = all.filter(function (o) { return o.status === 'customs_hold' || o.status === 'partial'; }).length;
    const after = d.aftersales.filter(function (c) { return c.status === 'open' && all.some(function (o) { return o.id === c.orderId; }); }).length;
    const ready = visibleSettlements(d, a).filter(function (s) { return s.eligible && s.status === 'ready'; }).length;
    return '<div class="banner">厂商包括产地牧区和合作商家。产地牧区在本后台用牧区管理员操作；合作商家在独立的商家端接单。本页是演示，不产生真实结算。</div>'
      + '<div class="grid g4">'
      + kpi('待我处理', mineCount(d, a), '按当前身份')
      + kpi('产地牧区供货', origin, '整箱认领')
      + kpi('合作商家供货', merchant, '集采或分发节点')
      + kpi('清关异常 / 部分到货', hold, '需要跟进')
      + '</div>'
      + '<div class="grid g2" style="margin-top:12px">'
      + kpi('未结售后', after, '退换、补发、部分到货')
      + kpi('可演示结汇', ready, '须已满额。联署待定')
      + '</div>'
      + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>供货单</h2><button class="btn sm" data-go="orders">全部</button></div>'
      + table(d, all.slice(0, 6), a) + '</div>'
      + '<p class="quote">' + S.esc(S.VERSE) + '<br><span class="small">' + S.esc(S.VERSE_REF) + '</span></p>';
  }
  function kpi(label, n, sub) { return '<div class="kpi"><span>' + label + '</span><b>' + n + '</b><em>' + sub + '</em></div>'; }

  function orderPage(d, a) {
    const o = S.orderById(d, UI.id);
    if (!o || !S.canSee(o, a)) return '<div class="empty">这张供货单不在当前身份的范围内。<button class="btn sm" data-go="orders">返回</button></div>';
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    const steps = prog.steps.map(function (st, i) {
      const cls = prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '';
      return '<span class="step ' + cls + '">' + (prog.cur > i ? '✓ ' : '') + st.label + '</span>' + (i < prog.steps.length - 1 ? '<span class="arrow">›</span>' : '');
    }).join('');
    const acts = S.actionsFor(d, o, a);
    const cases = S.casesOf(d, o.id);
    const st = S.settlementById(d, o.settlementId);
    const lines = (o.lines || []).map(function (l) {
      return '<tr><td>' + S.esc(l.who) + '</td><td>' + l.qty + ' ' + S.esc(o.unit) + '</td><td class="num">' + S.esc(l.code) + '</td><td>' + tag(S.lineLabel(l.lineStatus), l.lineStatus === 'picked' || l.lineStatus === 'verified' ? 'sage' : l.lineStatus === 'damaged' ? 'terra' : 'gold') + '</td><td class="small">' + (l.agp ? S.agp(l.agp) + ' → ' + S.num(l.grc) + ' GRC + ' + S.num(l.fruit) + ' 圣爱果' : S.num(l.grc) + ' GRC') + '</td></tr>';
    }).join('');
    return '<button class="btn sm ghost" data-go="orders">← 供货单</button>'
      + '<div class="split" style="margin-top:10px"><div>'
      + '<div class="card"><div class="card-b"><div class="who"><img class="thumb" style="width:72px;height:72px" alt="" src="' + S.asset(o.img, 'admin') + '"><div><div class="small muted">' + S.esc(o.id) + '</div><h2>' + S.esc(o.title) + '</h2><div style="margin-top:6px">' + tag(S.vendorTypeLabel(o.vendorType), o.kind === 'merchant' ? 'terra' : '') + ' ' + tag(S.statusLabel(o), S.tone(o.status)) + (o.full ? ' ' + tag('已满额', 'sage') : ' ' + tag('未满额', 'gold')) + '</div></div></div>'
      + '<p class="small" style="margin:10px 0 6px">' + moneyOf(o) + '</p>'
      + (o.kind === 'origin' ? '<p class="small muted">国际箱运费由认领牧区承担，已含在销货价里。产地按产地价供货，其中结汇货款 ' + S.agp(o.price.pay) + ' / ' + S.esc(o.unit) + '，满额后才付。</p>' : '<p class="small">' + pend('商家路径') + ' 平台用金库 AGP 与商家统一集采结算；教会见证与分发。谁发起、送到哪里，见右侧待定。</p>')
      + '<div class="steps" style="margin-top:10px">' + steps + '</div>'
      + (prog.hint ? '<p class="small" style="margin-bottom:0">' + S.esc(prog.hint) + '</p>' : '')
      + '</div></div>'
      + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>具名会友</h2></div>' + (lines ? '<table class="tbl"><thead><tr><th>会友</th><th>数量</th><th>领取码 / 兑换码</th><th>状态</th><th>恩典</th></tr></thead><tbody>' + lines + '</tbody></table>' : '<div class="empty">这张单还没有写到具体会友。其余 ' + (o.unnamedQty || 0) + ' 是本堂汇总。</div>')
      + (o.unnamedQty ? '<p class="xs muted" style="padding:0 12px 12px">另有 ' + o.unnamedQty + ' ' + S.esc(o.unit) + ' 记在本堂汇总里，不逐一列出。</p>' : '')
      + '</div>'
      + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>箱子与物流</h2></div><div class="card-b small">'
      + ((o.boxes && o.boxes.length) ? o.boxes.map(function (b) { return '<div>' + S.esc(b.id) + ' · ' + b.kg + ' kg · ' + S.esc(b.status) + '</div>'; }).join('') : '还没有分箱。')
      + '<div style="margin-top:6px">' + (o.tracking ? S.esc(o.courier) + ' ' + S.esc(o.tracking) + ' · 接口演示，尚未对接' : '还没有运单') + '</div>'
      + (o.customs && o.customs.exception ? '<div style="margin-top:6px">' + tag('清关异常', 'terra') + ' ' + S.esc(o.customs.exception) + '</div>' : '')
      + (o.partial ? '<div style="margin-top:6px">' + tag('部分到货', 'terra') + ' ' + o.partial.arrived + ' / ' + o.partial.total + ' 箱。' + S.esc(o.partial.note) + '</div>' : '')
      + (o.damage ? '<div style="margin-top:6px">' + tag('破损', 'terra') + ' ' + o.damage.qty + ' · ' + S.esc(o.damage.note) + '</div>' : '')
      + '</div></div></div><div>'
      + '<div class="card"><div class="card-h"><h2>这一步谁来操作</h2></div><div class="card-b"><div class="btn-row">'
      + (acts.length ? acts.map(function (act) { return '<button class="btn sm ' + (act.pending ? '' : 'primary') + '" data-act="' + act.id + '" data-order="' + o.id + '">' + S.esc(act.label) + (act.pending ? '（待定）' : '') + '</button>'; }).join('') : '<span class="muted">当前身份没有可做的操作。换一个身份，或到商家端处理商家自己的步骤。</span>')
      + '</div><p class="xs muted">供货方：' + S.esc(S.partyName(o.vendorId)) + ' · 去向：' + S.esc(S.partyName(o.destId)) + (o.witnessId ? ' · 见证：' + S.esc(S.partyName(o.witnessId)) : '') + '</p>'
      + (o.pendingNotes || []).map(function (n) { return '<p class="small">' + pend() + ' ' + S.esc(n) + '</p>'; }).join('')
      + '<div class="links"><a href="../app/v12.html#/order/' + o.id + '">信徒 App v12 里打开</a>'
      + (o.kind === 'merchant' ? '<a href="../merchant/#/order/' + o.id + '">合作商家端打开</a>' : '')
      + '</div></div></div>'
      + (st ? '<div class="card" style="margin-top:12px"><div class="card-h"><h2>关联结算</h2></div><div class="card-b small"><b>' + S.esc(st.title) + '</b><div>' + (st.eligible ? tag('已满足满额门槛', 'sage') : tag('现在不能结汇', 'terra')) + ' ' + S.esc(st.lockReason || st.warning || '') + '</div><button class="btn sm" data-go="settle">去结算对账</button></div></div>' : '')
      + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>售后</h2></div><div class="card-b small">'
      + (cases.length ? cases.map(function (c) { return '<div style="margin-bottom:8px"><b>' + S.esc(c.id) + '</b> ' + tag(S.AS_TYPE[c.type] || c.type, 'terra') + ' ' + tag(S.AS_STATUS[c.status] || c.status, c.status === 'done' ? 'sage' : 'gold') + '<div>' + S.esc(c.title) + '</div>' + (c.resolution ? '<div class="muted">' + S.esc(c.resolution) + '</div>' : '') + '</div>'; }).join('') : '还没有售后。')
      + '</div></div>'
      + '<div class="card" style="margin-top:12px"><div class="card-h"><h2>进度</h2></div><div class="card-b log">'
      + (o.logs || []).map(function (l) { return '<div><i>' + S.esc(l.at) + ' · ' + S.esc(l.actor) + '</i><div>' + S.esc(l.text) + '</div></div>'; }).join('')
      + '</div></div></div></div>';
  }

  function settlePage(d, a) {
    const rows = visibleSettlements(d, a);
    return '<div class="banner terra">满额后才向产地合作社结汇货款。是否预付款、产地确认时限、结汇是否需要长执联署：待定。商家集采用金库 AGP 结算，周期和单价待定。实际法币结算与合规方案待定。</div>'
      + rows.map(function (st) {
        const acts = S.settlementActions(st, a);
        const amount = st.kind === 'origin' ? S.agp(st.amountAgp) : (st.amountAgp ? S.agp(st.amountAgp) : S.num(st.grc) + ' GRC');
        return '<div class="card" style="margin-bottom:12px"><div class="card-h"><h2>' + S.esc(st.title) + '</h2>' + tag(st.status === 'locked' ? '不可结汇' : st.status === 'demo_settled' ? '已做演示结汇' : st.status === 'reconciling' ? '对账中' : '可演示结汇', st.status === 'locked' ? 'terra' : st.status === 'demo_settled' ? 'sage' : 'gold') + '</div><div class="card-b">'
          + '<p>' + tag(st.kind === 'origin' ? '产地牧区' : '合作商家', st.kind === 'merchant' ? 'terra' : '') + ' ' + S.esc(S.partyName(st.vendorId)) + ' · <b class="num">' + amount + '</b></p>'
          + (st.lockReason ? '<p>' + S.esc(st.lockReason) + '</p>' : '')
          + (st.warning ? '<p>' + pend() + ' ' + S.esc(st.warning) + '</p>' : '')
          + '<p class="small muted">' + S.esc(st.note) + '</p>'
          + '<p class="small">关联 ' + (st.orders || []).map(function (id) { return '<a href="#/order/' + id + '">' + id + '</a>'; }).join(' · ') + '</p>'
          + (st.cosignNote ? '<p class="small">' + S.esc(st.cosignNote.text) + ' ' + S.esc(st.cosignNote.by) + '</p>' : '')
          + (st.merchantRead ? '<p class="small">商家已阅：' + S.esc(st.merchantRead.by) + '</p>' : '')
          + '<div class="btn-row">' + acts.map(function (act) { return '<button class="btn sm primary" data-act="' + act.id + '" data-st="' + st.id + '">' + S.esc(act.label) + '</button>'; }).join('') + '</div>'
          + '</div></div>';
      }).join('');
  }

  function questions() {
    return '<div class="banner">下面每一条都还没有拍板。原型里出现的按钮如果带「待定」，只是为了把流程走通，不能当成已定规则。</div>'
      + S.OPEN.map(function (q, i) { return '<div class="card" style="margin-bottom:8px"><div class="card-b"><b>' + (i + 1) + '. ' + S.esc(q.title) + '</b> ' + pend() + '<div class="small" style="margin-top:4px">' + S.esc(q.detail) + '</div></div></div>'; }).join('')
      + '<div class="card"><div class="card-b small"><b>已经确定、不要再改回去的</b><ul><li>厂商包括产地牧区和合作商家。</li><li>没有零售商城，购物奉献只走节点认领。</li><li>国际箱运费由认领牧区承担。产地按产地价供货，认领牧区按含运费的销货价销售。</li><li>满额后才向产地合作社结汇货款。</li><li>恩典金按奉献金额 100% 返还，圣爱果是奉献金额的十分之一。</li><li>同工机构的购物和线下分发已经并入牧区后台。/partner/ 只留作对照。</li></ul></div></div>';
  }

  function shell(d, a, title, body) {
    const counts = {
      review: S.visibleOrders(d, a).filter(function (o) { return o.status === 'review' || o.status === 'rejected'; }).length,
      customs: S.visibleOrders(d, a).filter(function (o) { return o.status === 'customs_hold' || o.status === 'partial'; }).length,
      aftersale: d.aftersales.filter(function (c) { return c.status === 'open' && S.visibleOrders(d, a).some(function (o) { return o.id === c.orderId; }); }).length
    };
    return '<div class="layout"><aside class="sidebar"><div class="sb-brand"><div><b>圣爱工坊</b><small>VERITAS CARITAS</small></div></div><div class="sb-ver">牧区后台 v7 · 厂商供货</div><nav class="sb-nav">'
      + NAV.map(function (n) {
        const c = counts[n[0]] || 0;
        return '<button class="sb-item' + (UI.view === n[0] ? ' on' : '') + '" data-go="' + n[0] + '">' + n[1] + (c ? '<span class="n">' + c + '</span>' : '') + '</button>';
      }).join('')
      + '</nav><div class="sb-foot">' + S.COMPLIANCE.map(function (c) { return '<div>' + S.esc(c) + '</div>'; }).join('')
      + '<div class="links" style="margin-top:8px"><a href="../app/v12.html">App v12</a><a href="../merchant/">商家端</a><a href="./index.html">后台 v6</a><a href="../partner/">旧同工端</a></div></div></aside>'
      + '<div class="main"><header class="topbar"><button class="btn sm menu-btn" data-nav>菜单</button><div class="tb-title"><div class="crumb">牧区后台 v7</div><h1>' + S.esc(title) + '</h1></div><div class="tb-right"><label class="select-pill"><span class="small">身份</span><select data-actor>'
      + ACTORS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === a.id ? ' selected' : '') + '>' + S.esc(x.title) + '</option>'; }).join('')
      + '</select></label><button class="btn sm" data-reset>重置演示数据</button></div></header><div class="content">'
      + '<p class="small muted" style="margin-top:0">' + S.esc(a.name) + ' · ' + S.esc(a.blurb) + '</p>' + body + '</div></div></div>';
  }

  function render() {
    const d = db();
    const a = actor();
    let title = '总览';
    let body = '';
    if (UI.view === 'home') { title = '供货总览'; body = home(d, a); }
    else if (UI.view === 'orders') { title = '供货单'; body = filters() + '<div class="card">' + table(d, listFor(d, a), a) + '</div>'; }
    else if (UI.view === 'review') { title = '审核与转单'; body = '<div class="banner">平台先审核。供货方婉拒后可以转单，转给谁、要不要对方事先同意：待定。</div>' + filters() + '<div class="card">' + table(d, listFor(d, a), a) + '</div>'; }
    else if (UI.view === 'customs') { title = '清关与异常'; body = '<div class="banner terra">产地整箱发运后在这里登记清关。异常单证由谁补，待定。商家跨境货要不要清关，也待定。</div>' + filters() + '<div class="card">' + table(d, listFor(d, a), a) + '</div>'; }
    else if (UI.view === 'receive') { title = '签收与破损'; body = '<div class="banner">认领牧区的牧区执事签收。破损可以单独登记，完好的货仍可进入主日领取。</div>' + filters() + '<div class="card">' + table(d, listFor(d, a), a) + '</div>'; }
    else if (UI.view === 'aftersale') { title = '售后'; body = '<div class="banner">退换、补发、部分到货。谁来终裁、补发运费谁出：待定。</div>' + filters() + '<div class="card">' + table(d, listFor(d, a), a) + '</div>'; }
    else if (UI.view === 'settle') { title = '结算对账'; body = settlePage(d, a); }
    else if (UI.view === 'questions') { title = '待定事项'; body = questions(); }
    else if (UI.view === 'order') { title = UI.id || '供货单'; body = orderPage(d, a); }
    document.getElementById('app').innerHTML = shell(d, a, title, body);
  }

  function needForm(act) {
    if (act === 'return' || act === 'decline' || act === 'hold' || act === 'resolve_as') return 'note';
    if (act === 'ship') return 'tracking';
    if (act === 'transfer') return 'vendor';
    if (act === 'to_partial') return 'partial';
    if (act === 'damage') return 'damage';
    if (act === 'redeem' || act === 'verify') return 'code';
    if (act === 'apply_as') return 'aftersale';
    return null;
  }

  function openForm(action, orderId, stId) {
    const d = db();
    const o = orderId ? S.orderById(d, orderId) : null;
    const kind = needForm(action);
    let fields = '';
    if (kind === 'note' || kind === 'resolve') fields = '<label class="field"><span>说明</span><textarea class="input" name="note" placeholder="写给下一手的人"></textarea></label>';
    if (kind === 'tracking') fields = '<label class="field"><span>物流（演示，尚未对接）</span><select class="input" name="courier"><option>DHL</option><option>UPS</option><option>FedEx</option><option>国内演示物流</option></select></label><label class="field"><span>运单号</span><input class="input" name="tracking" placeholder="留空则生成演示单号"></label>';
    if (kind === 'vendor') {
      const opts = S.vendorChoices(o).map(function (p) { return '<option value="' + p.id + '">' + S.esc(p.name) + '</option>'; }).join('');
      fields = '<p class="small">' + pend('转单规则') + '</p><label class="field"><span>转到</span><select class="input" name="vendorId">' + opts + '</select></label>';
    }
    if (kind === 'partial') fields = '<label class="field"><span>已到箱数</span><input class="input" name="arrived" type="number" min="1" value="1"></label><label class="field"><span>说明</span><textarea class="input" name="note">未到部分仍在清关异常中。</textarea></label>';
    if (kind === 'damage') {
      const opts = (o.lines || []).map(function (l) { return '<option value="' + l.id + '">' + S.esc(l.who) + ' · ' + S.esc(l.code) + '</option>'; }).join('');
      fields = '<label class="field"><span>破损数量</span><input class="input" name="qty" type="number" min="1" value="1"></label><label class="field"><span>记在哪一位会友（可空）</span><select class="input" name="lineId"><option value="">不指定</option>' + opts + '</select></label><label class="field"><span>情况</span><textarea class="input" name="note">签收破损。补发运费与责任归属待定。</textarea></label>';
    }
    if (kind === 'code') fields = '<label class="field"><span>领取码 / 兑换码</span><input class="input" name="code" placeholder="例如 NODE-SYD-0307"></label>';
    if (kind === 'aftersale') fields = '<label class="field"><span>类型</span><select class="input" name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="field"><span>数量</span><input class="input" name="qty" type="number" min="1" value="1"></label><label class="field"><span>说明</span><textarea class="input" name="note"></textarea></label>';
    const box = document.createElement('div');
    box.className = 'scrim';
    box.innerHTML = '<form class="modal"><h3>' + S.esc(action) + '</h3><div class="b">' + fields + '</div><div class="f"><button type="button" class="btn" data-close>取消</button><button class="btn primary" type="submit">确认</button></div></form>';
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-close]')) box.remove(); });
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      data.orderId = orderId;
      data.settlementId = stId;
      run(action, data);
      box.remove();
    });
    document.body.appendChild(box);
  }

  function run(action, payload) {
    const d = db();
    const res = S.apply(d, actor(), action, payload);
    if (!res.ok) { toast(res.error); return; }
    S.save(d);
    toast('已更新 ' + (payload.orderId || payload.settlementId || ''));
    render();
  }

  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-go],[data-open],[data-act],[data-reset],[data-kind],[data-mine],[data-nav]');
    if (!t) return;
    if (t.hasAttribute('data-nav')) { document.body.classList.toggle('nav'); return; }
    document.body.classList.remove('nav');
    if (t.hasAttribute('data-go')) { go(t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-open')) { go('order', t.getAttribute('data-open')); return; }
    if (t.hasAttribute('data-kind')) { UI.kind = t.getAttribute('data-kind'); render(); return; }
    if (t.hasAttribute('data-mine')) { UI.mine = !UI.mine; render(); return; }
    if (t.hasAttribute('data-reset')) {
      S.reset();
      toast('已恢复初始演示数据');
      render();
      return;
    }
    if (t.hasAttribute('data-act')) {
      const action = t.getAttribute('data-act');
      const orderId = t.getAttribute('data-order');
      const stId = t.getAttribute('data-st');
      if (needForm(action)) openForm(action, orderId, stId);
      else run(action, { orderId: orderId, settlementId: stId });
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-actor]')) {
      UI.actorId = e.target.value;
      try { sessionStorage.setItem('sag_supply_v12_actor', UI.actorId); } catch (err) {}
      render();
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target.matches('[data-q]')) { UI.q = e.target.value; render(); const n = document.querySelector('[data-q]'); if (n) { n.focus(); n.setSelectionRange(UI.q.length, UI.q.length); } }
  });
  window.addEventListener('hashchange', function () { readHash(); render(); });
  window.addEventListener('focus', render);
  window.addEventListener('storage', function (e) { if (e.key === S.KEY) render(); });
  try { UI.actorId = sessionStorage.getItem('sag_supply_v12_actor') || 'platform'; } catch (e) {}
  readHash();
  render();
})();
