/* 新版 App 使用的演示内容。人名、牧区和供货单与现有原型一致。 */
window.STUDIO_CONTENT = {
  city: '悉尼',
  people: [
    { id: 'me', name: '陈恩慈', img: 'av-me', role: '平信徒' },
    { id: 'lin', name: '林恩慈', img: 'av-lin', role: '主任牧师' },
    { id: 'chen', name: '林弟兄', img: 'av-chen', role: '组长' },
    { id: 'xu', name: '许姊妹', img: 'av-xu', role: '执事' },
    { id: 'zhou', name: '周姊妹', img: 'av-zhou', role: '会友' },
    { id: 'liu', name: '刘姊妹', img: 'av-liu', role: '会友' }
  ],
  threads: [
    { id: 'lin', text: '这周一起默想诗篇 23 篇。', time: '09:12', unread: 2 },
    { id: 'xu', text: '主日领取码请在本堂出示。', time: '昨天', unread: 1 },
    { id: 'zhou', text: '谢谢你为我祷告。', time: '周一', unread: 0 }
  ],
  prayers: [
    { id: 'w1', who: 'zhou', title: '为母亲的检查祷告', text: '求主赐平安，也赐医生智慧。', n: 6 },
    { id: 'w2', who: 'liu', title: '为新工作感恩', text: '已经蒙应允，愿把感谢说出来。', n: 4, answered: true },
    { id: 'w3', who: 'chen', title: '为晨更小组的新朋友', text: '愿他们这周愿意再来。', n: 3 }
  ],
  parishes: [
    { id: 'p1', name: '悉尼恩典堂', city: '悉尼', pastor: '林恩慈', members: 168, img: 'parish-p1', joined: true },
    { id: 'p2', name: '多伦多恩典华人团契', city: '多伦多', pastor: '多伦多主任牧师', members: 92, img: 'parish-p2' },
    { id: 'p3', name: '新加坡河畔福音堂', city: '新加坡', pastor: '王以琳', members: 47, img: 'parish-p3' },
    { id: 'p4', name: '邦美蜀西原教会', city: '邦美蜀', pastor: '阮文恩', members: 64, img: 'parish-p4' },
    { id: 'p5', name: '洛杉矶恩约华人教会', city: '洛杉矶', pastor: '洛杉矶主任牧师', members: 26, img: 'parish-p5' },
    { id: 'p6', name: '墨尔本姊妹祷告牧区', city: '墨尔本', pastor: '墨尔本主任牧师', members: 38, img: 'parish-p6' }
  ],
  bible: [
    { id: 'b1', title: '诗篇 23', line: '耶和华是我的牧者，我必不至缺乏。', img: 'bible-psalm' },
    { id: 'b2', title: '约翰福音 1', line: '太初有道，道与神同在。', img: 'bible-gospel' },
    { id: 'b3', title: '哥林多后书 9', line: '捐得乐意的人是神所喜爱的。', img: 'bible-epistle' },
    { id: 'b4', title: '创世记 1', line: '起初，神创造天地。', img: 'bible-creation' }
  ],
  members: [
    { name: '陈恩慈', group: '晨更小组', status: '活跃' },
    { name: '周姊妹', group: '晨更小组', status: '活跃' },
    { name: '刘姊妹', group: '诗班', status: '活跃' },
    { name: '林弟兄', group: '晨更小组', status: '组长' }
  ],
  seekers: [
    { name: '示例 · 王阿姨', area: '悉尼', status: '陪同中' },
    { name: '示例 · Ethan 刘', area: '悉尼', status: '待牧师确认' }
  ]
};
