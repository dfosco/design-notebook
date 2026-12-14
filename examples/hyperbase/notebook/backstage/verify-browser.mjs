import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, stat, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
// A starter can replace the example projects without inheriting their QA assertions.
if (!existsSync('design/Silo/silo-dashboard.prototype') || !existsSync('design/Loopline/loopline-signup.prototype') || !existsSync('design/Nautilus/nautilus.prototype')) {
  if (process.env.GITHUB_REPOSITORY === 'dfosco/hyperbase') throw Error('Shipped demo projects are missing')
  console.log('Demo-specific checks skipped: this notebook has replaced the example projects.');process.exit(0)
}
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright')
const base = process.argv[2] || '/'
const output = path.resolve('backstage/dist')
const evidence = path.resolve('backstage/browser-evidence')
await mkdir(evidence,{recursive:true})
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jsonl':'application/x-ndjson','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}
const server = createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost')
    if(!url.pathname.startsWith(base)) throw Error('wrong base')
    let file=path.resolve(output,decodeURIComponent(url.pathname.slice(base.length)))
    if(file!==output&&!file.startsWith(output+path.sep)) throw Error('invalid path')
    if((await stat(file)).isDirectory()) file=path.join(file,'index.html')
    const bytes=await readFile(file)
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes)
  } catch {res.writeHead(404);res.end('Not found')}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const staticOrigin='http://127.0.0.1:'+server.address().port
