/* 各端能看到的模块。权限按牧区后台 v7 定稿后的矩阵摘出，供设计审阅。 */
(function (root) {
  const view = 'view', edit = 'edit';
  const P = {
    pastor: {
      dash: view, parish: edit, members: edit, groups: edit, events: edit, prayers: edit, courses: edit, media: edit, notice: edit, settings: edit, money: edit, report: edit,
      seek: edit, visit: edit, transfer: edit, msn: view, kpi: view, dispute: edit, rules: view, cal: edit,
      team: edit, props: view, claims: edit, boxes: view, dist: view, corner: view, returns: view,
      ledger: view, alloc: view, allow: view, gsettle: view, supply: view
    },
    leader: {
      dash: view, parish: view, members: edit, groups: edit, events: edit, prayers: edit, courses: edit, media: edit, notice: edit, settings: view, report: view,
      seek: edit, rules: view, cal: view, team: view, props: view, claims: view, dist: view,
      ledger: view, alloc: view, allow: view, supply: view
    },
    deacon: {
      dash: view, parish: view, notice: view, report: view, rules: view, cal: view,
      team: view, props: view, claims: edit, boxes: edit, dist: edit, corner: edit, returns: edit, cs: view,
      ledger: view, gsettle: view, supply: edit
    },
    platform: {
      dash: view, parish: edit, members: edit, groups: edit, events: edit, prayers: edit, courses: edit, media: edit, notice: edit, settings: edit, money: edit, report: edit, audit: edit,
      seek: view, visit: view, transfer: view, msn: edit, kpi: view, dispute: edit, rules: edit, cal: edit,
      team: edit, props: edit, claims: view, boxes: view, dist: view, corner: view, returns: view, cs: edit,
      ledger: edit, alloc: edit, allow: edit, gsettle: edit, supply: edit
    },
    origin: {
      dash: view, parish: view, notice: view, money: view, report: view, rules: view, cal: edit,
      team: view, props: edit, claims: edit, boxes: edit, returns: view,
      ledger: view, gsettle: view, supply: edit
    },
    elder: {
      dash: view, money: view, report: view, props: view, corner: view, cal: view,
      ledger: view, alloc: view, allow: view, gsettle: view, supply: view
    },
    missionary: {
      dash: view, seek: edit, msn: edit, kpi: view, dispute: view, rules: view, cal: view
    },
    merchant: {
      shop: edit, goods: edit, supply: edit, verify: edit, bill: edit, openq: view
    }
  };

  const MEMBERS = [
    { id: 'm01', name: '示例 · 陈恩慈', group: '晨更小组', status: '活跃', grace: '745 GRC', note: '悉尼会友。认领与恩典角兑换见信徒 App。' },
    { id: 'm02', name: '示例 · 林弟兄', group: '晨更小组', status: '活跃 · 组长', grace: '42 圣爱果', note: '本组组长。' },
    { id: 'm05', name: '示例 · 许姊妹', group: '青年小组', status: '活跃 · 执事', grace: '31 圣爱果', note: '兼牧区执事：签收、主日核销、恩典角。' },
    { id: 'm07', name: '示例 · 刘弟兄', group: '青年小组', status: '新朋友', grace: '2 圣爱果', note: '待编入稳定关怀。' }
  ];
  const GROUPS = [
    { id: 'sg1', name: '晨更小组', lead: '示例 · 林弟兄', meet: '周二、周四 06:30 · 线上', n: '7 人' },
    { id: 'sg2', name: '青年小组', lead: '示例 · 许姊妹', meet: '周五 19:30 · 副堂', n: '7 人' },
    { id: 'sg3', name: '姊妹祷告会', lead: '示例 · 周姊妹', meet: '周三 10:00', n: '8 人' }
  ];
  const EVENTS = [
    { id: 'e1', name: '线上晨更 · 诗篇 23', when: '12/08 06:30', status: '报名中' },
    { id: 'e2', name: '全球联祷直播祷告日', when: '12/04 20:00', status: '已结束' },
    { id: 'e3', name: '圣诞音乐会 · 以马内利', when: '12/20 19:00', status: '筹备中' }
  ];
  const PRAYERS = [
    { id: 'pr1', name: '为孩子的学业与品格祷告', who: '示例 · 陈恩慈', status: '已发布' },
    { id: 'pr2', name: '为产地采收保守', who: '示例牧者 阮文恩', status: '待审核' }
  ];
  const SEEK = [
    { id: 'sk1', name: '示例 · Ethan 刘', area: '悉尼 Ultimo', status: '待确认交接', by: '注册宣教士' },
    { id: 'sk2', name: '示例 · 王阿姨', area: '悉尼 Chatswood', status: '陪同中', by: '注册宣教士' },
    { id: 'sk5', name: '示例 · Minh', area: '胡志明市第七郡', status: '待确认交接', by: '注册宣教士' }
  ];
  const ALLOW = [
    { id: 'a1', name: '悉尼恩典堂 · 2026-11', status: '已发放', note: '平台已核对，长执已联署。' },
    { id: 'a2', name: '新加坡河畔福音堂 · 2026-11', status: '待长执联署', note: '平台已核对。牧养津贴的两步确认沿用 v6，不是供货结汇。' }
  ];

  function rowsOf(id, end) {
    if (id === 'members') return end === 'leader' ? MEMBERS.filter(function (m) { return m.group === '晨更小组'; }) : MEMBERS;
    if (id === 'groups') return end === 'leader' ? GROUPS.filter(function (g) { return g.id === 'sg1'; }) : GROUPS;
    if (id === 'events') return EVENTS;
    if (id === 'prayers') return PRAYERS;
    if (id === 'seek') return end === 'missionary' ? SEEK : SEEK.filter(function (s) { return s.area.indexOf('悉尼') >= 0; });
    if (id === 'allow') return ALLOW;
    return null;
  }

  const MODULES = [
    { id: 'dash', group: '总览', label: '仪表盘' },
    { id: 'parish', group: '牧养', label: '牧区资料' },
    { id: 'members', group: '牧养', label: '会友' },
    { id: 'groups', group: '牧养', label: '小组' },
    { id: 'events', group: '事工', label: '活动' },
    { id: 'prayers', group: '事工', label: '代祷' },
    { id: 'courses', group: '事工', label: '课程与辅导' },
    { id: 'media', group: '事工', label: '资料库' },
    { id: 'cal', group: '事工', label: '节期日历' },
    { id: 'notice', group: '事工', label: '公告' },
    { id: 'seek', group: '牧区生态', label: '慕道友派发' },
    { id: 'visit', group: '牧区生态', label: '探访授权' },
    { id: 'transfer', group: '牧区生态', label: '转会' },
    { id: 'msn', group: '牧区生态', label: '宣教士名册' },
    { id: 'kpi', group: '牧区生态', label: '宣教统计（内部）' },
    { id: 'dispute', group: '牧区生态', label: '牧区争议' },
    { id: 'rules', group: '牧区生态', label: '会籍与边界' },
    { id: 'team', group: '宣教好物', label: '同工与申请' },
    { id: 'props', group: '宣教好物', label: '认领提案' },
    { id: 'claims', group: '宣教好物', label: '节点认领' },
    { id: 'boxes', group: '宣教好物', label: '整箱发运' },
    { id: 'dist', group: '宣教好物', label: '主日分发' },
    { id: 'corner', group: '宣教好物', label: '恩典角' },
    { id: 'returns', group: '宣教好物', label: '退换' },
    { id: 'supply', group: '厂商供货', label: '供货单' },
    { id: 'ledger', group: '账本', label: '公示账本' },
    { id: 'alloc', group: '账本', label: '五项科目' },
    { id: 'allow', group: '账本', label: '牧养津贴' },
    { id: 'gsettle', group: '账本', label: '恩典角结算' },
    { id: 'money', group: '账本', label: '奉献与收银台' },
    { id: 'report', group: '账本', label: '透明报告' },
    { id: 'audit', group: '平台', label: '牧师认证审核' },
    { id: 'cs', group: '平台', label: '客服工单' },
    { id: 'settings', group: '系统', label: '设置与权限' },
    { id: 'shop', group: '店铺', label: '店铺资料' },
    { id: 'goods', group: '店铺', label: '供货商品' },
    { id: 'verify', group: '履约', label: '分发节点核销' },
    { id: 'bill', group: '履约', label: '对账' },
    { id: 'openq', group: '说明', label: '待定事项' }
  ];

  root.ENDS_CATALOG = { P: P, MODULES: MODULES, rowsOf: rowsOf, MEMBERS: MEMBERS, GROUPS: GROUPS, EVENTS: EVENTS, PRAYERS: PRAYERS, SEEK: SEEK, ALLOW: ALLOW };
})(window);
