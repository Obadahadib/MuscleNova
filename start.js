// For the optional desktop shortcuts. Start the server at the project root
// and wait for its own listening event before opening the local URL.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

export function browserCommand(platform,url){
  const local=new URL(url)
  if(local.origin!==url||local.hostname!=='127.0.0.1'||local.protocol!=='http:')throw Error('Local URL required')
  return [platform==='win32'?'explorer.exe':platform==='darwin'?'open':'xdg-open',[url]]
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  process.chdir(fileURLToPath(new URL('.',import.meta.url)))
  if(Number(process.versions.node.split('.')[0])<24){
    console.error('Install Node.js 24 from https://nodejs.org/en/download and try again.')
    process.exitCode=1
  }else{
    const {server}=await import('./server.js')
    server.once('listening',()=>{
      const url='http://127.0.0.1:'+server.address().port
      console.log('Keep this window open. Press Ctrl+C to stop MuscleNova.')
      if(process.argv.includes('--no-browser'))return
      const [program,args]=browserCommand(process.platform,url)
      const browser=spawn(program,args,{stdio:'ignore',shell:false})
      browser.once('error',()=>console.log('Open '+url+' in your browser.'))
      browser.unref()
    })
  }
}
