const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = []; p.on('pageerror', (e) => errs.push('PAGEERR ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const t0 = Date.now();
  await p.goto('http://127.0.0.1:8765/index.html');
  await p.waitForFunction('document.body.dataset.ready==="1"', { timeout: 60000 });
  console.log('load ms', Date.now() - t0, '|', await p.$eval('#status', e => e.textContent));
  console.log('list:', await p.$eval('#cnt', e => e.textContent));
  await p.screenshot({ path: 'shot1.png' });
  // фильтр + открыть предложение
  await p.type('#flt', 'Chernobyl'); await new Promise(r => setTimeout(r, 300));
  console.log('after filter:', await p.$eval('#cnt', e => e.textContent));
  await p.click('#list .it');
  await new Promise(r => setTimeout(r, 300));
  console.log('svg words:', await p.$$eval('svg.tree g.word', e => e.length));
  await p.screenshot({ path: 'shot2.png' });
  // hover
  const w = await p.$('svg.tree g.word'); await w.hover(); console.log('tip:', JSON.stringify(await p.$eval('#tip', e => e.textContent)).slice(0, 200));
  // collapse
  const words = await p.$$('svg.tree g.word'); await words[2].click(); await new Promise(r => setTimeout(r, 200));
  console.log('svg words after collapse:', await p.$$eval('svg.tree g.word', e => e.length));
  await p.screenshot({ path: 'shot3.png' });
  // query
  await p.click('nav.tabs button[data-t=query]');
  await p.select('#preset', '2'); await p.click('#run');
  await p.waitForFunction('document.querySelector("#qres table")', { timeout: 30000 });
  console.log('Q2 text:', (await p.$eval('#qres', e => e.innerText)).slice(0, 700));
  await p.screenshot({ path: 'shot4.png', fullPage: false });
  // order tab
  await p.click('nav.tabs button[data-t=order]'); await new Promise(r => setTimeout(r, 800));
  console.log('order rows:', await p.$$eval('#p-order table tr', e => e.length));
  await p.screenshot({ path: 'shot5.png' });
  // stage1
  await p.click('#st1'); await new Promise(r => setTimeout(r, 400)); console.log('stage1 list:', await p.$eval('#cnt', e => e.textContent));
  // error query
  await p.click('nav.tabs button[data-t=query]'); await p.$eval('#q', e => e.value = 'pattern { V [upos=VERB; }'); await p.click('#run'); await new Promise(r => setTimeout(r, 200));
  console.log('err:', await p.$eval('#qres', e => e.innerText));
  // +L: достраивание
  await p.$eval('#q', e => e.value = 'pattern { V [upos=VERB]; A [upos=ADV]; V -[advmod]-> A }'); await p.click('#run');
  await p.waitForFunction('document.querySelector("#qres a.lk")'); 
  const before = await p.$eval('#q', e => e.value.length);
  await p.evaluate(() => [...document.querySelectorAll('#qres a.lk')].find(a => a.textContent === '+L').click());
  await new Promise(r => setTimeout(r, 600));
  console.log('addEdge:', JSON.stringify(await p.$eval('#q', e => e.value.slice(-70))), await p.$eval('#qres .pill', e => e.textContent));
  await p.screenshot({ path: 'shot_q.png', fullPage: true });
  console.log('errors:', errs);
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
