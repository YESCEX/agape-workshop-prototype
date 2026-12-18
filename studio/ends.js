/* 各端屏幕。供货读写 sag_supply_v12，和旧版是同一份演示数据。 */
(function () {
  const C = window.STUDIO_CONTENT;
  const S = window.SAG_SUPPLY;
  const end = document.body.dataset.end;
  const state = { filter: 'all', city: C.city, shop: 'm-bne', origin: 'o-bmt', deacon: 's-syd', prayerDone: false };
  try {
    const saved = JSON.parse(localStorage.getItem('sag_studio_app') || '{}');
    Object.assign(state, saved);
  } catch (e) {}
  function save() { localStorage.setItem('sag_studio_app', JSON.stringify(state)); }
  function img(name) { return '../app/img/' + name + '.webp'; }
  function person(id) { return C.people.find(function (p) { return p.id === id; }) || C.people[0]; }
  function orderImg(o) {
    if (o.img === 'pack') return '../shared/img/supply-pack.jpg';
    if (o.img === 'damage') return '../shared/img/supply-damage.jpg';
    if (o.img === 'merchant') return '../shared/img/supply-merchant.jpg';
    const map = { coffee: 'node-coffee-batch', weave: 'node-weave', honey: 'node-honey' };
    return img(map[o.img] || 'node-boxes');
  }
  function compliance() {
    return '<div class="fine">' + S.COMPLIANCE.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>';
  }
  function actor() {
    if (end === 'believer') return { role: 'believer', partyId: 'me', name: '示例 · 陈恩慈' };
    if (end === 'platform') return { role: 'platform', partyId: null, name: '平台运营与客服（示例）' };
    if (end === 'origin') return { role: 'origin', partyId: state.origin, name: state.origin === 'o-dalat' ? '示例 · H\'Liên 姊妹' : '示例牧者 阮文恩' };
    if (end === 'merchant') return { role: 'merchant', partyId: state.shop, name: state.shop === 'm-hcm' ? '示例商家 · Lan 姊妹' : '示例商家 · 吴老板' };
    if (end === 'deacon') return { role: 'deacon', partyId: state.deacon, name: '示例 · 执事' };
    if (end === 'pastor' || end === 'leader') return { role: 'pastor', partyId: 's-syd', name: end === 'leader' ? '示例 · 林弟兄' : '示例牧者 林恩慈' };
    return { role: 'pastor', partyId: 's-syd', name: '示例' };
  }
  function orders() {
    if (end === 'elder' || end === 'missionary') return S.load().orders.filter(function (o) { return o.destId === 's-syd' || o.witnessId === 's-syd'; });
    return S.visibleOrders(S.load(), actor());
  }
  function filtered() {
    let rows = orders();
    if (state.filter === 'origin') rows = rows.filter(function (o) { return o.kind === 'origin'; });
    if (state.filter === 'merchant') rows = rows.filter(function (o) { return o.kind === 'merchant'; });
    if (state.filter === 'mine') rows = rows.filter(function (o) { return S.actionsFor(S.load(), o, actor()).length; });
    return rows;
  }

  function orderCards(rows) {
    if (!rows.length) return '<p class="fine">这里还没有供货单。</p>';
    return '<div class="grid2">' + rows.map(function (o) {
      return '<button class="card" data-open="order" data-id="' + o.id + '"><img alt="" src="' + orderImg(o) + '"><div class="cb"><b>' + S.esc(o.title) + '</b><small>' + o.id + ' · ' + S.esc(S.partyName(o.vendorId)) + '</small><small class="price">' + S.esc(S.statusLabel(o)) + '</small>' + (o.pathPending || !o.full && o.kind === 'origin' ? '' : '') + (o.pathPending ? '<span class="pend">待定</span>' : '') + '</div></button>';
    }).join('') + '</div>';
  }

  function chips(items) {
    return '<div class="chips">' + items.map(function (it) {
      return '<button class="pill' + (state.filter === it[0] ? ' on' : '') + '" data-filter="' + it[0] + '">' + it[1] + '</button>';
    }).join('') + '</div>';
  }

  function believer(item) {
    if (item.name === 'fellow') {
      return '<section class="hero"><img alt="" src="' + img('pers-shepherd') + '"><div class="shade"></div><div class="kicker">今日祷告</div><h2>' + (state.prayerDone ? '今天已完成祷告' : '今天，与神安静片刻') + '</h2><p>' + (state.prayerDone ? '愿你今天的祷告，成为明天继续亲近神的力量。' : '每日完成一次个人祷告。恩典为待释放圣爱果。') + '</p><div class="acts"><button class="goldbtn" data-pray>' + (state.prayerDone ? '查看祷告' : '开始今日祷告') + '</button><button class="ghostbtn" data-open="wall">去代祷墙</button></div></section>'
        + '<section class="panel"><h3>团契里的肢体</h3><div class="rail">' + C.people.map(function (p) { return '<button class="face" data-open="person" data-id="' + p.id + '"><img alt="" src="' + img(p.img) + '"><span>' + p.name + '</span></button>'; }).join('') + '</div></section>'
        + '<div class="block"><h3>消息</h3>' + C.threads.map(function (t) { const p = person(t.id); return '<button class="row" data-open="chat" data-id="' + t.id + '"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + t.text + '</small></span><span class="go">' + t.time + '</span></button>'; }).join('') + '</div>';
    }
    if (item.name === 'wall') {
      return chips([['all', '全部'], ['open', '代祷中'], ['answered', '已蒙应允']]) + '<div class="block">' + C.prayers.filter(function (p) { return state.filter === 'all' || (state.filter === 'answered' ? p.answered : !p.answered); }).map(function (p) {
        const who = person(p.who);
        return '<button class="row" data-open="prayer" data-id="' + p.id + '"><img alt="" src="' + img(who.img) + '"><span><b>' + p.title + '</b><small>' + who.name + ' · ' + p.n + ' 人在代祷</small></span>' + (p.answered ? '<span class="tag sage">已蒙应允</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    if (item.name === 'parish') {
      return '<div class="chips"><button class="pill' + (state.filter !== 'mine' ? ' on' : '') + '" data-filter="all">发现牧区</button><button class="pill' + (state.filter === 'mine' ? ' on' : '') + '" data-filter="mine">我的牧区</button></div>'
        + '<div class="grid2">' + C.parishes.filter(function (p) { return state.filter !== 'mine' || p.joined; }).map(function (p) {
          return '<button class="card" data-open="parish" data-id="' + p.id + '"><img alt="" src="' + img(p.img) + '"><div class="cb"><b>' + p.name + '</b><small>' + p.city + ' · ' + p.members + ' 人</small><small>' + p.pastor + '</small></div></button>';
        }).join('') + '</div>';
    }
    if (item.name === 'food') {
      return '<div class="cats"><button data-open="bible" data-id="b1"><i class="gem g1"></i>圣经</button><button data-open="live"><i class="gem g2"></i>直播</button><button data-open="bible" data-id="b3"><i class="gem g3"></i>讲道</button><button data-open="prayer-day"><i class="gem g1"></i>祷告</button></div>'
        + '<section class="hero" style="min-height:280px;margin:8px 16px;border-radius:24px;overflow:hidden"><img alt="" src="' + img('food-hero') + '"><div class="shade"></div><div class="kicker">今日经文</div><h2 style="font-size:26px">捐得乐意的人是神所喜爱的。</h2><p>哥林多后书 9:6–11</p><div class="acts"><button class="goldbtn" data-open="bible" data-id="b3">翻页阅读</button></div></section>'
        + '<div class="block"><h3>圣经</h3></div><div class="rail">' + C.bible.map(function (b) { return '<button class="card" style="flex:none;width:148px" data-open="bible" data-id="' + b.id + '"><img alt="" src="' + img(b.img) + '" style="height:96px"><div class="cb"><b>' + b.title + '</b></div></button>'; }).join('') + '</div>';
    }
    if (item.name === 'giving') {
      return '<section class="hero" style="min-height:240px;margin:12px 16px;border-radius:24px;overflow:hidden"><img alt="" src="' + img('cashier-offer') + '"><div class="shade"></div><div class="kicker">奉献</div><h2 style="font-size:28px">圣约钱包</h2><p>361 AGP · 演示，未上链</p><div class="acts"><button class="goldbtn" data-open="wallet">打开钱包</button><button class="ghostbtn" data-open="supply">认领履约</button></div></section>'
        + '<div class="block"><button class="row" data-open="supply"><span><b>认领履约</b><small>产地备货到主日领取</small></span></button><button class="row" data-open="grace"><span><b>恩典角 · 商家到货</b><small>合作商家供货的在途和领取</small></span></button><button class="row" data-open="ledger"><span><b>我的恩典账本</b><small>奉献、个人祷告</small></span></button></div>' + compliance();
    }
    if (item.name === 'me') {
      return '<section class="me-card"><img alt="" src="' + img('av-me') + '"><div class="shade"></div><div class="mb"><h2>陈恩慈</h2><p>悉尼恩典堂 · 平信徒</p><button class="goldbtn" data-open="wallet" style="width:100%;margin-top:12px">打开圣约钱包</button></div></section>'
        + '<div class="cats"><button data-open="wallet"><i class="gem g1"></i>钱包</button><button data-open="ledger"><i class="gem g2"></i>账本</button><button data-open="wall"><i class="gem g3"></i>代祷</button><button data-open="supply"><i class="gem g1"></i>履约</button><button data-open="grace"><i class="gem g2"></i>恩典角</button></div>'
        + '<div class="block"><button class="row" data-open="aftersale"><span><b>售后 / 退换</b><small>退换、补发、部分到货。终裁待定</small></span></button><button class="row" data-reset><span><b>重置演示数据</b><small>只清这个 App 的祷告打卡</small></span></button></div>' + compliance();
    }
    return detail(item);
  }

  function detail(item) {
    if (item.name === 'chat' || item.name === 'person') {
      const p = person(item.id);
      return '<div class="block"><div class="row"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + p.role + '</small></span></div><p>' + (item.name === 'chat' ? (C.threads.find(function (t) { return t.id === item.id; }) || {}).text : '示例肢体。') + '</p><button class="goldbtn" data-toast="已送出（演示）">发送</button></div>';
    }
    if (item.name === 'prayer') {
      const p = C.prayers.find(function (x) { return x.id === item.id; });
      const who = person(p.who);
      return '<div class="block"><div class="row"><img alt="" src="' + img(who.img) + '"><span><b>' + who.name + '</b><small>' + p.n + ' 人在代祷</small></span></div><h3>' + p.title + '</h3><p>' + p.text + '</p><button class="goldbtn" data-toast="已为 TA 祷告">为 TA 祷告</button></div>';
    }
    if (item.name === 'parish') {
      const p = C.parishes.find(function (x) { return x.id === item.id; });
      return '<section class="hero" style="min-height:280px"><img alt="" src="' + img(p.img) + '"><div class="shade"></div><div class="kicker">' + p.city + '</div><h2 style="font-size:28px">' + p.name + '</h2><p>' + p.pastor + ' · ' + p.members + ' 人</p></section><div class="block"><p>主日崇拜与小组仍按本堂安排。加入申请在演示里只作展示。</p><button class="goldbtn" data-toast="' + (p.joined ? '已在本堂' : '已提交申请（演示）') + '">' + (p.joined ? '进入本堂' : '申请加入') + '</button></div>';
    }
    if (item.name === 'bible') {
      const b = C.bible.find(function (x) { return x.id === item.id; }) || C.bible[0];
      return '<div class="block"><img alt="" src="' + img(b.img) + '" style="width:100%;height:180px;border-radius:20px"><h3>' + b.title + '</h3><p style="font-family:Noto Serif SC,serif;font-size:20px;line-height:1.7">' + b.line + '</p><p class="fine">经文来自公有领域译本，页面为演示。</p></div>';
    }
    if (item.name === 'live') return '<div class="block"><img alt="" src="' + img('live-hero') + '" style="width:100%;height:180px;border-radius:20px"><h3>每周直播祷告日</h3><p>下一场为演示日程，尚未接入真实直播。</p><button class="goldbtn" data-toast="已预约提醒（演示）">预约提醒</button></div>';
    if (item.name === 'wallet') return '<div class="block"><div class="kpi"><span>圣约钱包</span><b>361 AGP</b></div><p>745 恩典金 GRC · 185 圣爱果</p>' + compliance() + '</div>';
    if (item.name === 'ledger') return '<div class="block"><h3>我的恩典账本</h3><button class="row"><span><b>个人祷告</b><small>今天</small></span><b class="price">+1</b></button><button class="row"><span><b>认领奉献</b><small>演示</small></span><b class="price">+52</b></button></div>' + compliance();
    if (item.name === 'supply' || item.name === 'grace') {
      const kind = item.name === 'grace' ? 'merchant' : 'origin';
      const rows = orders().filter(function (o) { return o.kind === kind; });
      return '<p class="note">' + (kind === 'origin' ? S.VERSE + ' ' + S.VERSE_REF : '商家货送到牧区还是门店，待定。') + '</p>' + orderCards(rows) + compliance();
    }
    if (item.name === 'aftersale') {
      const ids = orders().map(function (o) { return o.id; });
      const cases = S.load().aftersales.filter(function (c) { return ids.indexOf(c.orderId) >= 0; });
      return '<div class="block">' + (cases.map(function (c) { return '<button class="row" data-open="order" data-id="' + c.orderId + '"><span><b>' + c.id + '</b><small>' + S.esc(c.title) + '</small></span><span class="tag">' + (S.AS_STATUS[c.status] || '') + '</span></button>'; }).join('') || '<p>还没有售后。</p>') + '<p class="fine">终裁规则待定。</p></div>';
    }
    if (item.name === 'order') return orderDetail(item.id);
    if (item.name === 'members') return '<div class="block">' + C.members.map(function (m) { return '<div class="row"><span><b>' + m.name + '</b><small>' + m.group + ' · ' + m.status + '</small></span></div>'; }).join('') + '</div>';
    if (item.name === 'settle') return settleView();
    if (item.name === 'openq') return '<div class="block">' + S.OPEN.map(function (q) { return '<div class="row"><span><b>' + q.id + ' ' + q.title + '</b><small>' + q.detail + '</small></span><span class="pend">待定</span></div>'; }).join('') + '</div>';
    if (item.name === 'seekers') return '<div class="block">' + C.seekers.map(function (s) { return '<div class="row"><span><b>' + s.name + '</b><small>' + s.area + ' · ' + s.status + '</small></span></div>'; }).join('') + '</div>';
    if (item.name === 'goods') return goodsView();
    return '<div class="block"><p>这一页保留原来的演示内容。</p></div>';
  }

  function orderDetail(id) {
    const o = S.orderById(S.load(), id);
    if (!o) return '<p class="fine">找不到这张单。</p>';
    const prog = o.kind === 'origin' ? S.originProgress(o) : S.merchantProgress(o);
    const acts = S.actionsFor(S.load(), o, actor());
    const line = (o.lines || []).find(function (l) { return l.whoId === 'me'; });
    return '<img alt="" src="' + orderImg(o) + '" style="width:100%;height:180px"><div class="block"><h3>' + S.esc(o.title) + '</h3><p>' + o.id + ' · ' + S.esc(S.statusLabel(o)) + '</p>'
      + (o.pathPending ? '<p><span class="pend">待定</span> 商家货的路径还没拍板。</p>' : '')
      + (line ? '<p>领取码 ' + S.esc(line.code) + ' · ' + S.esc(S.lineLabel(line.lineStatus)) + '</p><p class="fine">恩典金（GRC）仅可兑换实物，不可提现、不可转让。</p>' : '')
      + '</div><div class="steps">' + prog.steps.map(function (st, i) { return '<span class="' + (prog.cur > i ? 'ok' : prog.cur === i ? 'on' : '') + '">' + st.label + '</span>'; }).join('') + '</div>'
      + (prog.hint ? '<p class="note">' + S.esc(prog.hint) + '</p>' : '')
      + '<div class="block">' + (acts.length ? acts.map(function (a) { return '<button class="goldbtn" style="width:100%;margin:6px 0" data-act="' + a.id + '" data-order="' + o.id + '" data-needs="' + (a.needs || '') + '">' + a.label + (a.pending ? '（待定）' : '') + '</button>'; }).join('') : '<p class="fine">这一步不在当前身份。</p>') + '</div>'
      + '<div class="block">' + (o.logs || []).slice(0, 4).map(function (l) { return '<p class="fine">' + S.esc(l.at) + ' · ' + S.esc(l.text) + '</p>'; }).join('') + '</div>' + compliance();
  }

  function settleView() {
    const db = S.load();
    const rows = db.settlements.filter(function (st) {
      if (end === 'platform' || end === 'elder' || end === 'pastor') return true;
      if (end === 'origin') return st.vendorId === state.origin;
      if (end === 'merchant') return st.vendorId === state.shop;
      return st.vendorId === 'o-bmt' || st.vendorId === 'o-dalat';
    });
    return '<div class="block">' + rows.map(function (st) {
      const acts = end === 'elder' ? [] : S.settlementActions(st, actor());
      return '<div class="card" style="margin-bottom:10px"><div class="cb"><b>' + S.esc(st.title) + '</b><small>' + S.esc(st.note || '') + '</small>' + (st.warning ? '<small><span class="pend">待定</span> ' + S.esc(st.warning) + '</small>' : '') + (st.eligible ? '' : '<small>' + S.esc(st.lockReason || '未满额，不能结汇') + '</small>') + acts.map(function (a) { return '<button class="linebtn" data-settle="' + a.id + '" data-id="' + st.id + '">' + a.label + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>' + compliance();
  }

  function goodsView() {
    const goods = state.shop === 'm-hcm'
      ? [['灵修笔记本', 'prod-p1'], ['公平贸易茶', 'prod-p9'], ['手绘程序单夹', 'prod-p5']]
      : [['橄榄木小十字架', 'prod-p3'], ['蜂蜡香薰蜡烛', 'prod-p12'], ['亚麻祷告手帕', 'prod-p6']];
    return '<div class="grid2">' + goods.map(function (g) { return '<div class="card"><img alt="" src="' + img(g[1]) + '"><div class="cb"><b>' + g[0] + '</b><small>宣教好物</small><small><span class="pend">合同价待定</span></small></div></div>'; }).join('') + '</div>';
  }

  function desk(item) {
    if (item.detail || ['order', 'members', 'settle', 'openq', 'seekers', 'goods', 'wall', 'supply'].indexOf(item.name) >= 0) {
      if (item.name === 'supply' || item.name === 'orders') {
        return chips([['all', '全部'], ['origin', '产地牧区'], ['merchant', '合作商家'], ['mine', '待我处理']]) + orderCards(filtered());
      }
      return detail(item);
    }
    if (item.name === 'home') {
      const rows = orders();
      const todo = rows.filter(function (o) { return S.actionsFor(S.load(), o, actor()).length; }).length;
      const hero = end === 'origin' ? 'parish-p4' : end === 'missionary' ? 'eco-mission' : end === 'merchant' ? 'node-merchant' : 'parish-church';
      const title = { pastor: '悉尼恩典堂', leader: '晨更小组', deacon: '主日分发', platform: '平台运营', origin: state.origin === 'o-dalat' ? '郎边' : '邦美蜀', merchant: state.shop === 'm-hcm' ? '西贡手作坊' : '绿篮亚洲杂货', elder: '财务监督', missionary: '宣教引流' }[end];
      return '<section class="hero" style="min-height:320px"><img alt="" src="' + img(hero) + '"><div class="shade"></div><div class="kicker">圣爱工坊</div><h2 style="font-size:30px">' + title + '</h2><p>' + rows.length + ' 张可见供货单 · ' + todo + ' 项可处理</p><div class="acts"><button class="goldbtn" data-open="orders">查看供货单</button>' + (end === 'merchant' || end === 'origin' || end === 'deacon' ? '<button class="ghostbtn" data-sheet="switch">切换</button>' : '') + '</div></section>'
        + '<div class="cats"><button data-open="orders"><i class="gem g1"></i>供货</button><button data-open="members"><i class="gem g2"></i>会友</button><button data-open="settle"><i class="gem g3"></i>对账</button><button data-open="openq"><i class="gem g1"></i>待定</button></div>'
        + '<div class="kpis"><div class="kpi"><span>供货单</span><b>' + rows.length + '</b></div><div class="kpi"><span>待处理</span><b>' + todo + '</b></div></div>'
        + orderCards(rows.slice(0, 4)) + compliance();
    }
    if (item.name === 'orders' || item.name === 'receive' || item.name === 'review') {
      let rows = filtered();
      if (item.name === 'receive') rows = rows.filter(function (o) { return ['receive', 'partial', 'sunday'].indexOf(o.status) >= 0 || o.damage; });
      if (item.name === 'review') rows = rows.filter(function (o) { return ['review', 'returned', 'rejected', 'accept'].indexOf(o.status) >= 0; });
      return chips([['all', '全部'], ['origin', '产地牧区'], ['merchant', '合作商家'], ['mine', '待我处理']]) + orderCards(rows);
    }
    if (item.name === 'verify') return orderCards(orders().filter(function (o) { return o.path === 'node' || o.status === 'ready_verify' || o.status === 'sunday'; }));
    if (item.name === 'corner') return orderCards(orders().filter(function (o) { return o.kind === 'merchant'; }));
    if (item.name === 'members') return detail({ name: 'members' });
    if (item.name === 'prayers') return believer({ name: 'wall' });
    if (item.name === 'settle') return settleView();
    if (item.name === 'seekers') return detail({ name: 'seekers' });
    if (item.name === 'goods') return goodsView();
    if (item.name === 'more') {
      return '<div class="block"><button class="row" data-open="members"><span><b>会友</b><small>本堂示例名单</small></span></button><button class="row" data-open="settle"><span><b>结汇与对账</b><small>未满额不能结汇</small></span></button><button class="row" data-open="openq"><span><b>待定事项</b><small>还没有写成制度</small></span></button><button class="row" data-open="goods"><span><b>宣教好物</b><small>不是零售商城</small></span></button></div>' + compliance();
    }
    return detail(item);
  }

  function render(item) {
    if (end === 'believer') return believer(item);
    return desk(item);
  }

  const tabs = {
    believer: [
      { id: 'fellow', label: '团契', icon: 'people', root: 'fellow', title: '团契', hero: true },
      { id: 'parish', label: '牧区', icon: 'home', root: 'parish', title: '牧区' },
      { id: 'food', label: '灵粮', icon: 'book', root: 'food', title: '灵粮' },
      { id: 'giving', label: '奉献', icon: 'heart', root: 'giving', title: '奉献' },
      { id: 'me', label: '我的', icon: 'me', root: 'me', title: '我的' }
    ],
    pastor: deskTabs('总览', '会友', '代祷', '认领'),
    leader: deskTabs('总览', '会友', '活动', '代祷'),
    deacon: [
      { id: 'home', label: '总览', icon: 'home', root: 'home', title: '总览', hero: true },
      { id: 'verify', label: '核销', icon: 'box', root: 'verify', title: '核销' },
      { id: 'corner', label: '恩典', icon: 'coin', root: 'corner', title: '恩典角' },
      { id: 'receive', label: '签收', icon: 'pray', root: 'receive', title: '签收' },
      { id: 'more', label: '更多', icon: 'more', root: 'more', title: '更多' }
    ],
    platform: deskTabs('总览', '审核', '供货', '对账', ['home', 'review', 'orders', 'settle']),
    origin: deskTabs('总览', '供货', '对账', '待定', ['home', 'orders', 'settle', 'openq']),
    merchant: [
      { id: 'home', label: '总览', icon: 'home', root: 'home', title: '总览', hero: true },
      { id: 'orders', label: '供货', icon: 'box', root: 'orders', title: '供货单' },
      { id: 'verify', label: '核销', icon: 'pray', root: 'verify', title: '核销' },
      { id: 'settle', label: '对账', icon: 'coin', root: 'settle', title: '对账' },
      { id: 'more', label: '更多', icon: 'more', root: 'more', title: '更多' }
    ],
    elder: deskTabs('总览', '账本', '对账', '待定', ['home', 'settle', 'settle', 'openq']),
    missionary: deskTabs('总览', '慕道', '供货', '待定', ['home', 'seekers', 'orders', 'openq'])
  };

  function deskTabs(a, b, c, d, roots) {
    const r = roots || ['home', 'members', 'prayers', 'orders'];
    return [
      { id: 't0', label: a, icon: 'home', root: r[0], title: a, hero: true },
      { id: 't1', label: b, icon: 'people', root: r[1], title: b },
      { id: 't2', label: c, icon: 'box', root: r[2], title: c },
      { id: 't3', label: d, icon: 'coin', root: r[3], title: d },
      { id: 'more', label: '更多', icon: 'more', root: 'more', title: '更多' }
    ];
  }

  function openNamed(name, id) {
    const titles = { order: '供货单', chat: '消息', person: '肢体', prayer: '代祷', parish: '牧区', bible: '圣经', live: '直播', wallet: '圣约钱包', ledger: '恩典账本', supply: '认领履约', grace: '恩典角', aftersale: '售后', wall: '代祷墙', members: '会友', settle: '对账', openq: '待定', seekers: '慕道友', goods: '宣教好物', orders: '供货单' };
    NativeApp.push({ detail: true, name: name, id: id, title: titles[name] || '详情', tab: NativeApp.current().tab });
  }

  function ask(action, orderId, needs) {
    if (!needs) { run(action, { orderId: orderId }); return; }
    const fields = {
      note: '<label class="field">说明<textarea name="note" rows="3">演示说明</textarea></label>',
      tracking: '<label class="field">运单号<input name="tracking" value="DEMO-TRACK"></label>',
      code: '<label class="field">领取码或兑换码<input name="code" placeholder="NODE-SYD-0307"></label>',
      aftersale: '<label class="field">类型<select name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="field">数量<input name="qty" type="number" value="1"></label><label class="field">说明<textarea name="note">花色不符或破损</textarea></label><p class="fine">终裁规则待定。</p>',
      damage: '<label class="field">破损数量<input name="qty" type="number" value="1"></label><label class="field">情况<textarea name="note">签收破损。责任待定。</textarea></label>',
      partial: '<label class="field">已到箱数<input name="arrived" type="number" value="1"></label><label class="field">说明<textarea name="note">未到部分仍在清关异常中。</textarea></label>',
      resolve: '<label class="field">处理结果<textarea name="note">已登记（演示）。终裁待定。</textarea></label>',
      vendor: '<label class="field">转到<select name="vendorId">' + S.vendorChoices(S.orderById(S.load(), orderId)).map(function (p) { return '<option value="' + p.id + '">' + S.esc(p.name) + '</option>'; }).join('') + '</select></label><p class="fine">转单规则待定。</p>'
    };
    NativeApp.sheet('<h2>填写这一步</h2>' + (fields[needs] || '') + '<p class="fine">标了待定的规则不会因为这次操作变成已定。</p><button class="goldbtn" style="width:100%" data-confirm>确认</button>', function (sheet) {
      sheet.querySelector('[data-confirm]').onclick = function () {
        const data = { orderId: orderId };
        sheet.querySelectorAll('input,textarea,select').forEach(function (n) { data[n.name] = n.value; });
        data.courier = '演示物流';
        NativeApp.closeSheet();
        run(action, data);
      };
    });
  }

  function run(action, payload) {
    const db = S.load();
    const res = S.apply(db, actor(), action, payload);
    if (!res.ok) { NativeApp.toast(res.error); return; }
    S.save(db);
    NativeApp.toast('已更新');
    NativeApp.refresh();
  }

  document.body.addEventListener('click', function (e) {
    const filter = e.target.closest('[data-filter]');
    if (filter) { state.filter = filter.dataset.filter; NativeApp.refresh(); return; }
    const open = e.target.closest('[data-open]');
    if (open) { openNamed(open.dataset.open, open.dataset.id); return; }
    if (e.target.closest('[data-pray]')) {
      state.prayerDone = true; save(); NativeApp.toast('今日祷告已记下（演示）'); NativeApp.refresh(); return;
    }
    if (e.target.closest('[data-reset]')) {
      state.prayerDone = false; save(); NativeApp.toast('已重置祷告打卡'); NativeApp.refresh(); return;
    }
    const toastBtn = e.target.closest('[data-toast]');
    if (toastBtn) { NativeApp.toast(toastBtn.dataset.toast); return; }
    const act = e.target.closest('[data-act]');
    if (act) { ask(act.dataset.act, act.dataset.order, act.dataset.needs); return; }
    const settle = e.target.closest('[data-settle]');
    if (settle) {
      const db = S.load();
      const res = S.apply(db, actor(), settle.dataset.settle, { settlementId: settle.dataset.id });
      if (!res.ok) NativeApp.toast(res.error);
      else { S.save(db); NativeApp.toast('已记下（演示）'); NativeApp.refresh(); }
      return;
    }
    if (e.target.closest('[data-sheet="switch"]')) {
      const opts = end === 'merchant' ? [['m-bne', '绿篮亚洲杂货'], ['m-hcm', '西贡手作坊']]
        : end === 'origin' ? [['o-bmt', '邦美蜀'], ['o-dalat', '郎边']]
        : end === 'deacon' ? [['s-syd', '悉尼'], ['s-sgp', '新加坡'], ['s-tor', '多伦多']]
        : [['syd', '悉尼']];
      NativeApp.sheet('<h2>切换</h2>' + opts.map(function (o) { return '<button class="row" data-pick="' + o[0] + '"><span><b>' + o[1] + '</b></span></button>'; }).join(''), function (sheet) {
        sheet.querySelectorAll('[data-pick]').forEach(function (b) {
          b.onclick = function () {
            const v = b.dataset.pick;
            if (end === 'merchant') state.shop = v;
            if (end === 'origin') state.origin = v;
            if (end === 'deacon') state.deacon = v;
            if (v === 'syd') state.city = '悉尼';
            save();
            NativeApp.closeSheet();
            NativeApp.refresh();
            NativeApp.toast('已切换');
          };
        });
      });
    }
  });

  function placeCity() {
    if (end !== 'believer') return;
    const top = document.querySelector('.screen:last-child .top.over .top-right');
    if (!top || top.querySelector('.city')) return;
    const b = document.createElement('button');
    b.className = 'city';
    b.innerHTML = '<span>' + state.city + '</span>';
    b.addEventListener('click', function () {
      NativeApp.sheet('<h2>所在城市</h2><button class="row" data-city="悉尼"><span><b>悉尼</b></span></button><button class="row" data-city="墨尔本"><span><b>墨尔本</b></span></button><button class="row" data-city="新加坡"><span><b>新加坡</b></span></button>');
    });
    top.appendChild(b);
  }
  document.body.addEventListener('click', function (e) {
    const c = e.target.closest('[data-city]');
    if (!c) return;
    state.city = c.dataset.city;
    save();
    NativeApp.closeSheet();
    NativeApp.refresh();
    NativeApp.toast('已切换到' + state.city);
  });
  const stage = document.querySelector('.stage');
  if (stage) new MutationObserver(placeCity).observe(stage, { childList: true, subtree: true });

  NativeApp.start({ tabs: tabs[end] || tabs.believer, render: render });
  placeCity();
})();