const devOrigin='http://127.0.0.1:4173'
const dev=spawn(process.execPath,['backstage/runtime/bin/notebook.js','dev','--host','127.0.0.1','--port','4173'],{stdio:'inherit'})
async function chooseTheme(page, theme) {
  const trigger=page.getByRole('button',{name:'Switch theme',exact:true})
  const menu=page.getByRole('menu')
  if(await menu.isVisible()) await page.keyboard.press('Escape')
  await menu.waitFor({state:'hidden'})
  await trigger.click()
  const item=page.getByRole('menuitemradio',{name:theme,exact:true})
  await item.waitFor({state:'visible'})
  if(await item.getAttribute('aria-checked')!=='true') await item.click()
  await page.locator('html[data-sb-toolbar-theme="'+theme.toLowerCase()+'"]').waitFor()
  // Base UI radio items may keep a menu open. Dismiss it explicitly.
  if(await menu.isVisible()) await page.keyboard.press('Escape')
  await menu.waitFor({state:'hidden'})
}
async function assertTheme(frame, theme) {
  await frame.locator('html[data-theme="'+theme+'"][data-sb-prototype-theme="'+theme+'"]').waitFor({timeout:15000})
}
let browser
try {
  for(let i=0;i<120;i++){try{if((await fetch(devOrigin+'/__notebook/graph')).ok)break}catch{};if(i===119)throw Error('dev server not ready');await new Promise(r=>setTimeout(r,500))}
  browser=await chromium.launch()
  for(const [mode,origin,prefix] of [['dev',devOrigin,'/'],['static',staticOrigin,base]]){
    const overview=await browser.newPage({viewport:{width:1440,height:900}})
    await overview.goto(origin+prefix,{waitUntil:'domcontentloaded'})
    await overview.getByRole('heading',{name:'Three products, three design projects'}).waitFor({timeout:45000})
    const sidebar=overview.getByRole('complementary',{name:'Notebook pages'})
    for(const title of ['Silo','Loopline','Nautilus']) await sidebar.getByRole('button',{name:new RegExp('^'+title+',')}).waitFor()
    for(const title of ['Chrome Overview','Silo Dashboard','Lowland website','Prototype review','Welcome to Hypercanvas','dist','vendor','public','src']) assert.equal(await sidebar.getByText(title,{exact:true}).count(),0,title)
    assert.equal(await sidebar.getByRole('link',{name:'Design review',exact:true}).count(),3)
    assert.equal(await sidebar.getByRole('link',{name:'Design vision',exact:true}).count(),3)
    await overview.screenshot({path:path.join(evidence,mode+'-notebook.png')})
    for(const route of ['docs/silo-vision','canvas/silo-design-review','docs/loopline-vision','canvas/loopline-design-review','docs/nautilus-vision','canvas/nautilus-design-review']){
      const response=await overview.goto(origin+prefix+route,{waitUntil:'domcontentloaded'})
      assert.equal(response.status(),200,route)
      if(route.startsWith('docs/')){
        const tasks=overview.locator('.doc-renderer .task-list-item input[type=checkbox]')
        await tasks.first().waitFor({timeout:45000})
        assert.equal(await tasks.count(),3,route+' task list count')
        for(const checkbox of await tasks.all()){
          assert.equal(await checkbox.isChecked(),false)
          assert.equal(await checkbox.isDisabled(),true)
          const size=await checkbox.boundingBox()
          assert.ok(size&&size.width>=10&&size.height>=10,'visible checkbox')
        }
        assert.equal(await overview.locator('.doc-renderer li').filter({hasText:/^\s*\[ \]/}).count(),0,'no literal task markers')
        const frames=overview.locator('.doc-widget iframe')
        assert.equal(await frames.count(),5)
        const dark=frames.nth(2)
        await dark.scrollIntoViewIfNeeded()
        await assertTheme(dark.contentFrame(),'dark')
        assert.equal(new URL(await dark.getAttribute('src'),origin).searchParams.get('theme'),'dark')
        assert.ok((await dark.boundingBox()).width<=390,'narrow Doc frame respects authored width')
        if(route==='docs/silo-vision'){
          const primary=frames.first()
          await primary.scrollIntoViewIfNeeded()
          await primary.contentFrame().getByRole('heading',{name:'Utilization',exact:true}).waitFor()
          await overview.waitForFunction(()=>{
            const frame=document.querySelector('.doc-widget iframe')
            return frame?.getBoundingClientRect().height>700
          },{},{timeout:20000})
          await overview.screenshot({path:path.join(evidence,mode+'-silo-doc-height.png')})
        }
        await chooseTheme(overview,'Light')
        await assertTheme(dark.contentFrame(),'dark')
        await chooseTheme(overview,'Dark')
        await assertTheme(dark.contentFrame(),'dark')
      }
    }
    for(const [route,selector] of [['loopline-signup','main'],['nautilus','.nautilus']]){
      await overview.goto(origin+prefix+route,{waitUntil:'domcontentloaded'})
      const frame=overview.frameLocator('iframe.notebook-shell__prototype-frame')
      await frame.locator(selector).first().waitFor({timeout:45000})
      for(const theme of ['Light','Dark']){
        await chooseTheme(overview,theme)
        await assertTheme(frame,theme.toLowerCase())
        await overview.screenshot({path:path.join(evidence,mode+'-'+route+'-'+theme.toLowerCase()+'.png')})
      }
    }
    await overview.close()
    for(const width of [390,1040]){
      const page=await browser.newPage({viewport:{width,height:844},colorScheme:'dark'})
      const errors=[];page.on('pageerror',e=>errors.push(String(e)))
      try {
        await page.goto(origin+prefix+'silo-dashboard',{waitUntil:'domcontentloaded'})
        const frame=page.frameLocator('iframe.notebook-shell__prototype-frame')
        await frame.getByRole('heading',{name:'Utilization',exact:true}).waitFor({timeout:45000})
        await frame.getByRole('combobox',{name:'Chart type',exact:true}).selectOption('line')
        const before=await frame.locator('.silo-kpi-value').first().textContent()
        await frame.getByRole('combobox',{name:'Project',exact:true}).selectOption('api')
        const after=await frame.locator('.silo-kpi-value').first().textContent()
        assert.notEqual(before,after,'project filter must change data')
        await chooseTheme(page,'Light')
        await assertTheme(frame,'light')
        assert.equal(await frame.locator('.silo-dashboard').evaluate(el=>getComputedStyle(el).colorScheme),'light')
        assert.equal(await frame.getByRole('combobox',{name:'Project',exact:true}).inputValue(),'api','theme must preserve interaction state')
        await page.screenshot({path:path.join(evidence,mode+'-silo-light-'+width+'.png')})
        await chooseTheme(page,'Dark')
        await assertTheme(frame,'dark')
        assert.equal(await frame.locator('.silo-dashboard').evaluate(el=>getComputedStyle(el).colorScheme),'dark')
        assert.equal(await frame.getByRole('combobox',{name:'Chart type',exact:true}).inputValue(),'line')
        const layout=await frame.locator('.silo-dashboard').evaluate(el=>{
          const nav=el.querySelector('.silo-nav'),main=el.querySelector('.silo-main')
          const a=nav.getBoundingClientRect(),b=main.getBoundingClientRect()
          return {width:el.clientWidth,scrollWidth:el.scrollWidth,mainWidth:main.clientWidth,mainScroll:main.scrollWidth,navBottom:a.bottom,mainTop:b.top}
        })
        assert.ok(layout.scrollWidth<=layout.width+1,JSON.stringify(layout))
        assert.ok(layout.mainScroll<=layout.mainWidth+1,JSON.stringify(layout))
        if(width===390)assert.ok(layout.navBottom<=layout.mainTop+1,'mobile navigation must be above the content')
        await page.screenshot({path:path.join(evidence,mode+'-silo-'+width+'.png')})
        await frame.getByRole('link',{name:'Projects',exact:true}).click()
        await frame.getByRole('heading',{name:'Projects',exact:true}).waitFor()
        await frame.getByRole('link',{name:'API gateway',exact:true}).waitFor()
        const projectLayout=await frame.locator('.silo-main').evaluate(el=>({width:el.clientWidth,scrollWidth:el.scrollWidth}))
        assert.ok(projectLayout.scrollWidth<=projectLayout.width+1,JSON.stringify(projectLayout))
        await page.screenshot({path:path.join(evidence,mode+'-projects-'+width+'.png')})
        assert.deepEqual(errors,[])
      } catch(error) {
        await page.screenshot({path:path.join(evidence,mode+'-failure-'+width+'.png')}).catch(()=>{})
        throw error
      } finally {await page.close()}
    }
  }
} finally {await browser?.close();dev.kill();server.close()}
console.log('Portable dev and static theme, task list, Doc height and Silo browser checks passed')
