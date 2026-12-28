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
    await click('Skip for now');
    await page.reload();
    assert.equal(await page.locator('#intro').isVisible(),false);
    const slide = (name,n)=>page.getByRole('slider',{name,exact:true}).evaluate((el,n)=>{
      el.value=n;el.dispatchEvent(new Event('change'));
    },n);
    for(const name of ['Today','Train','Library','Progress','Plan']){
      await click(name);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      const layout=await page.evaluate(()=>{
        const visible=[...document.querySelectorAll('main button,main input,main select,main summary')].filter(e=>e.getBoundingClientRect().height);
        const labels=['Start workout →','Choose equipment','Session budget','Tools','Plate calculator','Training history','Data & backups'];
        const points=labels.map(label=>[label,[...document.querySelectorAll('main button,main summary,main h2,main input')].find(e=>e.textContent===label||e.getAttribute('aria-label')===label)?.getBoundingClientRect().top]).filter(a=>a[1]!=null);
        return {height:document.documentElement.scrollHeight,controls:visible.length,small:visible.filter(e=>e.getBoundingClientRect().height<44).length,points};
      });
      console.log('Forge layout',width,name,JSON.stringify(layout));
    }
    await click('Library');
    await page.locator('#find').fill('pushups');
    await click('How to do Push-up');
    await page.locator('#modal .technique').waitFor();
    await click('Close');
    await page.locator('#find').fill('');
    await click('Muscle coverage');
    await page.locator('#atlasFind').fill('soleus');
    await page.locator('.muscleRow').first().click();
    await page.getByRole('dialog',{name:'Soleus',exact:true}).waitFor();
    assert.equal(await page.locator('#modal').evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
    await click('Close');
    await click('Plan');
    await page.getByText('Timer sounds',{exact:true}).click();
    await click('Test go');
    await click('Test stop');
    const rendered=await page.evaluate(async()=>{
      const live=audioBus;
      try{
        const result=[];
        for(const stop of [false,true]){
          audioBus=new OfflineAudioContext(1,44100,44100);
          chirp(stop);
          const samples=(await audioBus.startRendering()).getChannelData(0);
          const rms=(a,b)=>Math.sqrt(samples.slice(a*44100,b*44100).reduce((n,x)=>n+x*x,0)/((b-a)*44100));
          result.push([rms(.03,.09),rms(.17,.21),rms(.26,.32),rms(.65,.72),rms(.85,.95)]);
        }
        return result;
      }finally{audioBus=live}
    });
    assert.ok(rendered[0][0]>.06&&rendered[0][1]===0&&rendered[0][2]>.06&&rendered[0][3]===0);
    assert.ok(rendered[1][3]>rendered[0][0]&&rendered[1][4]===0);
    await click('Choose equipment');
    const gear=page.getByRole('dialog',{name:'Choose equipment'});
    await gear.getByRole('checkbox',{name:'Kettlebell',exact:true}).check();
    await gear.getByText('Available weights · optional',{exact:true}).click();
    await gear.locator('#load_kb').fill('35,50');
    await gear.getByRole('button',{name:'Save & use'}).click();
    assert.equal(await page.locator('#activeGear').inputValue(),'5');
    await click('Today');
    await page.getByText('Review exercises & substitutions',{exact:true}).click();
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
    await page.getByText('Individual muscle targets',{exact:true}).click();await slide('Chest',15);
    await slide('Heavy sets',360);
    await slide('Plan intensity',85);
    await click('Today');
    await click('Starting weights');
    await page.locator('#startMass').fill('200');
    await page.locator('#startLevel').selectOption('1');
    await page.locator('#trialSample').getByText(/50 lb · including bar · .*sets/).first().waitFor();
    await page.getByText('Examples with your equipment',{exact:true}).click();
    await page.locator('#allTrials').getByText('50 lb · including bar',{exact:true}).first().waitFor();
    await page.getByText('Examples with your equipment',{exact:true}).click();
    await click('Save starting weights');
    await page.getByText('Review exercises & substitutions',{exact:true}).click();
    const optional=page.getByText('Optional strength workout',{exact:true});
    if(await optional.isVisible())await optional.click();
    await page.getByText('Trial · 50 lb · including bar',{exact:true}).first().waitFor();
    await click('Start workout →');
    assert.equal(await page.getByLabel('Weight 1',{exact:true}).first().inputValue(),'50');
    const firstLift=page.locator('#exercise0');
    await firstLift.getByRole('button',{name:'How to',exact:true}).click();
    await page.locator('#modal .technique').waitFor();
    await click('Close');
    const rowCount=await firstLift.locator('.logAction').count();
    const goalOne=firstLift.getByLabel('Goal for set 1',{exact:true});
    await goalOne.selectOption('2');
    assert.equal(await firstLift.getByLabel('Reps 1',{exact:true}).inputValue(),'3');
    await goalOne.selectOption('1');
    assert.equal(await firstLift.locator('.goal1').count(),1);
    await goalOne.selectOption('0');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await firstLift.getByRole('button',{name:'Split L / R'}).click();
    assert.equal(await firstLift.locator('.logAction').count(),rowCount*2);
    await firstLift.getByRole('button',{name:'Combine sides'}).click();
    assert.equal(await firstLift.locator('.logAction').count(),rowCount);
    await page.getByLabel('Weight 1',{exact:true}).first().fill('190');
    await click('Starting weights');
    await page.locator('#startMass').fill('160');
    await click('Save & apply to current workout');
    assert.equal(await page.getByLabel('Weight 1',{exact:true}).first().inputValue(),'190');
    assert.equal(await page.getByLabel('Weight 2',{exact:true}).first().inputValue(),'40');
    await page.locator('#exercise0').getByRole('button',{name:/^Log .* set 1$/}).click();
    assert.equal(await page.locator('#restLabel').textContent(),'Heavy rest');
    assert.equal(await page.locator('#exercise0').getAttribute('class'),'cooling');
    assert.equal(await page.locator('#exercise1').getAttribute('class'),'available');
    assert.match(await page.locator('#rotateNext').textContent(),/Ready/);
    await page.locator('#exercise1').getByRole('button',{name:/^Log .* set 1$/}).first().click();
    assert.equal(await page.locator('#exercise1').getAttribute('class'),'cooling');
    assert.equal(await page.locator('#exercise0').getAttribute('class'),'cooling');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mundus-forge-1')));
    assert.deepEqual(saved.targets,[15,...Array(9).fill(20)]);
    assert.equal(saved.load,85);
    assert.equal(saved.active.timer.until-saved.active.timer.id,360000);
    await click('Today');
    assert.equal(await page.locator('.heatMatrix [data-muscle]').count(),60);
    await page.locator('.heatSwitch button').nth(1).click();
    await page.locator('[data-zone="ps"]').first().click();
    await page.getByRole('dialog',{name:/Pectoralis major/}).waitFor();
    await page.getByText('See contributing sets',{exact:true}).click();
    await page.getByRole('dialog').getByText(/Bench press/i).first().waitFor();
    await click('Close');
    await page.locator('.heatMatrix summary').click();
    await page.getByLabel('Filter muscle map').fill('soleus');
    assert.equal(await page.locator('.heatMatrix button:visible').count(),1);
    await page.locator('.heatMatrix button:visible').click();
    await page.getByRole('dialog',{name:'Soleus',exact:true}).waitFor();
    await click('Close');
    const chest=page.locator('.maplist div').filter({hasText:'Chest'});
    assert.equal(await chest.locator('b').innerText(),'1/15');
    await page.getByText('1 / 15 sets',{exact:true}).waitFor();
    await page.locator('#mapSelect').selectOption('3');
    assert.equal(await chest.locator('b').innerText(),'14');
    await page.getByLabel('Apply set filters to map, targets and planning').click();
    assert.equal(await chest.locator('b').innerText(),'14');
    await page.getByLabel('Apply set filters to map, targets and planning').click();
    await page.reload();
    await click('Resume workout →');
    await click('Finish');
    assert.match(await page.locator('#modal .mixBar').getAttribute('aria-label'),/Strength 100%/);
    assert.equal(await page.locator('#modal').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
    await click('Save workout');
    await click('Today');
    await page.getByText('1 / 15 sets',{exact:true}).waitFor();
    await click('Plan');
    await click('Plantar fasciitis · toes in + out');
    assert.equal(await page.locator('#ptAngle').inputValue(),'1');
    await click('Add to rotation');
    await click('Today');
    await page.getByText('5 toes in + 5 toes out',{exact:true}).first().waitFor();
    await click('Start PT');
    await click('Log completed round');
    await page.reload();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mundus-forge-1')).ptLog.length),1);
    await page.locator('.pt .line').filter({hasText:'Supported calf raises'}).getByRole('button',{name:'Start PT'}).click();
    assert.equal(await page.locator('#heelReps').inputValue(),'5');
    assert.equal(await page.locator('#heelOut').inputValue(),'5');
    await page.locator('#heelBefore').fill('1');
    await page.locator('#heelRir').fill('3');
    await page.locator('#heelPain').fill('1');
    await page.locator('#heelClean').check();
    await click('Log set');
    await page.reload();
    await click('Resume sets');
    await page.locator('#heelAfter').fill('1');
    await click('Save rehab session');
    await click('History & progression');
    await page.locator('#modal').getByText(/10 reps · Pending/).first().waitFor();
    await click('Close');
    await page.locator('.dates .current').click();
    assert.ok((await page.locator('#modal').innerText()).includes(saved.active.items[0].name));
    await click('Next day ›');
    await page.locator('#dayProgram').selectOption('1');
    await click('Save this date');
    await page.locator('#modal').getByText('Norwegian 4×4 · 40 min',{exact:true}).waitFor();
    await click('Close');
    await click('Cardio program');
    await click('Try Norwegian 4×4');
    await click('Start cardio');
    await page.locator('#intervalClock').filter({hasText:/Warm up/}).waitFor();
    await click('Pause');
    await page.reload();
    await page.locator('#intervalBadge').click();
    assert.match(await page.locator('#intervalClock').textContent(),/Paused/);
    await click('Continue');
    await page.locator('#modal').getByRole('button',{name:'Sound on'}).click();
    await page.locator('#modal').getByRole('button',{name:'Sound off'}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const check=await page.evaluate(async()=>{
      holdTimer()
      const id='exercise:Bench press',photo=document.createElement('canvas').toDataURL('image/jpeg')
      await photos('put',id,photo)
      d.photoIds.push(id)
      d.history[0].items[0].sets[0].help=7
      const files=[],messages=[]
      window.alert=m=>messages.push(m)
      window.confirm=()=>true
      exportFile=(name,body)=>files.push({name,body})
      await fullBackup()
      const file={text:async()=>files[0].body}
      d.history=[];delete d.interval;d.ptLog=[];d.photoIds=[]
      await photos('delete',id)
      window.confirm=()=>false
      await restoreData(file)
      const canceled=!d.history.length&&files.length===1
      window.confirm=()=>true
      await restoreData(file)
      const result=[canceled,files.length,d.ptLog.length>0,!!d.interval?.paused,d.history[0]?.items[0].sets[0].help,await photos('get',id)===photo,messages]
      const original=Storage.prototype.setItem
      try{Storage.prototype.setItem=()=>{throw Error('quota')};save();result.push(!$('warn').hidden)}
      finally{Storage.prototype.setItem=original}
      return result
    })
    assert.deepEqual(check,[true,2,true,true,7,true,[],true])
    const first=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block'})
    first.on('pageerror',error=>errors.push(error.message))
    await first.goto('http://127.0.0.1:8000/apps/forge/')
    const introBox=first.locator('#intro')
    const pressIntro=name=>introBox.getByRole('button',{name,exact:typeof name==='string'}).click()
    const checkIntro=async()=>assert.ok(await introBox.evaluate(el=>el.open&&el.scrollWidth<=el.clientWidth+1))
    await checkIntro()
    await pressIntro(/^Build muscle/)
    await pressIntro('Continue')
    await checkIntro()
    await pressIntro('Kettlebell')
    await pressIntro('Continue')
    await checkIntro()
    await pressIntro('30')
    await pressIntro('Tuesday')
    assert.match(await introBox.locator('#weekHint').textContent(),/Upper/)
    await pressIntro('Tuesday')
    await pressIntro('Back')
    assert.equal(await introBox.getByRole('button',{name:'Kettlebell',exact:true}).getAttribute('aria-pressed'),'true')
    await pressIntro('Continue')
    assert.equal(await first.locator('#firstTime').inputValue(),'30')
    await first.locator('#firstTime').fill('5')
    await pressIntro('Continue')
    await introBox.getByText(/Choose 15 to 180/).waitFor()
    await pressIntro('30')
    await pressIntro('Continue')
    await checkIntro()
    await introBox.getByLabel('Suggest weights for new lifts').check()
    await pressIntro('Preview my plan')
    await introBox.getByText(/Check your weight/).waitFor()
    await first.locator('#firstMass').fill('200')
    await pressIntro('Preview my plan')
    await checkIntro()
    await introBox.getByText('Hypertrophy · Full body',{exact:true}).waitFor()
    assert.equal(await first.evaluate(()=>localStorage.getItem('mundus-forge-1')),null)
    await pressIntro(/^Save (my plan|for later)$/)
    await first.reload()
    assert.equal(await introBox.isVisible(),false)
    assert.ok(await first.evaluate(()=>d.goal===1&&d.starter?.weight===200))
    assert.ok(await first.evaluate(()=>d.gear===-1&&d.limit===30&&sessionMinutes(generate())<=30&&generate().length>0))
    await first.getByRole('button',{name:'Plan',exact:true}).click()
    await first.getByRole('button',{name:'Setup',exact:true}).click()
    await pressIntro(/^Get stronger/)
    await pressIntro('Cancel')
    assert.equal(await first.evaluate(()=>d.goal),1)
    const slider=first.getByRole('slider',{name:'Exercise variety',exact:true})
    assert.equal(await slider.inputValue(),'2')
    await slider.press('ArrowRight')
    assert.equal(await slider.inputValue(),'3')
    await first.getByRole('button',{name:'Today',exact:true}).click()
    await first.locator('#rotationPreview > summary').click()
    await first.locator('#rotationPreview').getByRole('button',{name:'Pin',exact:true}).first().click()
    const names=()=>first.evaluate(()=>generate().map(x=>x.name))
    const initial=await names()
    await first.getByRole('button',{name:'Shuffle today'}).click()
    const shuffled=await names()
    assert.notDeepEqual(initial,shuffled)
    assert.equal(initial[0],shuffled[0])
    await first.reload()
    assert.deepEqual(await names(),shuffled)
    await first.locator('.mix').getByRole('button',{name:'Reset'}).click()
    assert.deepEqual(await names(),initial)
    await first.getByRole('button',{name:'Plan',exact:true}).click()
    await first.locator('details[data-draft=program] summary').first().click()
    await first.locator('#blockSize').fill('9')
    await first.getByRole('slider',{name:'Session budget'}).press('ArrowRight')
    assert.equal(await first.locator('#blockSize').inputValue(),'9')
    await first.evaluate(()=>{
      d.gear=0;d.body=[{time:Date.now()-60000,w:200}];d.unit='lb'
      start([exercise(db().find(isHang),1)],'Grip day')
    })
    await first.getByLabel('Extra lb',{exact:true}).fill('15')
    await first.getByLabel('Seconds',{exact:true}).fill('24')
    await first.getByRole('button',{name:'Start timer',exact:true}).first().click()
    await first.evaluate(()=>{d.active.items[0].sets[0].hangStart=Date.now()-25000;holdTick()})
    await first.getByRole('button',{name:'Log Dead hang set 1',exact:true}).click()
    await first.getByRole('button',{name:'Finish',exact:true}).click()
    await first.getByRole('button',{name:'Save workout',exact:true}).click()
    await first.reload()
    assert.equal(await first.evaluate(()=>d.history[0].items[0].sets[0].seconds),24)
    assert.equal(await first.evaluate(()=>totalWeight(d.history[0])),0)
    await first.getByRole('button',{name:'Plan',exact:true}).click()
    await first.getByRole('button',{name:'+ Routine',exact:true}).click()
    await first.getByRole('button',{name:'Grip strength · dead hang',exact:true}).click()
    await first.getByRole('button',{name:'Add to rotation',exact:true}).click()
    await first.getByRole('button',{name:'Today',exact:true}).click()
    await first.getByRole('button',{name:'Start PT',exact:true}).first().click()
    await first.locator('#heldActual').fill('17')
    await first.locator('#hangExtra').fill('5')
    await first.getByRole('button',{name:'Log completed round',exact:true}).click()
    assert.equal(await first.evaluate(()=>d.ptLog[0].seconds),17)
    assert.equal(await first.evaluate(()=>d.history[0].items[0].sets[0].seconds),24)
    const targets=await first.evaluate(()=>{
      d.goal=0;d.gear=1;d.mode=0;d.rules['Push-up']={pinned:true};d.step=5
      let p=db().find(t=>t.name==='Push-up'),y=exercise(p,3)
      y.sets.forEach((s,i)=>Object.assign(s,{r:[12,12,15][i],done:true}))
      d.history.unshift({items:[y],time:Date.now(),title:'Test',minutes:15,cardio:[]})
      let body=makeExercise(p,2,true)
      d.gear=0
      let weighted=makeExercise(p,2,true)
      start([weighted],'Progression')
      return [repPreview(body),weighted.sets[0].w]
    })
    assert.deepEqual(targets,['13 / 12 / 15',10])
    assert.equal(await first.getByLabel('Weight 1',{exact:true}).first().inputValue(),'10')
    await first.locator('#exercise0').getByText(/Last 12.12.15/).first().waitFor()
    assert.equal(await first.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await first.evaluate(()=>{delete d.active;d.gear=0;go(2)})
    await first.getByRole('button',{name:'Bar & plate setup',exact:true}).click()
    await first.locator('#profileName').fill('Plate gym')
    assert(await first.locator('#gear_bb').isChecked())
    await first.locator('#empty_bb').fill('45')
    await first.locator('#pairs_0').fill('2')
    await first.locator('#pairs_2').fill('1')
    await first.locator('#pairs_5').fill('1')
    assert(await first.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await first.getByRole('button',{name:'Save & use',exact:true}).click()
    await first.reload()
    await first.evaluate(()=>start([exercise(catalog.find(x=>x.name==='Deadlift'),2)],'Plate test'))
    const weight=first.getByLabel('Weight 1',{exact:true}).first()
    await weight.fill('190')
    assert.match(await first.locator('#plate_0_0').innerText(),/45 \+ 25 \+ 2.5 lb/)
    await weight.fill('194')
    await first.getByRole('button',{name:'Use 190 lb',exact:true}).first().click()
    assert.equal(await weight.inputValue(),'190')
    await first.getByRole('button',{name:'Plates',exact:true}).first().click()
    assert.match(await first.locator('#platesOut').innerText(),/Total 190 lb/)
    await first.evaluate(()=>{
      modal.close()
      const x=exercise(catalog[0],2)
      x.sets=[0,1].map(intent=>({w:100,r:6,intent,done:true,rir:''}))
      const y={...x,name:'Row',sets:[{w:45,r:4,intent:2,done:true,rir:''}]}
      d.history.unshift({time:Date.now(),title:'Mixed goals',items:[x,y],minutes:25,cardio:[]})
      go(3)
    })
    const current=first.locator('#selectedRecap')
    assert.deepEqual(await current.locator('.mixKey strong').allTextContents(),['25%','25%','50%'])
    await current.locator('summary').click()
    assert.match(await current.innerText(),/Power × 1/)
    await first.locator('.volumeBars button[aria-label*="Grip day"]').first().click()
    assert.match(await current.innerText(),/24 seconds held/)
    await first.locator('.volumeBars button').last().click()
    assert.equal(await current.locator('.mixBar').count(),1)
    assert.equal(await first.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await first.evaluate(()=>{
      delete d.active
      d.gear=0;d.split=0;d.rules={'Leg press':{pinned:true}}
      d.history=[{items:['Leg press','Romanian deadlift'].map(name=>({...catalog.find(x=>x.name===name),sets:[{done:true,w:45,r:8,rir:''}]})),time:Date.now(),minutes:10,cardio:[],title:'Today'}]
      save();go(0)
    })
    const toggle=first.getByRole('button',{name:'Try coverage workout',exact:true})
    for(let i=0;i<3;i++){
      await toggle.dblclick()
      assert(await first.getByRole('button',{name:'Coverage on',exact:true}).isDisabled())
      const coverage=await names()
      assert.ok(coverage.length&&!coverage.includes('Leg press')&&!coverage.includes('Romanian deadlift'))
      await first.getByRole('button',{name:'Use usual rotation',exact:true}).click()
    }
    await toggle.click()
    const coveredNames=await names()
    await first.reload()
    assert.deepEqual(await names(),coveredNames)
    await first.getByRole('button',{name:'Train',exact:true}).click()
    await first.getByRole('button',{name:'Start planned workout',exact:true}).click()
    assert.deepEqual(await first.evaluate(()=>d.active.items.map(x=>x.name)),coveredNames)
    assert.equal(await first.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await first.close()
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Passed: mobile/desktop layout, published app, empty catalog, removed requests, safe cards, refresh failure and recovery.');
} finally { await browser.close(); }

