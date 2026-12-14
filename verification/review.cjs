const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900}});
const fail=message=>{ console.error(message); process.exitCode=1 };
page.on('pageerror',fail);
page.on('console',m=>{if(m.type()==='error')fail(m.text().slice(-900))});
const solar=process.argv.includes('solar');
const path=require('path'),root=path.resolve('resources');
await page.route('**/*',route=>{
  const u=new URL(route.request().url());
  const file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  return u.hostname==='local.test' && file.startsWith(root+path.sep) && require('fs').existsSync(file)
    ? route.fulfill({path:file}) : route.abort();
});
await page.goto('https://local.test/'+(solar?'solar/':'')+'index.html',{waitUntil:'domcontentloaded'});
for(const id of process.argv.slice(2)){
if(id==='mobile')await page.setViewportSize({width:390,height:844});
else if(id==='search'){
  const box=page.locator('#catalog-search');
  for(const [query,expected] of [['不存在',0],['M 31',1],['比邻星',1],['Proxima',1]]){
    await box.fill(query);
    require('node:assert').strictEqual(await page.locator('.catalog-star-btn:not([hidden])').count(),expected);
  }
  await box.press('Enter');
  await page.waitForSelector('.catalog-star-btn[data-target-id=proxima][aria-current=true]');
  await box.press('Escape');
  await box.fill('星团');
}
else if(solar && id!=='solar')await page.locator('.planet-item[data-id='+id+']').click();
else if(!['map','solar'].includes(id)){
await page.fill('#catalog-search',id);
await page.locator('.catalog-star-btn[data-target-id="'+id+'"]').dblclick();
}
await page.waitForTimeout(4500);
await page.screenshot({path:'verification/review-'+id+'.jpg',quality:90,timeout:60000});
console.log(id);
}
}finally{await browser.close()}
})();
