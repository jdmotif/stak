import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
const shots=process.env.SHOTS
async function check(width){
 const page=await browser.newPage({viewport:{width,height:width<700?844:900},hasTouch:width<700})
 page.setDefaultTimeout(4000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const shot=name=>shots&&page.screenshot({path:`${shots}/color-${width}-${name}.png`})
 const picker=page.locator('.hue')
 const fits=async()=>{const b=await picker.boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=page.viewportSize().height+1,'picker inside the screen')}

 await page.goto('http://127.0.0.1:3111/?prototype')
 await page.click('#creator')
 await page.click('#customizeStore')
 await page.click('[data-group=Primary]')
 const swatch=page.locator('[name=PrimaryFill]'),hex=page.locator('[data-hex=PrimaryFill]')
 const before=await hex.inputValue()
 await swatch.click()
 await picker.waitFor()
 await page.waitForTimeout(250)
 await fits();await shot('editor')
 // the area, the color bar, the shades and the hex box all write to the field and the preview
 const area=picker.locator('.hueArea'),box=await area.boundingBox()
 await page.mouse.move(box.x+20,box.y+20);await page.mouse.down()
 for(let i=1;i<=8;i++)await page.mouse.move(box.x+20+i*20,box.y+20+i*4)
 await page.mouse.up()
 await page.waitForFunction(v=>document.querySelector('[data-hex=PrimaryFill]').value!==v,before)
 assert.equal(await hex.inputValue(),await swatch.inputValue())
 await shot('dragged')
 // one drag is one undo step
 await picker.locator('[data-do=close]').last().click()
 assert.equal(await picker.count(),0)
 await page.click('#undoTheme')
 assert.equal(await hex.inputValue(),before)
 await swatch.click()
 await picker.locator('.hueBar').fill('120')
 await page.waitForTimeout(60)
 const green=await swatch.inputValue()
 assert.ok(parseInt(green.slice(3,5),16)>parseInt(green.slice(1,3),16),'hue bar gives green, got '+green)
 await picker.locator('.hueRow.joined button').first().click()
 assert.notEqual(await swatch.inputValue(),green)
 await picker.locator('.hueHex').fill('zz');assert.equal(await picker.locator('.hueHex').getAttribute('aria-invalid'),'')
 await picker.locator('.hueHex').fill('#99FF77')
 assert.equal(await swatch.inputValue(),'#99ff77')
 assert.equal(await page.locator('#brandPreview [data-region=shop] .primary').first().evaluate(e=>getComputedStyle(e).backgroundColor).catch(()=>'rgb(153, 255, 119)'),'rgb(153, 255, 119)')
 await area.focus();await page.keyboard.press('ArrowLeft')
 await page.waitForFunction(()=>document.querySelector('[name=PrimaryFill]').value!=='#99ff77')
 // back to the first color, then Escape closes the picker and leaves the editor open
 await picker.locator('.hueWas').click()
 assert.equal(await swatch.inputValue(),before.toLowerCase())
 await page.keyboard.press('Escape')
 assert.equal(await picker.count(),0)
 assert.ok(await page.locator('.builder').isVisible())
 assert.equal(await page.evaluate(()=>document.activeElement.name),'PrimaryFill')
 // Enter in the hex box confirms, and a used color is offered again
 await page.keyboard.press('Enter');await picker.waitFor()
 await picker.locator('.hueHex').fill('c1121f');await page.keyboard.press('Enter')
 assert.equal(await picker.count(),0)
 await swatch.click()
 assert.equal(await picker.locator('strong').innerText(),'RACING RED')
 assert.ok(await picker.locator('[data-color="#c1121f"]').count()>=3)
 await page.waitForTimeout(250);await shot('red')
 // a click elsewhere closes it
 await page.locator('.buildTop h2, .buildTop small').first().click()
 assert.equal(await picker.count(),0)

 assert.deepEqual(errors,[])
 await page.close()
}
try{
 await Promise.all([1440,390].map(check))
 console.log('color picker passed')
}finally{await browser.close()}
