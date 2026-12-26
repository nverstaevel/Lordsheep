const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR ' + e.message + ' ' + (e.stack||'').split('\n').slice(1,3).join(' | ')));
  await p.route('**/three.min.js', r => r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + process.env.PAGES + '/index.html'); await p.waitForTimeout(8000); await b.close(); })();
