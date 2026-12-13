import {chromium} from 'playwright-core'
import {writeFileSync, mkdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const preview = process.argv.slice(2).map(Number)
const browser = await chromium.launch({
  executablePath:process.env.CHROME || '/usr/local/bin/chromium',
  args:['--no-sandbox','--enable-unsafe-swiftshader','--allow-file-access-from-files','--disable-dev-shm-usage']
})
try {
  const page = await browser.newPage()
  page.on('console', msg=>console.log(msg.text()))
  page.on('pageerror', console.error)
  await page.goto(pathToFileURL(resolve('index.html')).href+'?render=1')
  await page.waitForFunction(()=>window.frameReady,undefined,{timeout:60000})
  const frame = async n=>Buffer.from(await page.evaluate(t=>{
    window.draw(t)
    return document.querySelector('canvas').toDataURL('image/jpeg',.985).split(',')[1]
  },n),'base64')
  if(preview.length) {
    mkdirSync('proof',{recursive:true})
    for(const n of preview) writeFileSync(`proof/${n}.jpg`,await frame(n))
  } else {
    const ff = spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','pipe:0','-i','soundtrack.m4a','-map','0:v','-map','1:a','-c:a','copy','-metadata','comment=Audio: elevenlabs.io | Noncommercial use only','-movie_timescale','48000','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-threads','3','-crf','16','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','appara-motion-study.mp4'],{stdio:['pipe','inherit','inherit']})
    const done=once(ff,'close')
    for(let n=0;n<737;n++){
      if(!ff.stdin.write(await frame(n)))await once(ff.stdin,'drain')
      if(n%100===0)console.log(n,'/ 737')
    }
    ff.stdin.end()
    if((await done)[0])throw new Error('Encoding failed')
  }
} finally {
  await browser.close()
}
