import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
try {
  for (const width of [390,1280]) {
    const page = await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('http://127.0.0.1:8000');
    const passage = page.getByRole('link', { name: 'Passage of the Day', exact: true });
    await passage.waitFor();
    assert.equal(await passage.getAttribute('href'), './apps/passage-of-the-day/');
    assert.equal(await page.locator('form, #requestDialog').count(), 0);
    assert.equal(await page.getByRole('button',{name:'Create new'}).count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(11, 11, 14)');
    await page.screenshot({path:`/tmp/mundus-${width}.png`,fullPage:true});
    await page.route('**/apps.json',route=>route.fulfill({json:[{id:'test',name:'Test <app>',description:'Functional description',url:'./apps/test/'}]}));
    await page.getByRole('button',{name:'Refresh',exact:true}).click();
    await page.getByRole('link',{name:'Test <app>',exact:true}).waitFor();
    assert.equal(await page.locator('#emptyState').isVisible(),false);
    assert.equal(await page.locator('#appGrid a').getAttribute('href'),'./apps/test/');
    await page.route('**/apps.json',route=>route.fulfill({status:503,body:'Unavailable'}));
    await page.getByRole('button',{name:'Refresh',exact:true}).click();
    await page.getByText('Could not load apps. Check your connection and refresh.').waitFor();
    assert.equal(await page.locator('#appGrid a').count(),1);
    await page.unroute('**/apps.json');
    await page.route('**/apps.json', route => route.fulfill({ json: [] }));
    await page.getByRole('button',{name:'Refresh',exact:true}).click();
    await page.getByText('No apps yet.',{exact:true}).waitFor();
    assert.equal(await page.locator('#appGrid a').count(),0);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  for (const width of [360, 1280]) {
    const page=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto('http://127.0.0.1:8000/apps/forge/');
    const click = name=>page.getByRole('button',{name,exact:true}).first().click();
    const slide = (name,n)=>page.getByRole('slider',{name,exact:true}).evaluate((el,n)=>{
      el.value=n;el.dispatchEvent(new Event('change'));
    },n);
    for(const name of ['Today','Train','Library','Progress','Plan']){
      await click(name);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    }
    await click('Plan');
    await click('Choose equipment');
    const gear=page.getByRole('dialog',{name:'Choose equipment'});
    await gear.getByRole('checkbox',{name:'Kettlebell',exact:true}).check();
    await gear.getByText('Available weights · optional',{exact:true}).click();
    await gear.locator('#load_kb').fill('35,50');
    await gear.getByRole('button',{name:'Save & use'}).click();
    assert.equal(await page.locator('#activeGear').inputValue(),'5');
    await click('Today');
    await page.getByText('Kettlebell floor press',{exact:true}).waitFor();
    await click('Plan');
    await click('Share gym');
    const gymLink=await page.locator('#gymUrlField').inputValue();
    assert.ok(gymLink.startsWith('https://mundusmortem.github.io/Mundus-Apps/apps/forge/gym.html#gym='));
    assert.equal(await page.locator('svg.gymQR').count(),1);
    await click('Close');
    const partner=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block'});
    partner.on('pageerror',error=>errors.push(error.message));
    const gymPath='http://127.0.0.1:8000/apps/forge/gym.html'+new URL(gymLink).hash;
    await partner.goto(gymPath);
    await partner.getByRole('button',{name:'Add gym',exact:true}).click();
    assert.equal(await partner.locator('#activeGear').inputValue(),'5');
    const partnerData=await partner.evaluate(()=>JSON.parse(localStorage.getItem('mundus-forge-1')));
    assert.deepEqual(partnerData.profiles[0].loads.kb,[35,50]);
    assert.equal(partnerData.history.length,0);
    await partner.getByRole('button',{name:'Import gym',exact:true}).click();
    await partner.locator('#gymPaste').fill(gymLink);
    await partner.getByRole('button',{name:'Preview link',exact:true}).click();
    await partner.getByRole('button',{name:'Update existing gym',exact:true}).click();
    assert.equal(await partner.evaluate(()=>JSON.parse(localStorage.getItem('mundus-forge-1')).profiles.length),1);
    await partner.close();
    await page.locator('#activeGear').selectOption('0');
    await slide('Baseline for all muscles',20);
    await slide('Chest',15);
    await slide('Heavy sets',360);
    await slide('Plan intensity',85);
    await click('Today');
    await click('Start workout →');
    await page.getByLabel('Weight 1',{exact:true}).first().fill('190');
    await click('○');
    assert.equal(await page.locator('#restLabel').textContent(),'Heavy rest');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mundus-forge-1')));
    assert.deepEqual(saved.targets,[15,...Array(9).fill(20)]);
    assert.equal(saved.load,85);
    assert.equal(saved.active.timer.until-saved.active.timer.id,360000);
    await page.reload();
    await click('Resume workout →');
    await click('Finish');
    await click('Save workout');
    await click('Today');
    await page.getByText('1 / 15 sets',{exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Passed: mobile/desktop layout, published app, empty catalog, removed requests, safe cards, refresh failure and recovery.');
} finally { await browser.close(); }

