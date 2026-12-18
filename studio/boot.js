/* 新版入口。读取已经发布的旧页面，套上写实 App 皮肤，不改旧文件。 */
(function () {
  const cfg = window.STUDIO;
  const root = new URL('.', location.href);
  const skinName = cfg.skin === 'app' ? 'skin-app.css' : 'skin-desk.css';
  const chromeName = cfg.skin === 'app' ? 'chrome-app.js' : 'chrome-desk.js';

  function abs(path) {
    return new URL(path, location.href).href;
  }

  function fail(msg) {
    document.body.innerHTML = '<main style="max-width:430px;margin:0 auto;padding:28px 16px;font-family:sans-serif;color:#2E2419;background:#F8F3E8;min-height:100vh">'
      + '<h1 style="font-size:24px">新版界面没有打开</h1><p>' + msg + '</p>'
      + '<p><a href="index.html">回新版入口</a></p></main>';
  }

  fetch(cfg.src, { cache: 'no-store' }).then(function (res) {
    if (!res.ok) throw new Error('读取 ' + cfg.src + ' 失败（' + res.status + '）');
    return res.text();
  }).then(function (html) {
    const studio = {
      kind: cfg.skin,
      title: cfg.title || '',
      tabs: cfg.tabs || [],
      home: abs('index.html'),
      old: cfg.old ? abs(cfg.old) : abs('index.html'),
      note: cfg.note || ''
    };
    const headBits = '<link rel="stylesheet" href="' + abs(skinName) + '">'
      + '<script>window.STUDIO=' + JSON.stringify(studio).replace(/</g, '\\u003c') + ';<\/script>';
    if (cfg.base && !/<base\s/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, function (m) { return m + '<base href="' + cfg.base + '">'; });
    }
    const headAt = html.lastIndexOf('</head>');
    const bodyAt = html.lastIndexOf('</body>');
    if (headAt < 0 || bodyAt < 0) throw new Error('页面结构不完整');
    html = html.slice(0, headAt) + headBits + html.slice(headAt, bodyAt)
      + '<script src="' + abs(chromeName) + '"><\/script>' + html.slice(bodyAt);
    document.open();
    document.write(html);
    document.close();
  }).catch(function (err) {
    fail(err && err.message ? err.message : '未知错误');
  });
})();
