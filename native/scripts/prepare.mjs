import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
const base=new URL('../',import.meta.url),root=new URL('../',base),www=new URL('www/',base)
await rm(www,{force:true,recursive:true});await mkdir(www,{recursive:true})
for(const name of ['index.html','app.js','cloud.js','style.css','cloud.css','movement.js','guides.js','icon-192.png','icon-512.png','assets']){
 await cp(new URL(name,root),new URL(name,www),{recursive:true})
}
const index=new URL('index.html',www)
const html=(await readFile(index,'utf8')).replace('<link rel="manifest" href="app.webmanifest">','').replace('<script defer src="config.js">','<script defer src="native-bridge.js"></script>\n<script defer src="config.js">')
await writeFile(index,html)
// Native preview is deliberately local-only. Web config is unchanged.
await writeFile(new URL('config.js',www),"const projectURL='';const publishableKey='';const allowRegistration=false;\n")
await build({entryPoints:[fileURLToPath(new URL('entry.mjs',base))],outfile:fileURLToPath(new URL('native-bridge.js',www)),bundle:true,format:'iife',platform:'browser',target:['safari16','chrome100'],minify:true})
console.log('Prepared offline-only native web assets.')
