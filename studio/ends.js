/* 各端屏幕。供货读写 sag_supply_v12。宣教士端不出现供货单。 */
(function () {
  const C = window.STUDIO_CONTENT;
  const S = window.SAG_SUPPLY;
  const end = document.body.dataset.end;
  const state = {
    chip: 'all', city: C.city, shop: 'm-bne', origin: 'o-bmt', deacon: 's-syd',
    prayerDone: false, soundOn: false, msn: 'ms1', fellow: 'msg',
    shopRole: 'manager', groupSeg: 'feed', rsvp: {}, scanCode: '', scanHit: null, receipt: null,
    auditId: 'aq1', auditDone: {}, rejectReason: '', care: {}, listPhase: 'ready', aiStep: '',
    transfer: { reason: '', to: '', consent: false },
    bibleTheme: 'stars', bibleRate: 0.9, parishView: 'list', walletTab: 'builtin',
    walletReady: false, roomAmens: 347, roomFeed: null
  };
  try { Object.assign(state, JSON.parse(localStorage.getItem('sag_studio_app') || '{}')); } catch (e) {}
  function save() { localStorage.setItem('sag_studio_app', JSON.stringify(state)); }
  function img(name) { return '../app/img/' + name + '.webp'; }
  function person(id) {
    if (id === 'anon') return { id: 'anon', name: '一位匿名肢体', img: 'chapel-quiet', role: '匿名', church: '' };
    return C.people.find(function (p) { return p.id === id; }) || C.people[0];
  }
  const ORDER_IMG = {
    'SO-2604': 'node-coffee-batch', 'SO-2610': 'origin-roof', 'SO-2601': 'node-weave',
    'SO-2602': 'prod-kho', 'SO-2605': 'artisan-kho', 'SO-2603': 'node-honey',
    'SO-2606': 'prod-p12', 'SO-2607': 'prod-p3', 'SO-2608': 'prod-p1', 'SO-2609': 'prod-p9'
  };
  function orderImg(o) {
    if (ORDER_IMG[o.id]) return img(ORDER_IMG[o.id]);
    if (o.img === 'pack') return '../shared/img/supply-pack.jpg';
    if (o.img === 'damage') return '../shared/img/supply-damage.jpg';
    return img('node-boxes');
  }
  function gem(tone, name) {
    return '<i class="gem ' + tone + '">' + NativeApp.icon(name) + '</i>';
  }
  function compliance() {
    return '<div class="fine">' + S.COMPLIANCE.map(function (x) { return '<div>' + x + '</div>'; }).join('')
      + '<div>教会增量生态，不替代主日十一奉献</div><div>AI 陪伴，非真人牧师</div></div>';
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
  function canSupply() { return end !== 'missionary' && end !== 'elder'; }
  function orders() {
    if (!canSupply() && end !== 'elder') return [];
    if (end === 'elder') return [];
    return S.visibleOrders(S.load(), actor());
  }
  function filtered() {
    let rows = orders();
    if (state.chip === 'origin') rows = rows.filter(function (o) { return o.kind === 'origin'; });
    if (state.chip === 'merchant') rows = rows.filter(function (o) { return o.kind === 'merchant'; });
    if (state.chip === 'mine') rows = rows.filter(function (o) { return S.actionsFor(S.load(), o, actor()).length; });
    return rows;
  }
  function orderCards(rows) {
    if (!rows.length) return '<p class="fine">这里还没有供货单。</p>';
    return '<div class="grid2">' + rows.map(function (o) {
      return '<button class="card" data-open="order" data-id="' + o.id + '"><img alt="" src="' + orderImg(o) + '"><div class="cb"><b>' + S.esc(o.title) + '</b><small>' + o.id + ' · ' + S.esc(S.partyName(o.vendorId)) + '</small><small class="price">' + S.esc(S.statusLabel(o)) + '</small>' + (o.pathPending ? '<span class="pend">待定</span>' : '') + '</div></button>';
    }).join('') + '</div>';
  }
  function chips(items, key) {
    const cur = state[key || 'chip'];
    return '<div class="chip-wrap"><div class="chips">' + items.map(function (it) {
      return '<button class="pill' + (cur === it[0] ? ' on' : '') + '" data-chip="' + it[0] + '" data-chipkey="' + (key || 'chip') + '">' + it[1] + '</button>';
    }).join('') + '</div></div>';
  }
  function menu(rows) {
    return '<div class="block">' + rows.map(function (r) {
      return '<button class="row" data-open="' + r[0] + '"' + (r[3] ? ' data-id="' + r[3] + '"' : '') + '><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span><span class="go">›</span></button>';
    }).join('') + '</div>';
  }
  function railPeople() {
    return C.people.filter(function (p) { return ['lin2', 'lin', 'xu', 'zhou', 'liu', 'he', 'wang', 'chen'].indexOf(p.id) >= 0; });
  }

  function believer(item) {
    if (item.name === 'fellow') {
      const seg = state.fellow || 'msg';
      const tabs = '<div class="seg sticky"><button class="pill' + (seg === 'msg' ? ' on' : '') + '" data-fellow="msg">消息</button><button class="pill' + (seg === 'wall' ? ' on' : '') + '" data-fellow="wall">代祷墙</button><button class="pill' + (seg === 'contacts' ? ' on' : '') + '" data-fellow="contacts">通讯录</button></div>';
      if (seg === 'wall') return tabs + wallList();
      if (seg === 'contacts') return tabs + contactsBody();
      return weekRail()
        + '<div class="pray-card"><div class="kicker" style="color:var(--gold-deep);letter-spacing:.12em;font-size:12px">今日祷告</div><h2>' + (state.prayerDone ? '今天已完成祷告' : '今天，与神安静片刻') + '</h2><p>' + (state.prayerDone ? '愿你今天的祷告，成为明天继续亲近神的力量。' : '每日完成一次个人祷告，记 1 枚恩典（待释放圣爱果）。') + '</p><div class="acts"><button class="goldbtn" data-open="personal">' + (state.prayerDone ? '查看祷告' : '开始今日祷告') + '</button><button class="linebtn" data-open="notices">通知</button></div></div>'
        + '<div class="scenes">'
        + '<button class="scene" data-open="wall"><img alt="" src="' + img('chapel-quiet') + '"><span><b>代祷墙</b><small>为肢体记念，也可写下自己的需要</small></span></button>'
        + '<button class="scene" data-open="live"><img alt="" src="' + img('live-hero') + '"><span><b>主日直播</b><small>周五全球联祷，可先预约</small></span></button>'
        + '<button class="scene" data-open="bible" data-id="b1"><img alt="" src="' + img('food-hero') + '"><span><b>读经</b><small>按主题阅读，也可以朗读</small></span></button>'
        + '</div>'
        + '<div class="block"><h3>见证与小组</h3>' + C.testimonies.map(function (t) { return '<div class="row"><img alt="" src="' + img(t.img) + '" style="border-radius:12px"><span><b>' + t.title + '</b><small>' + t.who + ' · 已蒙应允</small></span></div>'; }).join('')
        + '<button class="row" data-open="group" data-id="g1"><span><b>晨更小组</b><small>周二 06:30 · 余 4 位</small></span><span class="go">›</span></button></div>'
        + tabs
        + '<div class="block"><h3>消息</h3>' + C.threads.map(function (t) {
          const p = person(t.id);
          return '<button class="row" data-open="chat" data-id="' + t.id + '"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + t.text + '</small></span><span class="go">' + t.time + '</span></button>';
        }).join('') + '</div>';
    }
    if (item.name === 'wall') return wallList();
    if (item.name === 'contacts') return contactsBody();
    if (item.name === 'parish') {
      const list = C.parishes.filter(function (p) { return state.chip !== 'mine' || p.joined; });
      const view = state.chip === 'mine' ? 'list' : (state.parishView || 'list');
      return chips([['all', '发现牧区'], ['mine', '我的牧区']])
        + (state.chip === 'mine' ? '' : '<div class="seg"><button class="pill' + (view === 'list' ? ' on' : '') + '" data-parish-view="list">列表</button><button class="pill' + (view === 'map' ? ' on' : '') + '" data-parish-view="map">地图</button></div>')
        + (view === 'map' ? parishMap(list) + '<div class="block">' + list.map(function (p) {
          return '<button class="row" data-open="parish" data-id="' + p.id + '"><span><b>' + p.name + '</b><small>' + p.city + ' · ' + p.pastor + '</small></span></button>';
        }).join('') + '</div>' : '<div class="grid2">' + list.map(function (p) {
          return '<button class="card" data-open="parish" data-id="' + p.id + '"><img alt="" src="' + img(p.img) + '"><div class="cb"><b>' + p.name + '</b><small>' + p.city + ' · ' + p.members + ' 人</small><small>' + p.pastor + '</small></div></button>';
        }).join('') + '</div>')
        + menu([['apply', '申请开设牧区', '由认证牧师发起，经平台审核']]);
    }
    if (item.name === 'food') {
      return '<div class="cats">'
        + '<button data-open="bible" data-id="b1">' + gem('g1', 'book') + '圣经</button>'
        + '<button data-open="live">' + gem('g2', 'pray') + '直播</button>'
        + '<button data-open="courses">' + gem('g3', 'book') + '课程</button>'
        + '<button data-open="sound">' + gem('g1', 'heart') + '音景</button></div>'
        + '<section class="hero" style="min-height:280px;margin:8px 16px;border-radius:24px;overflow:hidden"><img alt="" src="' + img('food-hero') + '"><div class="shade"></div><div class="kicker">今日经文</div><h2 style="font-size:26px">捐得乐意的人是神所喜爱的。</h2><p>哥林多后书 9:6–11</p><div class="acts"><button class="goldbtn" data-open="bible" data-id="b3">翻页阅读</button><button class="ghostbtn" data-open="sound">音景</button></div></section>'
        + '<div class="block"><h3>圣经</h3></div><div class="rail-wrap"><div class="rail">' + C.bible.map(function (b) { return '<button class="card" style="flex:none;width:168px" data-open="bible" data-id="' + b.id + '"><img alt="" src="' + img(b.img) + '" style="height:96px"><div class="cb"><b>' + b.title + '</b></div></button>'; }).join('') + '</div></div>'
        + menu([['library', '资料库', '信经、主祷文、要理问答'], ['plans', '读经计划', '四十天与小组读经'], ['live', '直播祷告日', '预约与回放'], ['ai', 'AI 牧者', 'AI 陪伴，非真人牧师'], ['group', '我的小组', '动态、活动与成员']]);
    }
    if (item.name === 'giving') {
      return '<section class="hero" style="min-height:240px;margin:12px 16px;border-radius:24px;overflow:hidden"><img alt="" src="' + img('cashier-offer') + '"><div class="shade"></div><div class="kicker">奉献</div><h2 style="font-size:28px">圣约钱包</h2><p>361 AGP · 演示，未上链</p><div class="acts"><button class="goldbtn" data-open="wallet">打开钱包</button><button class="ghostbtn" data-open="public">公示账本</button></div></section>'
        + menu([
          ['supply', '认领履约', '产地备货到主日领取'],
          ['grace', '恩典角 · 商家到货', '合作商家供货的在途和领取'],
          ['ledger', '我的恩典账本', '奉献、个人祷告'],
          ['public', '恩典币公示公用账本', '五项科目与流水'],
          ['special', '专项奉献', '净水、育苗、教材'],
          ['tours', '宣教行程', '只作展示，费用待定'],
          ['life', '生命礼仪', '婚礼、新生、追思'],
          ['vaults', '五个金库', '即将开放']
        ]) + compliance();
    }
    if (item.name === 'me') {
      return '<section class="me-card"><img alt="" src="' + img('av-me') + '"><div class="shade"></div><div class="mb"><h2>陈恩慈</h2><p>悉尼恩典堂 · 平信徒</p><button class="goldbtn" data-open="wallet" style="width:100%;margin-top:12px">打开圣约钱包</button></div></section>'
        + '<div class="cats five">'
        + '<button data-open="wallet">' + gem('g1', 'coin') + '钱包</button>'
        + '<button data-open="ledger">' + gem('g2', 'book') + '账本</button>'
        + '<button data-open="wall">' + gem('g3', 'pray') + '代祷</button>'
        + '<button data-open="contacts">' + gem('g1', 'people') + '通讯录</button>'
        + '<button data-open="membership">' + gem('g2', 'home') + '会籍</button></div>'
        + menu([
          ['public', '公示账本', '五项公示科目'],
          ['transfer', '转会', '三步走，须本人同意'],
          ['membership', '我的会籍', '一人只属一个牧区'],
          ['prayers-mine', '我的代祷与祷告打卡', '连续天数与发布'],
          ['claims', '我的认领', '领取码与履约'],
          ['supply', '认领履约', '产地到主日领取'],
          ['grace', '恩典角', '商家到货'],
          ['aftersale', '售后 / 退换', '终裁待定'],
          ['sound', '音景', '默认静音'],
          ['mission', '宣教', '只读介绍'],
          ['notices', '通知中心', '领取、代祷与公告'],
          ['group', '我的小组', '本周聚会与报名'],
          ['settings', '设置', '语言与城市'],
          ['confirm', '需求确认清单', '尚未写成制度的问题']
        ]) + compliance();
    }
    return detail(item);
  }

  function wallList() {
    const rows = C.prayers.filter(function (p) { return state.chip === 'all' || (state.chip === 'answered' ? p.answered : !p.answered); });
    return chips([['all', '全部'], ['open', '代祷中'], ['answered', '已蒙应允']])
      + '<div class="block">' + rows.map(function (p) {
        const who = person(p.who);
        return '<button class="row" data-open="prayer" data-id="' + p.id + '"><img alt="" src="' + img(who.img) + '"><span><b>' + p.title + '</b><small>' + who.name + ' · ' + p.n + ' 人在代祷 · ' + p.time + '</small></span>' + (p.answered ? '<span class="tag sage">已蒙应允</span>' : '<span class="tag">' + p.tier + '</span>') + '</button>';
      }).join('') + '</div>'
      + '<div class="block"><button class="goldbtn" style="width:100%" data-open="compose">发布代祷</button></div>';
  }

  function contactsBody() {
    const friends = C.friends.map(person);
    const pastors = friends.filter(function (p) { return p.pastor; });
    const lay = friends.filter(function (p) { return !p.pastor; });
    return menu([
      ['requests', '新的朋友', C.requestsIn.length + ' 条待处理'],
      ['pastors', '牧师名录', '认证牧师 · 一对一代祷'],
      ['ai', 'AI 牧者', 'AI 陪伴，非真人牧师']
    ])
      + '<div class="block"><h3>牧区小组</h3>' + C.parishes.filter(function (p) { return p.joined; }).map(function (p) {
        return '<button class="row" data-open="parish" data-id="' + p.id + '"><span><b>' + p.name + '</b><small>' + p.pastor + ' · ' + p.members + ' 人</small></span></button>';
      }).join('') + '</div>'
      + '<div class="block"><h3>牧师</h3>' + pastors.map(contactRow).join('') + '</div>'
      + '<div class="block"><h3>平信徒</h3>' + lay.map(contactRow).join('') + '</div>';
  }
  function contactRow(p) {
    return '<button class="row" data-open="person" data-id="' + p.id + '"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + p.church + '</small></span></button>';
  }

  function detail(item) {
    if (item.name === 'ai') return aiView();
    if (item.name === 'chat') {
      const id = item.id;
      const p = person(id);
      const msgs = (C.chats[id] || [{ who: 'them', text: '平安。我在这里陪你祷告、听你说。（演示）', time: '现在' }]);
      return '<div class="block"><div class="row"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + p.role + '</small></span></div>'
        + msgs.map(function (m) { return '<div class="bubble' + (m.who === 'me' ? ' me' : '') + '">' + m.text + '<small class="fine" style="padding:4px 0 0">' + m.time + '</small></div>'; }).join('')
        + '<button class="goldbtn" data-toast="已送出（演示）">发送</button></div>';
    }
    if (item.name === 'group') return groupView(item.id || 'g1');
    if (item.name === 'notices') return noticeView();
    if (item.name === 'scan') return scanView();
    if (item.name === 'journal') return journalView();
    if (item.name === 'person') {
      const p = person(item.id);
      return '<div class="block"><div class="row"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + p.role + ' · ' + p.church + '</small></span></div><p>示例人物，非真实个人。</p><button class="goldbtn" data-open="chat" data-id="' + p.id + '">发消息</button> <button class="linebtn" data-open="compose">为 TA 发起代祷</button></div>';
    }
    if (item.name === 'prayer') {
      const p = C.prayers.find(function (x) { return x.id === item.id; }) || C.prayers[0];
      const who = person(p.who);
      return '<div class="block"><div class="row"><img alt="" src="' + img(who.img) + '"><span><b>' + who.name + '</b><small>' + p.n + ' 人在代祷 · ' + p.time + '</small></span></div>'
        + '<h3>' + p.title + '</h3><p>' + p.text + '</p><p><span class="tag">' + p.tier + '</span> ' + (p.answered ? '<span class="tag sage">已蒙应允</span>' : '') + '</p>'
        + '<h3>代祷的人</h3><div class="faces">' + (p.prayers || []).map(function (id) { const x = person(id); return '<img alt="' + x.name + '" src="' + img(x.img) + '">'; }).join('') + '</div>'
        + '<div class="note">代祷合约（演示）：记下这次代祷。恩典为待释放圣爱果，暂不可兑现、不可转让。演示，未上链。</div>'
        + '<h3>回应</h3>' + ((p.comments || []).map(function (c) { const x = person(c.who); return '<div class="row"><img alt="" src="' + img(x.img) + '"><span><b>' + x.name + '</b><small>' + c.text + ' · ' + c.time + '</small></span></div>'; }).join('') || '<p class="fine">还没有文字回应。</p>')
        + '<button class="goldbtn" data-toast="已为 TA 祷告">为 TA 祷告</button> <button class="linebtn" data-toast="已说阿们">阿们</button>'
        + '<h3>墙上其他代祷</h3>' + C.prayers.filter(function (x) { return x.id !== p.id; }).slice(0, 3).map(function (x) {
          const o = person(x.who);
          return '<button class="row" data-open="prayer" data-id="' + x.id + '"><img alt="" src="' + img(o.img) + '"><span><b>' + x.title + '</b><small>' + o.name + ' · ' + x.n + ' 人在代祷</small></span></button>';
        }).join('') + '</div>';
    }
    if (item.name === 'compose') return '<div class="block"><label class="field">代祷事项<textarea rows="4">求主赐平安。</textarea></label><button class="goldbtn" data-toast="已发布到代祷墙（演示）">发布</button></div>';
    if (item.name === 'parish') {
      const p = C.parishes.find(function (x) { return x.id === item.id; }) || C.parishes[0];
      return '<section class="hero" style="min-height:280px"><img alt="" src="' + img(p.img) + '"><div class="shade"></div><div class="kicker">' + p.city + '</div><h2 style="font-size:28px">' + p.name + '</h2><p>' + p.pastor + ' · ' + p.members + ' 人</p></section>'
        + '<div class="block"><p>' + p.intro + '</p></div>'
        + menu([['live', '直播', '本堂与联祷'], ['library', '资料库', '只读'], ['wall', '代祷墙', '本堂与公开代祷'], ['membership', '会籍', p.joined ? '正式会籍' : '可以观看，加入需申请'], ['transfer', '转会', '换牧区请走转会']])
        + '<div class="block"><button class="goldbtn" data-toast="' + (p.joined ? '已在本堂' : '已提交申请（演示）') + '">' + (p.joined ? '进入本堂' : '申请加入') + '</button></div>';
    }
    if (item.name === 'bible') return bibleReader(item.id);
    if (item.name === 'room') return liveRoom();
    if (item.name === 'onchain') return onchainView();
    if (item.name === 'sound') {
      return '<div class="block"><img alt="" src="' + img('chapel-quiet') + '" style="width:100%;height:180px;border-radius:20px"><h3>属灵音景</h3><p>默认静音。打开后是轻柔的竖琴微光，只在本机播放。</p><button class="goldbtn" data-sound>' + (state.soundOn ? '音景 · 竖琴微光' : '音景 · 静音') + '</button></div>';
    }
    if (item.name === 'live') return '<div class="block"><img alt="" src="' + img('live-hero') + '" style="width:100%;height:180px;border-radius:20px"><h3>直播祷告日</h3>' + C.lives.map(function (l) { return '<div class="row"><span><b>' + l.title + '</b><small>' + l.host + ' · ' + l.when + '</small></span></div>'; }).join('') + '<button class="goldbtn" data-open="room">进入直播间</button> <button class="linebtn" data-toast="已预约提醒（演示）">预约提醒</button></div>';
    if (item.name === 'courses') return '<div class="grid2">' + C.courses.map(function (c) { return '<button class="card" data-open="course" data-id="' + c.id + '"><img alt="" src="' + img(c.img) + '"><div class="cb"><b>' + c.title + '</b><small>' + c.teacher + '</small><small>' + c.lessons + '</small></div></button>'; }).join('') + '</div>';
    if (item.name === 'course') {
      const c = C.courses.find(function (x) { return x.id === item.id; }) || C.courses[0];
      return '<div class="block"><img alt="" src="' + img(c.img) + '" style="width:100%;height:180px;border-radius:20px"><h3>' + c.title + '</h3><p>' + c.teacher + ' · ' + c.lessons + '</p><button class="goldbtn" data-toast="已记下进度（演示）">继续学习</button></div>';
    }
    if (item.name === 'library') return '<div class="grid2">' + C.library.map(function (l) { return '<div class="card"><img alt="" src="' + img(l.img) + '"><div class="cb"><b>' + l.title + '</b><small>' + l.type + '</small></div></div>'; }).join('') + '</div>';
    if (item.name === 'plans') return '<div class="grid2"><div class="card"><img alt="" src="' + img('plan-fast40') + '"><div class="cb"><b>四十天读经</b><small>个人计划</small></div></div><div class="card"><img alt="" src="' + img('readplan-group') + '"><div class="cb"><b>小组读经</b><small>晨更小组</small></div></div></div>';
    if (item.name === 'personal') return '<div class="block"><img alt="" src="' + img('pers-hero') + '" style="width:100%;height:180px;border-radius:20px"><h3>个人祷告</h3><p>每日完成一次个人祷告，记 1 枚恩典（待释放圣爱果）。</p><div class="seg"><span class="pill on">自由祷告</span><span class="pill">ACTS</span><span class="pill">主祷文</span><span class="pill">日记</span></div><p class="fine">恩典为待释放圣爱果，暂不可兑现、不可转让。同一天重复完成不重复计算。</p><button class="goldbtn" data-pray>' + (state.prayerDone ? '今日已完成' : '完成今日祷告') + '</button></div>';
    if (item.name === 'wallet') return walletView();
    if (item.name === 'ledger') return '<div class="block"><h3>我的恩典账本</h3><button class="row"><span><b>个人祷告</b><small>今天</small></span><b class="price">+1</b></button><button class="row"><span><b>认领奉献</b><small>演示</small></span><b class="price">+52</b></button></div>' + compliance();
    if (item.name === 'public') return publicLedger() + '<div class="block"><button class="linebtn" data-open="journal">复式流水与冲正</button></div>';
    if (item.name === 'supply' || item.name === 'grace' || item.name === 'claims') {
      if (end === 'missionary') return '<p class="fine">宣教士不处理厂商供货。</p>';
      const kind = item.name === 'grace' ? 'merchant' : 'origin';
      const rows = item.name === 'claims' ? orders() : orders().filter(function (o) { return o.kind === kind; });
      return '<p class="note">' + (item.name === 'grace' ? '商家货送到牧区还是门店，待定。' : S.VERSE + ' ' + S.VERSE_REF) + '</p>' + orderCards(rows) + compliance();
    }
    if (item.name === 'aftersale') {
      const ids = orders().map(function (o) { return o.id; });
      const cases = S.load().aftersales.filter(function (c) { return ids.indexOf(c.orderId) >= 0; });
      return '<div class="block">' + (cases.map(function (c) { return '<button class="row" data-open="order" data-id="' + c.orderId + '"><span><b>' + c.id + '</b><small>' + S.esc(c.title) + '</small></span><span class="tag">' + (S.AS_STATUS[c.status] || '') + '</span></button>'; }).join('') || '<p>还没有售后。</p>') + '<p class="fine">终裁规则待定。</p></div>';
    }
    if (item.name === 'membership') return '<div class="block"><h3>我的会籍</h3><p>正式会籍：悉尼恩典堂。一人只属一个牧区。可以观看其他牧区的直播、资料库和代祷墙。其他牧区的牧师不能私信邀请你。换牧区请走转会，需要你本人同意。</p><button class="goldbtn" data-open="transfer">申请转会</button></div>';
    if (item.name === 'transfer') return transferForm();
    if (item.name === 'requests') return '<div class="block">' + C.requestsIn.map(function (r) { const p = person(r.who); return '<div class="row"><img alt="" src="' + img(p.img) + '"><span><b>' + p.name + '</b><small>' + r.text + '</small></span><button class="linebtn" data-toast="已通过（演示）">通过</button></div>'; }).join('') + '</div>';
    if (item.name === 'pastors') return '<div class="block">' + C.people.filter(function (p) { return p.pastor; }).map(contactRow).join('') + '</div>';
    if (item.name === 'settings') return '<div class="block"><div class="row"><span><b>所在城市</b><small>' + state.city + '</small></span></div><div class="row"><span><b>语言</b><small>简体中文</small></span></div><p class="fine">音景默认静音，可在灵粮里打开。</p></div>';
    if (item.name === 'confirm' || item.name === 'openq') return '<div class="block"><button class="linebtn" data-phase="loading">预览加载</button> <button class="linebtn" data-phase="error">预览读取失败</button> <button class="linebtn" data-phase="ready">回到列表</button></div><div class="block">' + S.OPEN.map(function (q) { return '<div class="row"><span><b>' + q.id + ' ' + q.title + '</b><small>' + q.detail + '</small></span><span class="pend">待定</span></div>'; }).join('') + '</div>';
    if (item.name === 'special') return '<div class="grid2">' + C.specials.map(function (s) { return '<div class="card"><img alt="" src="' + img(s.img) + '"><div class="cb"><b>' + s.title + '</b><small>' + s.raised + '</small></div></div>'; }).join('') + '</div>';
    if (item.name === 'tours') return '<div class="grid2"><div class="card"><img alt="" src="' + img('tour-israel') + '"><div class="cb"><b>以色列</b><small>费用待定</small></div></div><div class="card"><img alt="" src="' + img('tour-turkey') + '"><div class="cb"><b>土耳其</b><small>费用待定</small></div></div><div class="card"><img alt="" src="' + img('tour-vietnam') + '"><div class="cb"><b>越南产地</b><small>费用待定</small></div></div></div>';
    if (item.name === 'life') return '<div class="grid2"><div class="card"><img alt="" src="' + img('life-wedding') + '"><div class="cb"><b>婚礼</b></div></div><div class="card"><img alt="" src="' + img('life-baby') + '"><div class="cb"><b>新生</b></div></div><div class="card"><img alt="" src="' + img('life-memorial') + '"><div class="cb"><b>追思</b></div></div></div>';
    if (item.name === 'vaults') return '<div class="grid2">' + [1, 2, 3, 4, 5].map(function (n) { return '<div class="card"><img alt="" src="' + img('vault-' + n) + '"><div class="cb"><b>金库 ' + n + '</b><small>即将开放</small></div></div>'; }).join('') + '</div>';
    if (item.name === 'mission') return '<div class="block"><img alt="" src="' + img('eco-mission') + '" style="width:100%;height:160px;border-radius:20px"><h3>宣教</h3><p>宣教士负责引流，不负责牧养。慕道友落户后交给牧区。</p></div>';
    if (item.name === 'prayers-mine') return '<div class="block"><p>连续祷告 ' + (state.prayerDone ? '已打卡' : '今日尚未完成') + '。</p>' + wallList() + '</div>';
    if (item.name === 'apply') return '<div class="block"><p>申请开设牧区由认证牧师发起，经平台审核后开放。</p><button class="goldbtn" data-toast="已提交（演示）">提交申请</button></div>';
    if (item.name === 'order') return orderDetail(item.id);
    if (item.name === 'members') return '<div class="block">' + C.members.map(function (m) { return '<div class="row"><img alt="" src="' + img(m.img) + '"><span><b>' + m.name + '</b><small>' + m.group + ' · ' + m.status + (state.care[m.name] ? ' · 已记下关怀' : '') + '</small></span><button class="linebtn" data-care="' + m.name + '">关怀</button></div>'; }).join('') + '</div>';
    if (item.name === 'groups') return '<div class="grid2">' + C.groups.map(function (g) { return '<button class="card" data-open="group" data-id="' + g.id + '"><img alt="" src="' + img(g.img) + '"><div class="cb"><b>' + g.name + '</b><small>' + g.lead + ' · ' + g.n + ' 人</small><small>' + g.meet + ' · 余 ' + g.seats + ' 位</small></div></button>'; }).join('') + '</div>';
    if (item.name === 'settle') return settleView();
    if (item.name === 'seekers' || item.name === 'seeker') return seekerList(item);
    if (item.name === 'goods') return goodsView();
    if (item.name === 'transfers') return transferAdmin();
    if (item.name === 'visits') return '<div class="block">' + C.visits.map(function (v) { return '<div class="row"><img alt="" src="' + img(v.img) + '" style="border-radius:12px"><span><b>' + v.member + '</b><small>' + v.place + ' · ' + v.reason + '</small></span><span class="tag">' + v.status + '</span></div>'; }).join('') + '</div>';
    if (item.name === 'events') return '<div class="block">' + C.events.map(function (e) { return '<div class="row"><img alt="" src="' + img(e.img) + '" style="border-radius:12px"><span><b>' + e.title + '</b><small>' + e.when + (state.rsvp[e.title] ? ' · 已报名' : '') + '</small></span><button class="linebtn" data-rsvp="' + e.title + '">' + (state.rsvp[e.title] ? '退出' : '报名') + '</button></div>'; }).join('') + '</div>';
    if (item.name === 'calendar') return '<div class="block">' + C.festivals.map(function (e) { return '<button class="row" data-toast="' + e.title + ' · ' + e.when + '"><span><b>' + e.title + '</b><small>' + e.when + '</small></span></button>'; }).join('') + '</div>';
    if (item.name === 'disputes') return '<div class="block">' + C.disputes.map(function (d) { return '<div class="row"><span><b>' + d.title + '</b><small>' + d.type + ' · ' + d.stage + '</small></span><button class="linebtn" data-toast="已记下陈述（演示）。终裁待定。">陈述</button></div>'; }).join('') + '<p class="fine">终裁规则待定。</p></div>';
    if (item.name === 'rules') return '<div class="block"><p>一人一会籍。其他牧区牧师不能私信邀请。转会须本人同意。交接单只有两位牧师能看。</p><p class="fine">会籍与边界规则按现有原型展示。</p></div>';
    if (item.name === 'allow') return '<div class="block"><div class="row"><span><b>悉尼恩典堂</b><small>正式会籍 168 · 打卡 82% · 已联署</small></span></div><div class="row"><span><b>洛杉矶恩约华人教会</b><small>宽限期第 1 个月 · 会籍低于 30 人</small></span><span class="pend">待定</span></div><div class="row"><span><b>墨尔本姊妹祷告牧区</b><small>宽限期已满 · 打卡低于 50%</small></span></div><p class="fine">津贴核算只读。实际法币结算与合规方案待定。</p></div>';
    if (item.name === 'audit') return auditView();
    if (item.name === 'public' || item.name === 'report') return publicLedger() + (end === 'elder' || end === 'pastor' || end === 'platform' ? '<div class="block"><button class="linebtn" data-open="journal">复式流水与冲正</button></div>' : '');
    if (item.name === 'cs') return '<div class="block"><div class="row"><span><b>CS-1203</b><small>恩典兑换后库存显示不对 · 已完成</small></span></div><div class="row"><span><b>待处理工单</b><small>主日领取码无法核销（示例）</small></span><span class="tag terra">待处理</span></div></div>';
    if (item.name === 'notice') return '<div class="block"><div class="row"><span><b>本周五全球联祷直播</b><small>今天</small></span></div><div class="row"><span><b>晨更改在线上</b><small>3 天前</small></span></div><button class="goldbtn" data-toast="已群发（演示）">发布公告</button></div>';
    if (item.name === 'money') return '<div class="block"><div class="kpi"><span>本月奉献（演示）</span><b>14,200</b></div><p>收银台与透明报告。实际法币结算与合规方案待定。</p></div>' + compliance();
    if (item.name === 'report') return publicLedger();
    if (item.name === 'media') return '<div class="grid2"><div class="card"><img alt="" src="' + img('lib-l1') + '"><div class="cb"><b>主日照片</b></div></div><div class="card"><img alt="" src="' + img('live-hero') + '"><div class="cb"><b>直播回放</b></div></div></div>';
    if (item.name === 'parish-info') return '<div class="block"><img alt="" src="' + img('parish-p1') + '" style="width:100%;height:160px;border-radius:20px"><h3>悉尼恩典堂</h3><p>主任牧师林恩慈。主日崇拜、晨更与小组关怀。</p></div>';
    if (item.name === 'msn-profile') return msnProfile();
    if (item.name === 'kpi') return msnKpi();
    if (item.name === 'boxes') return orderCards(orders().filter(function (o) { return o.kind === 'origin'; }));
    if (item.name === 'returns') return detail({ name: 'aftersale' });
    if (item.name === 'team') return '<div class="block"><div class="row"><img alt="" src="' + img('av-xu') + '"><span><b>许姊妹</b><small>执事申请 · 已在本堂</small></span></div><div class="row"><img alt="" src="' + img('av-zhou') + '"><span><b>周姊妹</b><small>执事申请中 · 墨尔本</small></span><span class="tag">待审</span></div></div>';
    if (item.name === 'props') return '<div class="grid2"><button class="card" data-open="supply"><img alt="" src="' + img('node-coffee-batch') + '"><div class="cb"><b>西原精品咖啡</b><small>宣教好物</small></div></button><button class="card" data-open="supply"><img alt="" src="' + img('node-weave') + '"><div class="cb"><b>手织圣经书套</b><small>宣教好物</small></div></button><button class="card" data-open="supply"><img alt="" src="' + img('node-honey') + '"><div class="cb"><b>野生蜂蜜</b><small>宣教好物</small></div></button></div>';
    return '<div class="block"><p>这一页保留原来的演示内容。</p></div>';
  }

  function parishMap(list) {
    return '<div class="map-wrap"><img alt="" src="../app/img/map-world.webp">' + list.map(function (p) {
      const pin = (C.parishPins && C.parishPins[p.id]) || [50, 50];
      return '<button class="map-pin" data-open="parish" data-id="' + p.id + '" style="left:' + pin[0] + '%;top:' + pin[1] + '%"><i></i><span>' + p.city + '</span></button>';
    }).join('') + '</div>';
  }

  function bibleReader(id) {
    const list = C.bible;
    const idx = Math.max(0, list.findIndex(function (x) { return x.id === id; }));
    const b = list[idx] || list[0];
    const theme = state.bibleTheme || 'stars';
    const prev = list[idx - 1];
    const next = list[idx + 1];
    return '<div class="reader ' + theme + '"><div class="theme-row">' + C.bibleThemes.map(function (t) {
      return '<button class="pill' + (theme === t[0] ? ' on' : '') + '" data-bible-theme="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div><h3>' + b.title + '</h3>' + (b.verses || [b.line]).map(function (v, i) {
      return '<p class="verse"><i>' + (i + 1) + '</i>' + v + '</p>';
    }).join('') + '<div class="read-row"><button class="goldbtn" data-bible-read>' + (state.bibleReading ? '暂停朗读' : '朗读本章') + '</button><button class="linebtn" data-bible-rate>语速 ' + (state.bibleRate || 0.9) + '</button></div><div class="read-row">'
      + (prev ? '<button class="linebtn" data-open="bible" data-id="' + prev.id + '">上一章 · ' + prev.title + '</button>' : '')
      + (next ? '<button class="linebtn" data-open="bible" data-id="' + next.id + '">下一章 · ' + next.title + '</button>' : '')
      + '</div></div>';
  }

  function liveRoom() {
    if (!state.roomFeed) state.roomFeed = C.danmaku.slice(0, 6).map(function (d) { return { who: d.who, text: d.text }; });
    return '<div class="room"><div class="room-stage"><img alt="" src="' + img('live-hero') + '"><div class="shade"></div><p>周五晚 · 全球联祷直播</p><p>示例牧者 林恩慈 · 1286 人在线</p><p>「应当一无挂虑，只要凡事借着祷告、祈求，和感谢，将你们所要的告诉神。」</p><div class="danmaku" id="danmaku"></div></div>'
      + '<div class="room-feed" id="roomFeed">' + state.roomFeed.map(function (d) { return '<div><b>' + d.who + '</b> ' + d.text + '</div>'; }).join('') + '</div>'
      + '<div class="block"><button class="goldbtn" data-room-amen>阿们 · ' + state.roomAmens + '</button> <button class="linebtn" data-room-req>递交代祷</button></div></div>';
  }

  function walletView() {
    const tab = state.walletTab || 'builtin';
    const ready = !!state.walletReady;
    return '<div class="seg"><button class="pill' + (tab === 'builtin' ? ' on' : '') + '" data-wallet-tab="builtin">内置钱包</button><button class="pill' + (tab === 'external' ? ' on' : '') + '" data-wallet-tab="external">外部钱包</button></div>'
      + (!ready
        ? '<div class="block"><h3>' + (tab === 'builtin' ? '创建内置钱包' : '连接外部钱包') + '</h3><p>' + (tab === 'builtin' ? '演示中不生成真实密钥。' : '演示列表：WalletConnect、MetaMask。') + '</p><button class="goldbtn" data-wallet-create>' + (tab === 'builtin' ? '创建内置钱包（演示）' : '连接外部钱包（演示）') + '</button></div>'
        : '<div class="wallet-card"><span>' + (tab === 'builtin' ? '内置钱包' : '外部钱包') + ' · 演示，未上链</span><b>185 圣爱果</b><small>0x9f3a…7f80</small></div>')
      + '<div class="block"><div class="kpi"><span>圣约钱包</span><b>361 AGP</b></div><p>745 恩典金 GRC · 余额为演示数据。</p><button class="linebtn" data-open="onchain">查看链上实时数据</button></div>'
      + compliance();
  }

  function onchainView() {
    const C0 = C.onchain;
    const live = state.ocLive || {};
    return '<div class="block"><h3>圣爱果链上数据</h3><p>本页只读展示，不发交易。钱包余额仍是演示数据。</p><div class="oc-facts">'
      + '<div><span>网络</span><b>' + C0.chain + ' · chain ' + C0.chainId + '</b></div>'
      + '<div><span>代币</span><b>圣爱果 · V-Critical · ' + C0.standard + '</b></div>'
      + '<div><span>合约</span><b>' + C0.address + '</b></div>'
      + '<div><span>读取状态</span><b>' + (live.status || '尚未读取') + '</b></div>'
      + (live.name ? '<div><span>链上名称</span><b>' + live.name + '</b></div>' : '')
      + (live.block ? '<div><span>最新区块</span><b>' + live.block + '</b></div>' : '')
      + '</div><button class="goldbtn" data-oc-read>重新读取公开节点</button><p class="fine">演示，未上链。恩典与链上圣爱果的兑换关系仍待确认。</p></div>';
  }

  function publicLedger() {
    return '<div class="block"><img alt="" src="' + img('ledger-pools') + '" style="width:100%;height:140px;border-radius:18px"><h3>恩典币公示公用账本</h3><p>先扣除产地货款与国际运费，再按五项科目列支。演示，未上链。</p></div>'
      + '<div class="block">' + C.pools.map(function (p) { return '<div class="row"><span><b>' + p.name + '</b><small>' + p.desc + '</small></span><b class="price">' + p.pct + '</b></div>'; }).join('') + '</div>'
      + '<div class="block"><h3>近期流水</h3>' + C.ledger.map(function (l) { return '<div class="row"><span><b>' + l.title + '</b><small>' + l.date + (l.pending ? ' · 待核，尚未公示' : '') + '</small></span><b class="price">' + l.amt + '</b></div>'; }).join('') + '</div>'
      + compliance();
  }

  function transferForm() {
    const t = state.transfer || {};
    return '<div class="block"><img alt="" src="' + img('eco-transfer') + '" style="width:100%;height:140px;border-radius:18px"><h3>转会 · 换牧区</h3><p>三步：提出申请、原牧师推荐、新牧区面谈编组。须本人同意。</p>'
      + '<p><b>1 · 原因</b></p><button class="pill' + (t.reason === 'geo' ? ' on' : '') + '" data-reason="geo">搬家</button> <button class="pill' + (t.reason === 'life' ? ' on' : '') + '" data-reason="life">生命阶段</button>'
      + '<p><b>2 · 转到</b></p>' + C.parishes.filter(function (p) { return p.id !== 'p1'; }).map(function (p) { return '<button class="row" data-to="' + p.id + '"><span><b>' + p.name + '</b><small>' + p.city + '</small></span>' + (t.to === p.id ? '<span class="tag">已选</span>' : '') + '</button>'; }).join('')
      + '<label class="field"><span><input type="checkbox" data-consent ' + (t.consent ? 'checked' : '') + '> 我同意原牧区牧师把牧养交接单交给新牧区牧师</span></label>'
      + '<p class="fine">只有两位牧师能看到交接单。转会不产生费用。</p>'
      + '<button class="goldbtn" data-transfer>提交给原牧师</button></div>';
  }

  function transferAdmin() {
    return '<div class="block">' + C.transfers.map(function (t) {
      return '<div class="row"><img alt="" src="' + img(t.img) + '"><span><b>' + t.member + '</b><small>' + t.from + ' → ' + t.to + ' · ' + t.reason + '</small></span><span class="tag">' + t.step + '</span></div>';
    }).join('') + '<div class="note">三步：原牧师确认并出具推荐信，本人同意后同步档案，新牧区面谈并编组。异常转入须先核实原会籍。</div><p class="fine">转会审批只给主任牧师。组长看不到交接单。交接内容只交给两位牧师。</p></div>';
  }

  function seekerList(item) {
    const mine = end === 'missionary' ? C.seekers.filter(function (s) { return s.ms === state.msn; }) : C.seekers;
    if (item.name === 'seeker') {
      const s = C.seekers.find(function (x) { return x.id === item.id; }) || mine[0];
      return '<div class="block"><img alt="" src="' + img(s.img) + '" style="width:100%;height:180px;border-radius:20px"><h3>' + s.name + '</h3><p>' + s.area + ' · ' + s.status + '</p><p>' + s.bg + '</p><button class="goldbtn" data-toast="已记下这一步（演示）">更新进度</button></div>';
    }
    const groups = [
      ['待牧师确认', '派发中'],
      ['陪同中', '陪同'],
      ['已落户', '已落户'],
      ['引导回原牧区', '引导回原牧区']
    ];
    return chips([['all', '全部'], ['new', '派发中'], ['acc', '陪同中'], ['set', '已落户'], ['back', '引导回原牧区']])
      + groups.map(function (g) {
        const rows = mine.filter(function (s) {
          if (state.chip === 'new') return s.status === '待牧师确认';
          if (state.chip === 'acc') return s.status === '陪同中';
          if (state.chip === 'set') return s.status === '已落户';
          if (state.chip === 'back') return s.status === '引导回原牧区';
          return s.status === g[0] || (g[0] === '待牧师确认' && s.status === '待牧师确认');
        }).filter(function (s) { return state.chip !== 'all' || s.status === g[0]; });
        if (state.chip !== 'all') {
          return '';
        }
        return '<div class="block"><h3>' + g[1] + '</h3>' + (rows.map(seekerRow).join('') || '<p class="fine">这一栏暂时没有人。</p>') + '</div>';
      }).join('')
      + (state.chip === 'all' ? '' : '<div class="block">' + mine.filter(function (s) {
        if (state.chip === 'new') return s.status === '待牧师确认';
        if (state.chip === 'acc') return s.status === '陪同中';
        if (state.chip === 'set') return s.status === '已落户';
        if (state.chip === 'back') return s.status === '引导回原牧区';
        return true;
      }).map(seekerRow).join('') + '</div>');
  }
  function seekerRow(s) {
    return '<button class="row" data-open="seeker" data-id="' + s.id + '"><img alt="" src="' + img(s.img) + '" style="border-radius:12px"><span><b>' + s.name + '</b><small>' + s.area + ' · ' + s.status + '</small></span></button>';
  }

  function msnProfile() {
    const formal = state.msn !== 'ms2';
    return '<div class="block"><img alt="" src="' + img(formal ? 'av-msn' : 'av-pio') + '" style="width:96px;height:96px;border-radius:50%"><h3>' + (formal ? '苏约书亚' : '黎氏恩') + '</h3><p>' + (formal ? '正式差派宣教士' : '基层拓荒同工 · 非注册') + '</p><p>服事区域：' + (formal ? '胡志明市、平阳省、邦美蜀' : '胡志明市第七郡') + '</p><p>宣教士是引流板块，不负责牧养。</p><button class="linebtn" data-sheet="switch">切换身份</button></div>';
  }
  function msnKpi() {
    return '<div class="kpis"><div class="kpi"><span>接触（内部）</span><b>' + (state.msn === 'ms2' ? 12 : 28) + '</b></div><div class="kpi"><span>决志</span><b>' + (state.msn === 'ms2' ? 3 : 9) + '</b></div></div><p class="fine">统计只做内部参考，不与恩典或金钱挂钩。</p>';
  }

  function orderDetail(id) {
    const o = S.orderById(S.load(), id);
    if (!o) return '<div class="fail"><b>找不到这张单</b><p>单号可能已不在当前演示数据里。</p><button class="goldbtn" data-back>返回</button></div>';
    const story = window.STUDIO_STORY;
    const acts = S.actionsFor(S.load(), o, actor());
    const line = (o.lines || []).find(function (l) { return l.whoId === 'me'; }) || (o.lines || [])[0];
    const code = line ? line.code : '';
    const primary = acts[0];
    return '<div class="status-card"><span class="tag">' + S.esc(story.label(o)) + '</span><h2>' + S.esc(o.title) + '</h2><p>' + S.esc(story.summary(o)) + '</p><p class="note" style="margin:8px 0 0">现在该做什么：' + S.esc(story.next(o, end)) + '</p>'
      + (o.pathPending ? '<p><span class="pend">待定</span> 商家货的路径还没拍板。</p>' : '') + '</div>'
      + (code ? '<div class="code-card"><div class="qr" aria-hidden="true"></div><small>领取凭证</small><b>' + S.esc(code) + '</b><p class="fine">仅作领取凭证，不涉及资金流转。恩典金（GRC）仅可兑换实物，不可提现、不可转让。</p></div>' : '')
      + '<div class="block"><div class="kv"><span>单号</span><b>' + o.id + '</b></div><div class="kv"><span>供货方</span><b>' + S.esc(S.partyName(o.vendorId)) + '</b></div><div class="kv"><span>数量</span><b>' + o.qty + ' ' + S.esc(o.unit || '') + '</b></div><div class="kv"><span>去向</span><b>' + S.esc(S.partyName(o.destId)) + '</b></div></div>'
      + '<div class="tl">' + story.timeline(o).map(function (st) { return '<div><i></i><b>' + st.label + '</b><small>' + S.esc(st.at) + ' · ' + S.esc(st.who) + '</small></div>'; }).join('') + '</div>'
      + (acts.length > 1 ? '<div class="block">' + acts.slice(1).map(function (a) { return '<button class="linebtn" style="width:100%;margin:6px 0" data-act="' + a.id + '" data-order="' + o.id + '" data-needs="' + (a.needs || '') + '" data-label="' + a.label + '">' + a.label + (a.pending ? '（待定）' : '') + '</button>'; }).join('') + '</div>' : '')
      + compliance()
      + '<div class="dock">' + (primary ? '<button class="goldbtn" data-act="' + primary.id + '" data-order="' + o.id + '" data-needs="' + (primary.needs || '') + '" data-label="' + primary.label + '">' + primary.label + (primary.pending ? '（待定）' : '') + '</button>' : '<p class="fine">这一步不在当前身份。</p>') + '</div>';
  }

  function settleView() {
    const db = S.load();
    const rows = db.settlements.filter(function (st) {
      if (end === 'platform' || end === 'elder' || end === 'pastor') return true;
      if (end === 'origin') return st.vendorId === state.origin;
      if (end === 'merchant') return st.vendorId === state.shop;
      return false;
    });
    return '<div class="block">' + rows.map(function (st) {
      const acts = end === 'elder' ? [] : S.settlementActions(st, actor());
      return '<div class="card" style="margin-bottom:10px"><div class="cb"><b>' + S.esc(st.title) + '</b><small>' + S.esc(st.note || '') + '</small>' + (st.warning ? '<small><span class="pend">待定</span> ' + S.esc(st.warning) + '</small>' : '') + (st.eligible ? '' : '<small>' + S.esc(st.lockReason || '未满额，不能结汇') + '</small>') + acts.map(function (a) { return '<button class="linebtn" data-settle="' + a.id + '" data-id="' + st.id + '">' + a.label + '</button>'; }).join('') + (end === 'elder' ? '<small>长执只读。供货结汇是否联署，待定。</small>' : '') + '</div></div>';
    }).join('') + '</div>' + compliance();
  }

  function goodsView() {
    const goods = C.goodsMerchant[state.shop] || C.goodsMerchant['m-bne'];
    return '<div class="grid2">' + goods.map(function (g) { return '<div class="card"><img alt="" src="' + img(g[1]) + '"><div class="cb"><b>' + g[0] + '</b><small>宣教好物</small><small><span class="pend">合同价待定</span></small></div></div>'; }).join('') + '</div><p class="fine">没有零售商城。这里只是本店可供节点认领的好物。</p>';
  }

  const MORE = {
    pastor: [['parish-info', '牧区资料', '本堂介绍'], ['members', '会友管理', '本堂名单'], ['groups', '小组管理', '晨更、青年、姊妹'], ['transfers', '转会审批', '三步与异常核实'], ['visits', '探访授权', '跨堂临时关怀'], ['seekers', '慕道友派发', '确认交接'], ['events', '活动管理', '晨更与查经'], ['prayers', '代祷管理', '本堂代祷'], ['courses', '课程与辅导', '讲道课程'], ['media', '资料库', '图片与回放'], ['calendar', '节期日历', '爱宴与纪念'], ['money', '奉献与收银台', '演示'], ['public', '公示公用账本', '五项科目'], ['allow', '牧养津贴', '只读核算'], ['orders', '认领与供货', '查看本堂相关单'], ['settle', '结汇与对账', '未满额不能结汇'], ['notice', '公告', '群发'], ['disputes', '牧区争议', '拉羊与归属'], ['rules', '会籍规则', '一人一会籍'], ['openq', '待定事项', '尚未写成制度']],
    leader: [['members', '本组会友', '晨更小组'], ['groups', '小组', '点名与关怀'], ['events', '活动', '本组聚会'], ['prayers', '代祷', '本组代祷'], ['seekers', '慕道友', '查看派发'], ['courses', '课程', '辅导'], ['media', '资料库', '只读'], ['notice', '公告', '本组通知'], ['calendar', '节期日历', '本堂节期'], ['rules', '会籍规则', '只读'], ['orders', '认领查看', '本组相关'], ['openq', '待定事项', '尚未写成制度']],
    deacon: [['scan', '扫码核销', '领取码与回执'], ['receive', '整箱签收', '破损登记'], ['corner', '恩典角', '商家到货'], ['returns', '退换', '终裁待定'], ['boxes', '整箱', '在途与签收'], ['members', '会友', '本堂'], ['calendar', '节期日历', '主日安排'], ['public', '公示账本', '只读'], ['report', '透明报告', '只读'], ['openq', '待定事项', '核销见证待定']],
    platform: [['audit', '平台审核', '牧区与认证'], ['cs', '客服工单', '待处理'], ['orders', '全部供货单', '产地与商家'], ['settle', '结汇对账', '演示'], ['public', '公示账本', '可编辑演示'], ['allow', '牧养津贴', '平台核对'], ['seekers', '慕道友', '全平台'], ['transfers', '转会', '只看流程'], ['disputes', '争议裁定', '平台'], ['calendar', '节期日历', '全教会'], ['openq', '待定事项', '十五项']],
    origin: [['orders', '供货单', '接单备货发运'], ['props', '认领提案', '宣教好物'], ['boxes', '整箱发运', '分箱'], ['settle', '对账', '未满额不能结汇'], ['public', '公示账本', '只读'], ['calendar', '节期日历', '产地批次'], ['goods', '宣教好物', '不是零售'], ['openq', '待定事项', '接单时限等待定']],
    merchant: [['orders', '供货单', '接单发货'], ['goods', '本店好物', '合同价待定'], ['scan', '扫码核销', '兑换码与回执'], ['settle', '对账', '集采'], ['openq', '待定事项', '送到哪里待定']],
    elder: [['public', '公示公用账本', '只读'], ['journal', '复式流水', '冲正只追加'], ['allow', '牧养津贴', '联署待定'], ['settle', '恩典角结算', '只读'], ['money', '奉献查看', '只读'], ['report', '透明报告', '只读'], ['props', '认领提案', '只读'], ['calendar', '节期日历', '只读'], ['openq', '待定事项', '结汇联署待定']],
    missionary: [['seekers', '慕道友派发', '派发、陪同、落户'], ['msn-profile', '我的资料', '正式或拓荒'], ['kpi', '内部统计', '不与金钱挂钩'], ['disputes', '牧区争议', '慕道友归属'], ['rules', '会籍规则', '只读'], ['calendar', '节期日历', '只读'], ['openq', '待定事项', '独立上线待定']]
  };

  function desk(item) {
    if (item.name === 'home') return deskHome();
    if (item.name === 'more') return menu(MORE[end] || []) + compliance();
    if (item.name === 'orders' || item.name === 'receive' || item.name === 'review' || item.name === 'supply') {
      if (end === 'missionary') return seekerList({ name: 'seekers' });
      let rows = filtered();
      if (item.name === 'receive') rows = rows.filter(function (o) { return ['receive', 'partial', 'sunday'].indexOf(o.status) >= 0 || o.damage; });
      if (item.name === 'review') rows = rows.filter(function (o) { return ['review', 'returned', 'rejected', 'accept'].indexOf(o.status) >= 0; });
      if (state.listPhase === 'loading') return '<div class="skel"></div><div class="skel"></div><p class="fine">正在读取供货单</p>';
      if (state.listPhase === 'error') return '<div class="fail"><b>读取失败</b><p>列表暂时没有返回。</p><button class="goldbtn" data-retry>重试</button></div>';
      return chips([['all', '全部'], ['origin', '产地牧区'], ['merchant', '合作商家'], ['mine', '待我处理']]) + (rows.length ? orderCards(rows) : '<div class="empty"><b>这里还没有供货单</b><p>换一个筛选再看。</p></div>');
    }
    if (item.name === 'verify' || item.name === 'scan') return scanView();
    if (item.name === 'corner') return orderCards(orders().filter(function (o) { return o.kind === 'merchant'; }));
    if (item.name === 'prayers') return wallList();
    if (item.name === 'members' || item.name === 'groups' || item.name === 'settle' || item.name === 'seekers' || item.name === 'goods' || item.name === 'openq') return detail(item);
    return detail(item);
  }

  function todoCard(t) {
    return '<button class="todo" data-open="' + t.open + '"' + (t.id ? ' data-id="' + t.id + '"' : '') + '><b>' + t.title + '</b><small>' + t.who + '</small><div class="meta"><span class="' + (t.late ? 'late' : '') + '">' + t.due + '</span><span>' + t.act + '</span></div></button>';
  }
  function todosFor() {
    const db = S.load();
    const supply = orders().filter(function (o) { return S.actionsFor(db, o, actor()).length; }).slice(0, 3).map(function (o) {
      return { title: o.title, who: o.id + ' · ' + S.statusLabel(o), due: o.status === 'accept' ? '演示截止 今天 18:00 · 时限待定' : '供货待办', act: (S.actionsFor(db, o, actor())[0] || {}).label || '查看', open: 'order', id: o.id, late: o.status === 'accept' || o.status === 'customs_hold' };
    });
    if (end === 'pastor') return [
      { title: '组长申请', who: '周姊妹 · 执事申请中', due: '今天 17:00', act: '审批', open: 'team', late: true },
      { title: '代祷审核', who: '家人住院手术', due: '今天', act: '查看', open: 'prayer', id: 'w2' },
      { title: '转会审批', who: '陈弟兄 → 胡志明市恩泉堂', due: '明天 12:00', act: '面谈', open: 'transfers' },
      { title: '主日讲道确认', who: '本主日 · 林恩慈', due: '周六 18:00', act: '确认', open: 'events' }
    ].concat(supply);
    if (end === 'leader') return [
      { title: '入组申请', who: '何姊妹 · 转入面谈', due: '今天 19:00', act: '接待', open: 'members', late: true },
      { title: '本周聚会报名', who: '晨更小组 · 余 4 位', due: '周二 06:30', act: '查看', open: 'group', id: 'g1' },
      { title: '待关怀慕道友', who: '王阿姨 · 陪同中', due: '周四前', act: '跟进', open: 'seeker', id: 'sk2' },
      { title: '本组代祷', who: '求主医治祖母', due: '今晚晨更', act: '代祷', open: 'prayer', id: 'w3' }
    ];
    if (end === 'deacon') return [
      { title: '待签收货物', who: '在途或待签收供货单', due: '到货当日', act: '签收', open: 'receive', late: true },
      { title: '主日核销预约', who: 'NODE-SYD-0307 · 陈恩慈', due: '主日 12:00', act: '核销', open: 'scan' },
      { title: '恩典角领取', who: 'GRACE-BNE-2218', due: '门店开放时', act: '核销', open: 'scan' },
      { title: '破损 / 退换', who: 'SO-2603 蜂蜜', due: '处理中', act: '登记', open: 'order', id: 'SO-2603' }
    ];
    if (end === 'missionary') return C.seekers.filter(function (s) { return s.ms === state.msn && s.status !== '已落户'; }).map(function (s) {
      return { title: s.status, who: s.name + ' · ' + s.area, due: '本周跟进', act: '更新', open: 'seeker', id: s.id, late: s.status === '待牧师确认' };
    });
    if (end === 'origin') return supply.length ? supply : [{ title: '暂无待接单', who: '产地供货', due: '—', act: '查看', open: 'orders' }];
    if (end === 'merchant') return supply;
    if (end === 'platform') return C.auditQueue.filter(function (q) { return !state.auditDone[q.id]; }).map(function (q) {
      return { title: q.title, who: q.role + ' · ' + q.who, due: q.due, act: '审核', open: q.order ? 'order' : 'audit', id: q.order || '', late: q.due.indexOf('今天') === 0 };
    });
    if (end === 'elder') return [
      { title: '冲正待阅', who: '蜂蜜破损暂记 · SO-2603', due: '只读', act: '查看', open: 'journal' },
      { title: '津贴双人复核', who: '悉尼恩典堂 · 联署待定', due: '待定', act: '查看', open: 'allow' },
      { title: '结算待阅', who: '未满额不能结汇', due: '只读', act: '查看', open: 'settle' }
    ];
    return supply;
  }
  function deskHome() {
    const list = todosFor();
    let head = '<div class="block"><h3>今日待办</h3><p class="fine" style="padding-left:0">按待我处理、即将到期排列。每条只有一个动作。</p></div>';
    if (end === 'merchant') {
      const rows = orders();
      const n = function (st) { return rows.filter(function (o) { return o.status === st; }).length; };
      head = '<div class="seg"><button class="pill' + (state.shopRole === 'manager' ? ' on' : '') + '" data-shop-role="manager">店长</button><button class="pill' + (state.shopRole === 'clerk' ? ' on' : '') + '" data-shop-role="clerk">核销员</button></div>'
        + '<div class="kpis three"><div class="kpi"><span>待接单</span><b>' + n('accept') + '</b></div><div class="kpi"><span>待备货</span><b>' + n('prepare') + '</b></div><div class="kpi"><span>待核销</span><b>' + n('ready_verify') + '</b></div></div>'
        + '<div class="block"><button class="linebtn" data-open="settle">对账入口</button> <button class="linebtn" data-sheet="switch">切换门店</button></div>'
        + (state.shopRole === 'clerk' ? '<div class="block"><button class="goldbtn" data-open="scan">扫码核销</button></div>' : head);
    }
    if (end === 'deacon') head += '<div class="block"><button class="goldbtn" data-open="scan">扫码核销</button> <button class="linebtn" data-sheet="switch">切换牧区</button></div>';
    if (end === 'origin') head += '<div class="block"><button class="linebtn" data-sheet="switch">切换产地</button><p class="fine" style="padding-left:0">接单时限仍待定。下面的截止时间只是演示。</p></div>';
    if (end === 'missionary') head += '<p class="fine">统计只做内部参考，不与恩典或金钱挂钩。</p><div class="block"><button class="linebtn" data-sheet="switch">切换身份</button></div>';
    if (end === 'elder') head += '<p class="fine">长执只读。供货结汇是否联署，待定。</p>';
    const supplyLater = (end === 'pastor' || end === 'deacon') ? '<div class="block"><h3>供货与账本</h3></div>' + orderCards(orders().slice(0, 2)) : '';
    return head + list.map(todoCard).join('') + supplyLater + compliance();
  }

  function weekRail() {
    return '<div class="block"><h3>我的本周</h3></div><div class="week">' + C.week.map(function (w) {
      return '<button data-open="' + w.open + '"' + (w.oid ? ' data-id="' + w.oid + '"' : '') + '><b>' + w.title + '</b><small>' + w.sub + '</small></button>';
    }).join('') + '</div>';
  }
  function groupView(id) {
    const g = C.groups.find(function (x) { return x.id === id; }) || C.groups[0];
    const seg = state.groupSeg || 'feed';
    const joined = !!state.rsvp[g.id];
    const tabs = '<div class="seg"><button class="pill' + (seg === 'feed' ? ' on' : '') + '" data-group-seg="feed">动态</button><button class="pill' + (seg === 'events' ? ' on' : '') + '" data-group-seg="events">活动</button><button class="pill' + (seg === 'members' ? ' on' : '') + '" data-group-seg="members">成员</button></div>';
    let body = '';
    if (seg === 'feed') body = '<div class="block"><div class="row"><span><b>今晚一起为肢体祷告</b><small>林弟兄 · 今天</small></span></div><div class="row"><span><b>母亲复查结果平安</b><small>周姊妹 · 见证</small></span></div></div>';
    if (seg === 'events') body = '<div class="status-card"><h2>' + g.meet + '</h2><p>' + g.place + ' · 余 ' + g.seats + ' 位</p><button class="goldbtn" data-rsvp="' + g.id + '">' + (joined ? '退出报名' : '加入本周聚会') + '</button></div>';
    if (seg === 'members') body = '<div class="block">' + C.members.filter(function (m) { return m.group === g.name; }).map(function (m) { return '<div class="row"><img alt="" src="' + img(m.img) + '"><span><b>' + m.name + '</b><small>' + m.status + '</small></span></div>'; }).join('') + '</div>';
    return '<div class="block"><h3>' + g.name + '</h3><p class="fine" style="padding-left:0">' + g.lead + ' · ' + g.n + ' 人</p></div>' + tabs + body;
  }
  function noticeView() {
    return [1, 2, 3].map(function (lv) {
      const title = lv === 1 ? '一级 · 到货、领取、转会' : lv === 2 ? '二级 · 代祷与小组' : '三级 · 公告';
      return '<div class="block"><h3>' + title + '</h3>' + C.notices.filter(function (n) { return n.level === lv; }).map(function (n) {
        return '<button class="row" data-open="' + n.open + '"' + (n.oid ? ' data-id="' + n.oid + '"' : '') + '><span><b>' + n.title + '</b><small>' + n.sub + '</small></span></button>';
      }).join('') + '</div>';
    }).join('');
  }
  function findCode(code) {
    const db = S.load();
    let hit = null;
    (db.orders || []).forEach(function (o) {
      (o.lines || []).forEach(function (l) {
        if (l.code === code) hit = { order: o, line: l };
      });
    });
    return hit;
  }
  function scanView() {
    if (state.receipt) {
      const r = state.receipt;
      return '<div class="status-card"><span class="tag sage">核销回执</span><h2>' + S.esc(r.code) + '</h2><p>' + S.esc(r.who) + ' · ' + S.esc(r.title) + '</p><p>' + r.at + ' · ' + S.esc(r.by) + '</p><p class="fine">回执只证明这次领取或兑换，不涉及资金流转。</p><button class="linebtn" data-scan-reset>再核一笔</button></div>' + compliance();
    }
    if (state.scanHit) {
      const h = state.scanHit;
      return '<div class="status-card"><h2>待核销凭证</h2><p>' + S.esc(h.line.who) + '</p><p>' + S.esc(h.order.title) + ' · ' + h.order.id + '</p><p>' + S.esc(S.lineLabel(h.line.lineStatus)) + '</p></div>'
        + '<div class="code-card"><b>' + S.esc(h.line.code) + '</b><p class="fine">仅作领取凭证，不涉及资金流转。</p></div>'
        + '<div class="dock"><button class="goldbtn" data-scan-ok>确认核销</button></div>';
    }
    return '<div class="block"><h3>扫码核销</h3><p>输入会友领取码或兑换码，或点下面的演示码。</p><label class="field">领取码或兑换码<input data-scan-input value="' + S.esc(state.scanCode || '') + '" placeholder="NODE-SYD-0307"></label><button class="goldbtn" data-scan-find>查看凭证</button></div>'
      + '<div class="block"><button class="row" data-scan-demo="NODE-SYD-0307"><span><b>NODE-SYD-0307</b><small>主日领取 · 陈恩慈</small></span></button><button class="row" data-scan-demo="GRACE-BNE-2218"><span><b>GRACE-BNE-2218</b><small>恩典角兑换 · 陈恩慈</small></span></button></div>';
  }
  function journalView() {
    return '<div class="block"><h3>复式流水</h3><p class="fine" style="padding-left:0">只追加。冲正另记一笔，不改原记录。</p>' + C.journal.map(function (j) {
      const open = j.link && j.link.indexOf('SO-') === 0 ? 'order' : j.link;
      return '<button class="row" data-open="' + open + '"' + (open === 'order' ? ' data-id="' + j.link + '"' : '') + '><span><b>' + j.title + '</b><small>' + j.date + ' · 借 ' + j.debit + ' · 贷 ' + j.credit + (j.reverse ? ' · 冲正' : '') + '</small></span><b class="price">' + j.amt + '</b></button>';
    }).join('') + '</div>' + compliance();
  }
  function auditView() {
    const q = C.auditQueue.find(function (x) { return x.id === state.auditId; }) || C.auditQueue[0];
    const done = state.auditDone[q.id];
    return '<div class="audit"><div class="queue block" style="padding:0"><h3>待审队列</h3>' + C.auditQueue.map(function (item) {
      return '<button class="row" data-audit="' + item.id + '"><span><b>' + item.title + '</b><small>' + item.role + ' · ' + item.who + ' · ' + item.due + '</small></span><span class="tag">' + (state.auditDone[item.id] || '待审') + '</span></button>';
    }).join('') + '</div><div class="status-card"><h2>' + q.title + '</h2><p>' + q.who + '</p><p>' + q.due + '</p>'
      + (done ? '<p>已处理：' + done + '</p>' : '<button class="goldbtn" data-audit-ok>通过</button> <button class="linebtn" data-audit-no>驳回</button>')
      + '</div></div><div class="block log"><h3>操作日志</h3>' + C.opLog.map(function (l) {
        return '<div><b>' + l.who + '</b> · ' + l.at + '<br>来源 ' + l.src + ' · 原因 ' + l.reason + '<br>' + l.change + '</div>';
      }).join('') + '<p class="fine" style="padding-left:0">日志只读。</p></div>';
  }
  function aiView() {
    const step = state.aiStep || '';
    let guide = '<p>选一件现在想做的事。我按步骤陪你，不代替牧师。</p>';
    if (step === 'pray') guide = '<p>第一步：安静一分钟。第二步：把一件具体的事告诉神。第三步：若仍不安，去找真人牧师或组长。</p>';
    if (step === 'heavy') guide = '<p>我听见你现在很沉重。请先联系身边可信的人。若你有立即的危险，请立刻寻求当地紧急帮助，并告诉真人牧师或组长。</p><button class="goldbtn" data-open="chat" data-id="lin2">转给真人牧师</button>';
    if (step === 'money') guide = '<p>奉献和付款要由你自己决定。我不能替你做奉献或付款决定。</p>';
    return '<div class="badge-ai">AI 陪伴，非真人牧师</div>'
      + '<div class="block"><div class="seg"><button class="pill" data-ai="pray">我想安静祷告</button><button class="pill" data-ai="heavy">我心里很沉重</button><button class="pill" data-ai="money">我该奉献多少</button></div>' + guide + '</div>'
      + '<div class="human"><button class="goldbtn" style="width:100%" data-open="chat" data-id="lin2">找真人牧师</button><button class="linebtn" style="width:100%;margin-top:8px" data-open="chat" data-id="lin">找组长</button></div>';
  }

  function render(item) {
    if (end === 'believer') return believer(item);
    return desk(item);
  }

  const tabs = {
    believer: [
      { id: 'fellow', label: '团契', icon: 'people', root: 'fellow', title: '团契', hero: false },
      { id: 'parish', label: '牧区', icon: 'home', root: 'parish', title: '牧区' },
      { id: 'food', label: '灵粮', icon: 'book', root: 'food', title: '灵粮' },
      { id: 'giving', label: '奉献', icon: 'heart', root: 'giving', title: '奉献' },
      { id: 'me', label: '我的', icon: 'me', root: 'me', title: '我的' }
    ],
    pastor: deskTabs('待办', '会友', '转会', '公示', ['home', 'members', 'transfers', 'public'], ['home', 'people', 'route', 'coin']),
    leader: deskTabs('待办', '会友', '活动', '代祷', ['home', 'members', 'events', 'prayers'], ['home', 'people', 'book', 'pray']),
    deacon: deskTabs('待办', '核销', '恩典角', '签收', ['home', 'scan', 'corner', 'receive'], ['home', 'scan', 'coin', 'box']),
    platform: deskTabs('待办', '审核', '供货', '公示', ['home', 'audit', 'orders', 'public'], ['home', 'book', 'box', 'coin']),
    origin: deskTabs('待办', '供货', '对账', '待定', ['home', 'orders', 'settle', 'openq'], ['home', 'box', 'coin', 'book']),
    merchant: deskTabs('待办', '供货', '核销', '对账', ['home', 'orders', 'scan', 'settle'], ['home', 'box', 'scan', 'coin']),
    elder: deskTabs('待办', '公示', '津贴', '结算', ['home', 'public', 'allow', 'settle'], ['home', 'coin', 'people', 'book']),
    missionary: deskTabs('待办', '慕道', '陪同', '统计', ['home', 'seekers', 'seekers', 'kpi'], ['home', 'route', 'people', 'chart'])
  };

  function deskTabs(a, b, c, d, roots, icons) {
    return [
      { id: 't0', label: a, icon: icons[0], root: roots[0], title: a, hero: false },
      { id: 't1', label: b, icon: icons[1], root: roots[1], title: b },
      { id: 't2', label: c, icon: icons[2], root: roots[2], title: c },
      { id: 't3', label: d, icon: icons[3], root: roots[3], title: d },
      { id: 'more', label: '更多', icon: 'more', root: 'more', title: '更多' }
    ];
  }

  const TITLES = {
    order: '供货单', chat: '消息', person: '肢体', prayer: '代祷', parish: '牧区', bible: '圣经', live: '直播',
    wallet: '圣约钱包', ledger: '恩典账本', supply: '认领履约', grace: '恩典角', aftersale: '售后', wall: '代祷墙',
    members: '会友', settle: '对账', openq: '待定', seekers: '慕道友', seeker: '慕道友', goods: '宣教好物', orders: '供货单',
    contacts: '通讯录', public: '公示账本', transfer: '转会', transfers: '转会审批', membership: '会籍', sound: '音景',
    personal: '个人祷告', courses: '课程', course: '课程', library: '资料库', plans: '读经计划', requests: '新的朋友',
    pastors: '牧师名录', settings: '设置', confirm: '需求确认', special: '专项奉献', tours: '宣教行程', life: '生命礼仪',
    vaults: '金库', mission: '宣教', claims: '我的认领', compose: '发布代祷', visits: '探访授权', events: '活动',
    calendar: '节期日历', disputes: '牧区争议', rules: '会籍规则', allow: '牧养津贴', audit: '平台审核', cs: '客服工单',
    notice: '公告', money: '奉献', report: '透明报告', media: '资料库', groups: '小组', boxes: '整箱', returns: '退换',
    team: '同工', props: '认领提案', 'parish-info': '牧区资料', 'msn-profile': '宣教士资料', kpi: '内部统计',
    'prayers-mine': '我的代祷', apply: '开设牧区', ai: 'AI 牧者', prayers: '代祷',
    room: '直播间', onchain: '链上数据', group: '小组', notices: '通知', scan: '扫码核销', journal: '复式流水'
  };

  function openNamed(name, id) {
    if (name === 'seekers' && end === 'missionary' && NativeApp.current() && NativeApp.current().name === 'seekers' && !id) {
      NativeApp.refresh();
      return;
    }
    NativeApp.push({ detail: true, name: name, id: id, title: TITLES[name] || '详情', tab: NativeApp.current().tab });
  }

  function ask(action, orderId, needs) {
    if (!needs) {
      NativeApp.confirm({ verb: '处理', body: '确认后会推进这张供货单的状态。', undo: '演示记录会留下，本页不能撤销。', onYes: function () { run(action, { orderId: orderId }); } });
      return;
    }
    const fields = {
      note: '<label class="field">说明<textarea name="note" rows="3">演示说明</textarea></label>',
      tracking: '<label class="field">运单号<input name="tracking" value="DEMO-TRACK"></label>',
      code: '<label class="field">领取码或兑换码<input name="code" placeholder="NODE-SYD-0307"></label>',
      aftersale: '<label class="field">类型<select name="type"><option value="exchange">退换</option><option value="resend">补发</option><option value="partial">部分到货</option></select></label><label class="field">数量<input name="qty" type="number" value="1"></label><label class="field">说明<textarea name="note">花色不符或破损</textarea></label><p class="fine">终裁规则待定。</p>',
      damage: '<p>模拟上传照片</p><button class="linebtn" data-toast="已附上演示照片">选择照片</button><label class="field"><span><input type="checkbox" name="wet" checked> 外箱受潮</span></label><label class="field"><span><input type="checkbox" name="broke"> 内件破损</span></label><label class="field">破损数量<input name="qty" type="number" value="1"></label><label class="field">情况<textarea name="note">签收破损。责任待定。</textarea></label>',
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

  let audioCtx = null;
  function toggleSound() {
    state.soundOn = !state.soundOn;
    save();
    if (state.soundOn) {
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = 392;
        g.gain.value = 0.03;
        o.connect(g); g.connect(audioCtx.destination);
        o.start();
        setTimeout(function () { o.stop(); }, 900);
      } catch (e) {}
      NativeApp.toast('音景 · 竖琴微光');
    } else NativeApp.toast('音景 · 静音');
    NativeApp.refresh();
  }

  document.body.addEventListener('click', function (e) {
    const chip = e.target.closest('[data-chip]');
    if (chip) { state[chip.dataset.chipkey || 'chip'] = chip.dataset.chip; NativeApp.refresh(); return; }
    const fellow = e.target.closest('[data-fellow]');
    if (fellow) {
      NativeApp.hideToast();
      state.fellow = fellow.dataset.fellow;
      state.chip = 'all';
      NativeApp.refresh();
      const sc = document.querySelector('.screen:last-child .scroll');
      if (sc) sc.scrollTop = 0;
      syncFellowChrome();
      return;
    }
    const pview = e.target.closest('[data-parish-view]');
    if (pview) { state.parishView = pview.dataset.parishView; NativeApp.refresh(); return; }
    const theme = e.target.closest('[data-bible-theme]');
    if (theme) { state.bibleTheme = theme.dataset.bibleTheme; NativeApp.refresh(); return; }
    if (e.target.closest('[data-bible-read]')) { toggleBibleRead(); return; }
    if (e.target.closest('[data-bible-rate]')) {
      state.bibleRate = state.bibleRate >= 1.2 ? 0.8 : +(state.bibleRate + 0.2).toFixed(1);
      NativeApp.refresh();
      return;
    }
    const wtab = e.target.closest('[data-wallet-tab]');
    if (wtab) { state.walletTab = wtab.dataset.walletTab; NativeApp.refresh(); return; }
    if (e.target.closest('[data-wallet-create]')) { state.walletReady = true; NativeApp.toast('已创建演示钱包'); NativeApp.refresh(); return; }
    if (e.target.closest('[data-oc-read]')) { loadOnchain(); return; }
    if (e.target.closest('[data-room-amen]')) {
      state.roomAmens += 1;
      state.roomFeed = (state.roomFeed || []).concat([{ who: '我', text: '阿们' }]);
      NativeApp.refresh();
      return;
    }
    if (e.target.closest('[data-room-req]')) {
      NativeApp.sheet('<h2>递交代祷</h2><label class="field">代祷事项<textarea rows="3">求主赐平安。</textarea></label><button class="goldbtn" style="width:100%" data-room-send>递交</button>', function (sheet) {
        sheet.querySelector('[data-room-send]').onclick = function () {
          const text = sheet.querySelector('textarea').value.trim() || '求主赐平安。';
          state.roomFeed = (state.roomFeed || []).concat([{ who: '我', text: text }]);
          NativeApp.closeSheet();
          NativeApp.refresh();
        };
      });
      return;
    }
    const open = e.target.closest('[data-open]');
    if (open) { openNamed(open.dataset.open, open.dataset.id); return; }
    if (e.target.closest('[data-pray]')) {
      state.prayerDone = true; save(); NativeApp.toast('今日祷告已记下（演示）'); NativeApp.refresh(); return;
    }
    if (e.target.closest('[data-sound]')) { toggleSound(); return; }
    const reason = e.target.closest('[data-reason]');
    if (reason) { state.transfer.reason = reason.dataset.reason; save(); NativeApp.refresh(); return; }
    const to = e.target.closest('[data-to]');
    if (to) { state.transfer.to = to.dataset.to; save(); NativeApp.refresh(); return; }
    if (e.target.closest('[data-consent]')) { state.transfer.consent = e.target.closest('[data-consent]').checked; save(); return; }
    if (e.target.closest('[data-transfer]')) {
      const t = state.transfer;
      if (!t.reason || !t.to || !t.consent) { NativeApp.toast('请选择原因、牧区并勾选本人同意'); return; }
      NativeApp.confirm({ verb: '提交转会', body: '申请会交给原牧师。交接单只有两位牧师能看。', undo: '提交后要等牧师处理，本页不能撤回。', onYes: function () { NativeApp.toast('已交给原牧师（演示）'); } });
      return;
    }
    const toastBtn = e.target.closest('[data-toast]');
    if (toastBtn) { NativeApp.toast(toastBtn.dataset.toast); return; }
    const act = e.target.closest('[data-act]');
    if (act) { ask(act.dataset.act, act.dataset.order, act.dataset.needs); return; }
    const care = e.target.closest('[data-care]');
    if (care) { state.care[care.dataset.care] = true; save(); NativeApp.toast('已记下关怀（演示）'); NativeApp.refresh(); return; }
    const rsvp = e.target.closest('[data-rsvp]');
    if (rsvp) {
      const key = rsvp.dataset.rsvp;
      NativeApp.confirm({ verb: state.rsvp[key] ? '退出报名' : '报名', body: state.rsvp[key] ? '退出后不再保留这次座位。' : '报名后为你留一个座位。', undo: '可以再改。', onYes: function () { state.rsvp[key] = !state.rsvp[key]; save(); NativeApp.refresh(); } });
      return;
    }
    const gseg = e.target.closest('[data-group-seg]');
    if (gseg) { state.groupSeg = gseg.dataset.groupSeg; NativeApp.refresh(); return; }
    const roleBtn = e.target.closest('[data-shop-role]');
    if (roleBtn) { state.shopRole = roleBtn.dataset.shopRole; save(); NativeApp.refresh(); return; }
    const phase = e.target.closest('[data-phase]');
    if (phase) { state.listPhase = phase.dataset.phase; NativeApp.toast(phase.dataset.phase === 'ready' ? '已回到列表' : '已切换预览'); NativeApp.refresh(); return; }
    if (e.target.closest('[data-retry]')) { state.listPhase = 'ready'; NativeApp.refresh(); return; }
    const demo = e.target.closest('[data-scan-demo]');
    if (demo) { state.scanCode = demo.dataset.scanDemo; state.scanHit = findCode(state.scanCode); state.receipt = null; NativeApp.refresh(); return; }
    if (e.target.closest('[data-scan-find]')) {
      const input = document.querySelector('[data-scan-input]');
      state.scanCode = input ? input.value.trim() : '';
      state.scanHit = findCode(state.scanCode);
      if (!state.scanHit) NativeApp.toast('没有找到这个码');
      NativeApp.refresh();
      return;
    }
    if (e.target.closest('[data-scan-ok]')) {
      const hit = state.scanHit;
      NativeApp.confirm({ verb: '核销', body: '核销后这张凭证记为已领取或已兑换。', undo: '演示核销不能在本页撤销。', onYes: function () {
        const db = S.load();
        const order = S.orderById(db, hit.order.id);
        const action = order.status === 'ready_verify' ? 'verify' : 'redeem';
        const res = S.apply(db, actor(), action, { orderId: order.id, code: hit.line.code });
        if (!res.ok) { NativeApp.toast(res.error); return; }
        S.save(db);
        state.receipt = { code: hit.line.code, who: hit.line.who, title: hit.order.title, at: '刚刚', by: actor().name };
        state.scanHit = null;
        NativeApp.refresh();
      } });
      return;
    }
    if (e.target.closest('[data-scan-reset]')) { state.receipt = null; state.scanCode = ''; NativeApp.refresh(); return; }
    const audit = e.target.closest('[data-audit]');
    if (audit) { state.auditId = audit.dataset.audit; NativeApp.refresh(); return; }
    if (e.target.closest('[data-audit-ok]')) {
      NativeApp.confirm({ verb: '通过', body: '通过后这条申请离开待审队列。', undo: '日志会留下，不能改写。', onYes: function () {
        state.auditDone[state.auditId] = '已通过';
        C.opLog.unshift({ who: '平台运营', at: '刚刚', src: '审核', reason: '材料齐全', change: state.auditId + ' 待审 → 已通过' });
        NativeApp.refresh();
      } });
      return;
    }
    if (e.target.closest('[data-audit-no]')) {
      NativeApp.sheet('<h2>确认驳回？</h2><p>驳回必须填写原因。申请会退回给提交人。</p><label class="field">原因<textarea data-reject-reason rows="3" placeholder="请写明驳回原因"></textarea></label><div class="acts"><button class="linebtn" data-sheet-back>返回</button><button class="goldbtn" data-reject-go>驳回</button></div>', function (sheet) {
        sheet.querySelector('[data-sheet-back]').onclick = function () { NativeApp.closeSheet(); };
        sheet.querySelector('[data-reject-go]').onclick = function () {
          const reason = (sheet.querySelector('[data-reject-reason]').value || '').trim();
          if (!reason) { NativeApp.toast('请填写驳回原因'); return; }
          state.auditDone[state.auditId] = '已驳回';
          C.opLog.unshift({ who: '平台运营', at: '刚刚', src: '审核', reason: reason, change: state.auditId + ' 待审 → 已驳回' });
          NativeApp.closeSheet();
          NativeApp.refresh();
        };
      });
      return;
    }
    const ai = e.target.closest('[data-ai]');
    if (ai) { state.aiStep = ai.dataset.ai; NativeApp.refresh(); return; }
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
        : end === 'missionary' ? [['ms1', '苏约书亚 · 正式差派'], ['ms2', '黎氏恩 · 拓荒同工']]
        : [];
      NativeApp.sheet('<h2>切换</h2>' + opts.map(function (o) { return '<button class="row" data-pick="' + o[0] + '"><span><b>' + o[1] + '</b></span></button>'; }).join(''), function (sheet) {
        sheet.querySelectorAll('[data-pick]').forEach(function (b) {
          b.onclick = function () {
            const v = b.dataset.pick;
            if (end === 'merchant') state.shop = v;
            if (end === 'origin') state.origin = v;
            if (end === 'deacon') state.deacon = v;
            if (end === 'missionary') state.msn = v;
            save();
            NativeApp.closeSheet();
            NativeApp.refresh();
            NativeApp.toast('已切换');
          };
        });
      });
    }
  });

  let speakTimer = null;
  function toggleBibleRead() {
    if (!('speechSynthesis' in window)) { NativeApp.toast('这台设备不能朗读'); return; }
    if (state.bibleReading) {
      speechSynthesis.cancel();
      state.bibleReading = false;
      NativeApp.refresh();
      return;
    }
    const cur = NativeApp.current();
    const b = C.bible.find(function (x) { return x.id === (cur && cur.id); }) || C.bible[0];
    const u = new SpeechSynthesisUtterance((b.verses || [b.line]).join(''));
    u.lang = 'zh-CN';
    u.rate = state.bibleRate || 0.9;
    u.onend = function () { state.bibleReading = false; NativeApp.refresh(); };
    state.bibleReading = true;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    NativeApp.refresh();
  }

  function decodeAbiString(hex) {
    if (!hex || hex === '0x') return '';
    const h = hex.slice(2);
    const off = parseInt(h.slice(0, 64), 16) * 2;
    const ln = parseInt(h.slice(off, off + 64), 16);
    const raw = h.slice(off + 64, off + 64 + ln * 2);
    try { return decodeURIComponent(raw.replace(/../g, '%$&')); } catch (e) { return ''; }
  }

  async function loadOnchain() {
    state.ocLive = { status: '正在读取公开节点' };
    NativeApp.refresh();
    const C0 = C.onchain;
    for (let i = 0; i < C0.rpcs.length; i++) {
      try {
        const rpc = C0.rpcs[i];
        const call = function (method, params) {
          return fetch(rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params }) }).then(function (r) { return r.json(); });
        };
        const block = await call('eth_blockNumber', []);
        const name = await call('eth_call', [{ to: C0.address, data: '0x06fdde03' }, 'latest']);
        if (!block.result) throw new Error('no block');
        state.ocLive = { status: '已从公开节点读取', block: String(parseInt(block.result, 16)), name: decodeAbiString(name.result) || C0.name };
        NativeApp.refresh();
        return;
      } catch (e) {}
    }
    state.ocLive = { status: '公开节点暂时读不到，合约信息仍可查看' };
    NativeApp.refresh();
  }

  let roomTimer = null;
  function bindRoom() {
    const dm = document.getElementById('danmaku');
    clearInterval(roomTimer);
    if (!dm) return;
    if (dm.dataset.bound === '1') return;
    dm.dataset.bound = '1';
    const lanes = [null, null, null];
    const speed = 72;
    const gap = 36;
    let k = 0;
    let nextLane = 0;
    function laneReady(lane, box) {
      const prev = lanes[lane];
      if (!prev || !prev.isConnected) return true;
      return prev.getBoundingClientRect().right <= box.right - gap;
    }
    const spawn = function () {
      if (!document.body.contains(dm)) { clearInterval(roomTimer); return; }
      const box = dm.getBoundingClientRect();
      let lane = -1;
      for (let i = 0; i < lanes.length; i++) {
        const candidate = (nextLane + i) % lanes.length;
        if (laneReady(candidate, box)) { lane = candidate; break; }
      }
      if (lane < 0) return;
      const d = C.danmaku[k++ % C.danmaku.length];
      const el = document.createElement('span');
      el.className = 'dm';
      el.textContent = d.who + '：' + d.text;
      el.style.top = (lane * 28) + 'px';
      dm.appendChild(el);
      const width = el.getBoundingClientRect().width;
      const duration = (box.width + width) / speed;
      el.style.animationDuration = duration + 's';
      lanes[lane] = el;
      nextLane = (lane + 1) % lanes.length;
      setTimeout(function () { el.remove(); }, duration * 1000 + 240);
    };
    spawn();
    roomTimer = setInterval(spawn, 280);
  }

  function syncFellowChrome() {
    if (end !== 'believer') return;
    const cur = NativeApp.current();
    if (!cur || cur.detail || cur.name !== 'fellow') return;
    const top = document.querySelector('.screen:last-child .top');
    const h1 = top && top.querySelector('h1');
    if (!top) return;
    const seg = state.fellow || 'msg';
    if (seg === 'msg') {
      top.classList.remove('over');
      if (h1) h1.textContent = '团契';
    } else {
      top.classList.remove('over');
      if (h1) h1.textContent = seg === 'wall' ? '代祷墙' : '通讯录';
    }
    placeCity();
  }

  window.StudioAfterPaint = function () {
    bindRoom();
    syncFellowChrome();
    const cur = NativeApp.current();
    if (cur && cur.name === 'onchain' && !(state.ocLive && state.ocLive.status && state.ocLive.status !== '尚未读取')) loadOnchain();
  };

  function placeCity() {
    if (end !== 'believer') return;
    const cur = NativeApp.current();
    const screen = document.querySelector('.screen:last-child');
    if (!screen) return;
    if (!cur || cur.detail || cur.name !== 'fellow' || (state.fellow && state.fellow !== 'msg')) {
      screen.querySelectorAll('.city').forEach(function (n) { n.remove(); });
      return;
    }
    const top = screen.querySelector('.top.over .top-right');
    if (!top) return;
    const existing = top.querySelector('.city span');
    if (existing) {
      if (existing.textContent !== state.city) existing.textContent = state.city;
      return;
    }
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
    placeCity();
    NativeApp.toast('已切换到' + state.city);
  });
  const stage = document.querySelector('.stage');
  if (stage) new MutationObserver(placeCity).observe(stage, { childList: true, subtree: true });

  NativeApp.start({ tabs: tabs[end] || tabs.believer, render: render });
  placeCity();
})();
