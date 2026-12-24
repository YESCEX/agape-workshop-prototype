/* 新版 App 使用的演示内容。人名、牧区、代祷和供货单与现有原型一致。 */
window.STUDIO_CONTENT = {
  city: '悉尼',
  people: [
    { id: 'me', name: '陈恩慈', img: 'av-me', role: '平信徒', church: '悉尼恩典堂', gender: 'f' },
    { id: 'lin2', name: '林恩慈', img: 'av-lin2', role: '主任牧师', church: '悉尼恩典堂', gender: 'f', pastor: true },
    { id: 'lin', name: '林弟兄', img: 'av-lin', role: '组长', church: '悉尼恩典堂', gender: 'm' },
    { id: 'xu', name: '许姊妹', img: 'av-xu', role: '执事', church: '悉尼恩典堂', gender: 'f' },
    { id: 'zhou', name: '周姊妹', img: 'av-zhou', role: '会友', church: '广州某团契', gender: 'f' },
    { id: 'liu', name: '刘弟兄', img: 'av-liu', role: '会友', church: '温哥华某华人教会', gender: 'm' },
    { id: 'chen', name: '陈弟兄', img: 'av-chen', role: '会友', church: '上海某团契', gender: 'm' },
    { id: 'he', name: '何姊妹', img: 'av-he', role: '会友', church: '多伦多恩典华人团契', gender: 'f' },
    { id: 'wang', name: '王以琳', img: 'av-wang', role: '认证牧者', church: '新加坡河畔福音堂', gender: 'f', pastor: true },
    { id: 'zhao', name: '赵守望', img: 'av-zhao', role: '认证牧者', church: '多伦多恩典华人团契', gender: 'm', pastor: true },
    { id: 'nguyen', name: '阮文恩', img: 'av-nguyen', role: '认证牧者', church: '邦美蜀西原教会', gender: 'm', pastor: true },
    { id: 'tran', name: '陈以诺', img: 'av-tran', role: '认证牧者', church: '胡志明市恩泉堂', gender: 'm', pastor: true },
    { id: 'msn', name: '苏约书亚', img: 'av-msn', role: '宣教士', church: '新加坡河畔福音堂差派', gender: 'm' },
    { id: 'pio', name: '黎氏恩', img: 'av-pio', role: '拓荒同工', church: '挂靠恩泉堂', gender: 'f' },
    { id: 'zhao-elder', name: '张长老', img: 'av-zhao', role: '长执', church: '悉尼恩典堂', gender: 'm' },
    { id: 'support', name: '平台客服', img: 'av-support', role: '客服', church: '圣爱工坊', gender: 'f' },
    { id: 'ai', name: 'AI 牧者', img: 'av-ai', role: 'AI 陪伴，非真人牧师', church: '圣爱工坊', gender: 'x' }
  ],
  friends: ['lin', 'zhou', 'wang', 'chen', 'xu'],
  requestsIn: [
    { id: 'ri1', who: 'he', text: '扫码 · 今天 09:12' },
    { id: 'ri2', who: 'zhao', text: '牧区群成员 · 昨天' }
  ],
  threads: [
    { id: 'support', text: '欢迎来到圣爱工坊，有任何问题都可以留言（示例）', time: '昨天', unread: 0 },
    { id: 'lin', text: '今晚晨更小组一起为你祷告，阿们。', time: '10:24', unread: 2 },
    { id: 'wang', text: '平安。周日代祷直播我会为主领。', time: '昨天', unread: 0 },
    { id: 'zhou', text: '谢谢你为我妈妈代祷！', time: '周三', unread: 0 },
    { id: 'xu', text: '求主医治祖母，让她在病中仍有平安。', time: '周一', unread: 0 }
  ],
  chats: {
    lin: [
      { who: 'them', text: '平安！看到你在广场发的代祷了。', time: '10:18' },
      { who: 'them', text: '我们小组今晚一起记念，愿主赐下平安。', time: '10:19' },
      { who: 'me', text: '谢谢林弟兄，心里很得安慰。', time: '10:21' },
      { who: 'them', text: '今晚晨更小组一起为你祷告，阿们。', time: '10:24' }
    ],
    wang: [
      { who: 'me', text: '王牧者平安，想请教小组带领的事。', time: '昨天 19:02' },
      { who: 'them', text: '平安。周日代祷直播我会为主领，欢迎递上代祷事项。', time: '昨天 19:10' }
    ],
    zhou: [{ who: 'them', text: '谢谢你为我妈妈代祷！', time: '周三 21:00' }],
    xu: [{ who: 'them', text: '求主医治祖母，让她在病中仍有平安。', time: '周一 08:30' }],
    support: [{ who: 'them', text: '欢迎来到圣爱工坊，有任何问题都可以留言（示例）', time: '昨天' }]
  },
  prayers: [
    { id: 'w1', who: 'lin', title: '求主医治亲子关系中的怒气', text: '最近常对孩子发脾气，事后又很后悔。求主赐我温柔和耐心，也医治孩子心里的伤。', n: 5, time: '2 小时前', tier: '免费', prayers: ['zhou', 'wang', 'xu'], comments: [{ who: 'zhou', text: '已为你和孩子祷告，求主赐下温柔的心。', time: '1 小时前' }, { who: 'wang', text: '愿主亲自牧养这个家，赐你耐心。', time: '1 小时前' }, { who: 'xu', text: '晨更小组今晚一起记念。', time: '40 分钟前' }] },
    { id: 'w2', who: 'anon', title: '家人住院手术，求平安与医治', text: '家中长辈即将手术，心里很怕。请代求手术顺利、医护有智慧，也求主赐下心里的平安。', n: 58, time: '今天', tier: '100 圣爱果', anon: true, prayers: ['wang', 'chen'], comments: [] },
    { id: 'w3', who: 'xu', title: '求主医治祖母', text: '祖母最近住院，求主医治，让她在病中仍有平安。', n: 7, time: '昨天', tier: '1 圣爱果', prayers: ['lin2', 'zhou'], comments: [{ who: 'lin', text: '晨更小组今晚一起记念。', time: '昨天' }] },
    { id: 'w4', who: 'nguyen', title: '为西原绣娘过冬与主日学教材代祷', text: '请为河江一带的苗族姐妹祷告：冬季取暖、孩子们的主日学教材，以及稳定的手工订单。', n: 14, time: '昨天', tier: '10 圣爱果', prayers: ['lin'], comments: [] },
    { id: 'w5', who: 'chen', title: '下周面试，求主指引前面的路', text: '换工作的面试在下周，求主赐智慧，也让我安心交托。', n: 3, time: '2 天前', tier: '免费', prayers: ['xu'], comments: [] },
    { id: 'w6', who: 'zhou', title: '感谢主：母亲复查结果平安', text: '感谢众肢体的代祷，母亲复查结果平安。愿一切荣耀归给神。', n: 6, time: '3 天前', tier: '免费', answered: true, prayers: ['me', 'lin2', 'xu'], comments: [{ who: 'lin2', text: '感谢主。愿你母亲继续得着平安。', time: '3 天前' }] }
  ],
  parishes: [
    { id: 'p1', name: '悉尼恩典堂', city: '悉尼', pastor: '林恩慈', members: 236, img: 'parish-p1', joined: true, intro: '以主日崇拜、晨更祷告和小组关怀为主的牧区。' },
    { id: 'p2', name: '多伦多恩典华人团契', city: '多伦多', pastor: '赵守望', members: 412, img: 'parish-p2', joined: true, intro: '多伦多华人肢体的线上牧区，每周五一起参加全球联祷直播。' },
    { id: 'p3', name: '新加坡河畔福音堂', city: '新加坡', pastor: '王以琳', members: 318, img: 'parish-p3', intro: '重视门徒训练与宣教的牧区。' },
    { id: 'p4', name: '邦美蜀西原教会', city: '邦美蜀', pastor: '阮文恩', members: 86, img: 'parish-p4', intro: '越南西原高地的少数民族教会，以咖啡种植为生。' },
    { id: 'p5', name: '洛杉矶恩约华人教会', city: '洛杉矶', pastor: '洛杉矶主任牧师', members: 26, img: 'parish-p5', intro: '正式会籍仍在宽限期门槛附近。' },
    { id: 'p6', name: '墨尔本姊妹祷告牧区', city: '墨尔本', pastor: '墨尔本主任牧师', members: 97, img: 'parish-p6', intro: '姊妹祷告与关怀并重的牧区。' },
    { id: 'p7', name: '胡志明市恩泉堂', city: '胡志明市', pastor: '陈以诺', members: 64, img: 'parish-church', intro: '第一郡主堂；第七郡家庭聚会点由宣教士引流、本牧区牧养。' }
  ],
  bible: [
    { id: 'b1', title: '诗篇 23', line: '耶和华是我的牧者，我必不至缺乏。', img: 'bible-psalm', verses: ['耶和华是我的牧者，我必不至缺乏。', '他使我躺卧在青草地上，领我在可安歇的水边。', '他使我的灵魂苏醒，为自己的名引导我走义路。', '我虽然行过死荫的幽谷，也不怕遭害，因为你与我同在；你的杖，你的竿，都安慰我。', '在我敌人面前，你为我摆设筵席；你用油膏了我的头，使我的福杯满溢。', '我一生一世必有恩惠慈爱随着我；我且要住在耶和华的殿中，直到永远。'] },
    { id: 'b2', title: '约翰福音 1', line: '太初有道，道与神同在。', img: 'bible-gospel', verses: ['太初有道，道与神同在，道就是神。', '这道太初与神同在。', '万物是借着他造的；凡被造的，没有一样不是借着他造的。', '生命在他里头，这生命就是人的光。', '光照在黑暗里，黑暗却不接受光。'] },
    { id: 'b3', title: '哥林多后书 9', line: '捐得乐意的人是神所喜爱的。', img: 'bible-epistle', verses: ['少种的少收，多种的多收，这话是真的。', '各人要随本心所酌定的，不要作难，不要勉强，因为捐得乐意的人是神所喜爱的。', '神能将各样的恩惠多多地加给你们，使你们凡事常常充足，能多行各样善事。'] },
    { id: 'b4', title: '创世记 1', line: '起初，神创造天地。', img: 'bible-creation', verses: ['起初，神创造天地。', '地是空虚混沌，渊面黑暗；神的灵运行在水面上。', '神说：要有光，就有了光。', '神看光是好的，就把光暗分开了。', '神称光为昼，称暗为夜。有晚上，有早晨，这是头一日。'] }
  ],
  bibleThemes: [['stars', '星空'], ['light', '圣光'], ['glass', '彩窗'], ['gold', '金尘'], ['parchment', '羊皮卷']],
  danmaku: [
    { who: '示例 · 多伦多 姊妹 A', text: '为父亲的手术代祷，求主赐平安' },
    { who: '示例 · 悉尼 陈弟兄', text: '阿们' },
    { who: '示例 · 伦敦 执事', text: '为产地教会的净水项目祷告' },
    { who: '示例 · 广州 周姊妹', text: '阿们！愿主怜悯' },
    { who: '一位匿名肢体', text: '求主医治家里的关系' },
    { who: '示例 · 温哥华 李弟兄', text: '感谢主，上周的祷告蒙应允了' },
    { who: '示例 · 墨尔本 小组', text: '为青年人的信心代祷' },
    { who: '示例 · 上海 平信徒', text: '阿们' }
  ],
  parishPins: { p1: [84, 73], p2: [27, 29], p3: [83, 63], p4: [66, 46], p5: [14, 37], p6: [91, 85], p7: [72, 56] },
  onchain: {
    name: 'V-Critical', symbol: '圣爱果', decimals: 6, chain: 'BNB Smart Chain', chainId: 56, standard: 'BEP-20',
    address: '0x050ea889771e0cbc6ff01bfc68cfba16ef491f22',
    rpcs: ['https://bsc-dataseed.binance.org/', 'https://bsc-dataseed1.binance.org/', 'https://bsc-rpc.publicnode.com']
  },
  courses: [
    { id: 'c1', title: '登山宝训 · 天国子民的生命', teacher: '王以琳', lessons: '3/8 课', img: 'course-c1' },
    { id: 'c2', title: '诗篇中的祷告', teacher: '林恩慈', lessons: '1/6 课', img: 'course-c2' },
    { id: 'c3', title: '初信成长十二课', teacher: '赵守望', lessons: '0/12 课', img: 'course-c3' },
    { id: 'c4', title: '宣教与使命：从安提阿出发', teacher: '阮文恩', lessons: '5/5 课', img: 'course-c4' }
  ],
  library: [
    { id: 'l1', title: '使徒信经', type: '信经', img: 'lib-l1' },
    { id: 'l2', title: '主祷文默想指引', type: '祷告', img: 'lib-l2' },
    { id: 'l3', title: '海德堡要理问答（选段）', type: '要理问答', img: 'lib-l3' },
    { id: 'l4', title: '赞美诗选：奇异恩典', type: '诗歌', img: 'lib-l4' },
    { id: 'l5', title: '宣教地区代祷手册', type: '宣教', img: 'lib-l5' }
  ],
  lives: [
    { id: 'w-fri', title: '周五晚 · 全球联祷直播', host: '林恩慈', when: '周五 20:00' },
    { id: 'w-wed', title: '周三清晨 · 晨更祷告直播', host: '赵守望', when: '周三 06:30' },
    { id: 'w-sun', title: '主日晚 · 宣教代祷直播', host: '王以琳', when: '主日 19:00' }
  ],
  members: [
    { name: '陈恩慈', group: '晨更小组', status: '活跃', img: 'av-me' },
    { name: '周姊妹', group: '晨更小组', status: '活跃', img: 'av-zhou' },
    { name: '刘弟兄', group: '青年小组', status: '活跃', img: 'av-liu' },
    { name: '林弟兄', group: '晨更小组', status: '组长', img: 'av-lin' },
    { name: '许姊妹', group: '姊妹祷告会', status: '执事', img: 'av-xu' },
    { name: '何姊妹', group: '待编组', status: '转入面谈', img: 'av-he' }
  ],
  groups: [
    { id: 'g1', name: '晨更小组', lead: '林弟兄', n: 36, img: 'grp-g1', meet: '周二 06:30', seats: 4, place: '线上与副堂' },
    { id: 'g2', name: '青年小组', lead: '许姊妹', n: 24, img: 'grp-g2', meet: '周五 19:30', seats: 6, place: '青年厅' },
    { id: 'g3', name: '姊妹祷告会', lead: '周姊妹', n: 18, img: 'chapel-quiet', meet: '周四 10:00', seats: 2, place: '祷告室' }
  ],
  week: [
    { id: 'w1', title: '线上晨更', sub: '周二 06:30 · 已报名', open: 'group', oid: 'g1' },
    { id: 'w2', title: '手织圣经书套', sub: '主日待领取 · SO-2601', open: 'order', oid: 'SO-2601' },
    { id: 'w3', title: '恩典角兑换', sub: '待核销 · GRACE-BNE-2218', open: 'order', oid: 'SO-2607' },
    { id: 'w4', title: '全球联祷直播', sub: '周五 20:00 · 已预约', open: 'live', oid: '' }
  ],
  notices: [
    { level: 1, title: '手织圣经书套可在主日领取', sub: '领取提醒 · SO-2601', open: 'order', oid: 'SO-2601' },
    { level: 1, title: '西贡手作样品仍在运送', sub: '供货到货 · SO-2606', open: 'order', oid: 'SO-2606' },
    { level: 1, title: '转会申请仍在原牧师面谈', sub: '转会进度', open: 'transfer', oid: '' },
    { level: 2, title: '周姊妹回应了你的代祷', sub: '代祷回应', open: 'prayer', oid: 'w3' },
    { level: 2, title: '林弟兄：今晚晨更一起祷告', sub: '小组消息', open: 'chat', oid: 'lin' },
    { level: 3, title: '本周五全球联祷直播', sub: '公告', open: 'notice', oid: '' }
  ],
  journal: [
    { id: 'J1', date: '2026-12-02', title: '信徒奉献 · 第 1 周汇总', debit: '主金库', credit: '奉献汇总', amt: '6,700', link: 'money' },
    { id: 'J2', date: '2026-12-04', title: '宣教好物认领 · 西原精品咖啡', debit: '主金库', credit: '认领汇总', amt: '9,360', link: 'SO-2604' },
    { id: 'J3', date: '2026-12-08', title: '冲正 · 蜂蜜破损暂记', debit: '认领汇总', credit: '主金库', amt: '15', link: 'SO-2603', reverse: true },
    { id: 'J4', date: '2026-11-28', title: '主任牧师牧养津贴', debit: '同工薪资池', credit: '主金库', amt: '4,200', link: 'allow' }
  ],
  auditQueue: [
    { id: 'aq1', role: '主任牧师', title: '开设牧区申请', who: '墨尔本兑换点', due: '今天 18:00' },
    { id: 'aq2', role: '平台', title: '牧师认证', who: '示例申请', due: '明天 12:00' },
    { id: 'aq3', role: '合作商家', title: '供货单待审', who: 'SO-2608', due: '今天 16:00', order: 'SO-2608' }
  ],
  opLog: [
    { who: '平台运营', at: '2026-12-16 15:40', src: '供货审核', reason: '样品箱已满额', change: 'SO-2610 待平台审核 → 待产地接单' },
    { who: '示例牧者 林恩慈', at: '2026-12-12 09:10', src: '转会', reason: '本人已同意', change: '何姊妹档案同步到悉尼恩典堂' }
  ],
  seekers: [
    { id: 'sk5', name: '示例 · Minh', area: '胡志明市 第七郡', status: '待牧师确认', ms: 'ms1', img: 'eco-seeker', bg: '英语角认识，已决志，想加入青年小组。' },
    { id: 'sk6', name: '示例 · 阿成', area: '胡志明市 第七郡', status: '陪同中', ms: 'ms2', img: 'eco-visit', bg: '已决志，周四晚上有空。宣教士陪同第 1 次聚会。' },
    { id: 'sk7', name: '示例 · 阿兰', area: '胡志明市 第七郡', status: '已落户', ms: 'ms2', img: 'eco-plant', bg: '已编入职场团契，宣教士退出牧养。' },
    { id: 'sk1', name: '示例 · Ethan 刘', area: '悉尼 Ultimo', status: '待牧师确认', ms: 'ms3', img: 'course-c3', bg: '英语角认识，已决志，希望加入青年小组。' },
    { id: 'sk2', name: '示例 · 王阿姨', area: '悉尼 Chatswood', status: '陪同中', ms: 'ms3', img: 'visit-basket', bg: '社区英语班认识，独居，想找姊妹们一起祷告。' },
    { id: 'sk3', name: '示例 · Grace 林', area: '悉尼 CBD', status: '已落户', ms: 'ms3', img: 'grp-g2', bg: '职场午餐查经认识。已编入青年小组。' },
    { id: 'sk4', name: '示例 · 张先生', area: '悉尼 Hurstville', status: '引导回原牧区', ms: 'ms3', img: 'eco-handover', bg: '交谈中得知已有固定聚会教会，已引导回原教会，不做派发。' }
  ],
  transfers: [
    { id: 'tr1', member: '陈弟兄', from: '悉尼恩典堂', to: '胡志明市恩泉堂', reason: '地理迁移：工作调到胡志明市', step: '原牧师面谈中', img: 'av-chen' },
    { id: 'tr2', member: '何姊妹', from: '多伦多恩典华人团契', to: '悉尼恩典堂', reason: '搬家到悉尼', step: '档案已按本人同意同步', img: 'av-he' },
    { id: 'tr3', member: '郑弟兄', from: '墨尔本姊妹祷告牧区', to: '悉尼恩典堂', reason: '未打招呼，已连续 3 周来本堂主日', step: '待核实原会籍', img: 'av-tran' },
    { id: 'tr4', member: '黄弟兄', from: '新加坡河畔福音堂', to: '悉尼恩典堂', reason: '生命阶段变化：毕业工作', step: '已编入青年小组', img: 'av-liu' }
  ],
  visits: [
    { id: 'vs1', member: '陈恩慈', place: '多伦多总医院（示例）', reason: '出差期间住院，家人请求探访', status: '等待授权', img: 'eco-visit' },
    { id: 'vs2', member: '阮姊妹', place: '悉尼医院（示例）', reason: '来悉尼治疗，邦美蜀教会请求就近关怀', status: '已授权 21 天', img: 'visit-basket' },
    { id: 'vs3', member: '何姊妹', place: '悉尼（示例）', reason: '探亲期间生病', status: '已交还牧养', img: 'eco-handover' }
  ],
  pools: [
    { name: '主任牧师及牧养同工薪资池', pct: '35%', desc: '全职 / 带职牧养津贴，按月以 AGP 发放并公示。' },
    { name: '宣教与纯爱救助预备池', pct: '25%', desc: '恩典金实物兑付、产地无息预付款、突发急难救助。' },
    { name: '平台技术与圣约基建运维', pct: '20%', desc: '服务器、网络与审计。演示，未上链。' },
    { name: '线下牧区活动与恩典角补贴', pct: '15%', desc: '主日茶歇、爱宴与恩典角物资周转。' },
    { name: '普世宣教拓荒机动基金', pct: '5%', desc: '创世牧区冷启动与跨区福音推广。' }
  ],
  ledger: [
    { title: '信徒奉献 · 第 1 周汇总', amt: '+6,700', date: '2026-12-02' },
    { title: '宣教好物认领 · 西原精品咖啡', amt: '+9,360', date: '2026-12-04' },
    { title: '主任牧师牧养津贴', amt: '−4,200', date: '2026-11-28' },
    { title: '圣诞爱宴场地与餐食（待核）', amt: '−1,800', date: '2026-12-10', pending: true }
  ],
  events: [
    { title: '线上晨更 · 诗篇 23 篇', when: '周二 06:30', img: 'readplan-group' },
    { title: '全球联祷直播祷告日', when: '周五 20:00', img: 'live-hero' },
    { title: '查经班 · 罗马书', when: '周四 19:30', img: 'course-c2' }
  ],
  festivals: [
    { title: '圣诞爱宴', when: '12 月', img: 'xmas-giftbox' },
    { title: '受难与复活纪念', when: '春季', img: 'cross-glow' },
    { title: '感恩节特别祷告日', when: '11 月', img: 'live-hero' }
  ],
  disputes: [
    { title: '会友反映收到其他牧区同工私信', type: '拉羊投诉', stage: '平台受理' },
    { title: '澳洲线上青年小组覆盖范围重叠', type: '地域接壤', stage: '双方陈述中' },
    { title: '慕道友 Minh 同时被两边联系', type: '慕道友归属', stage: '平台已裁定' }
  ],
  testimonies: [
    { title: '母亲复查结果平安', who: '周姊妹', img: 'testimony-1' },
    { title: '新工作已经开始', who: '刘弟兄', img: 'testimony-2' }
  ],
  specials: [
    { title: '西原净水与主日学', raised: '已筹示例进度', img: 'sp-m1' },
    { title: '产地教会雨季育苗', raised: '专项奉献', img: 'sp-m2' },
    { title: '宣教地儿童教材', raised: '专项奉献', img: 'sp-m3' }
  ],
  goodsMerchant: {
    'm-bne': [
      ['亚洲公平贸易茶', 'prod-p9'],
      ['大米 · 5kg', 'node-staples'],
      ['食用油 · 1L', 'prod-p8']
    ],
    'm-hcm': [
      ['灵修笔记本', 'prod-p1'],
      ['手绘程序单夹', 'prod-p5'],
      ['亚麻封面本', 'prod-mai1']
    ]
  }
};
