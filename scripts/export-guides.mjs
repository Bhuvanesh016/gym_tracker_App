import {runInNewContext} from 'node:vm'
import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const guides=runInNewContext(read('movement.js')+'\n'+read('guides.js')+'\n;[...exerciseGuides.values()]')
writeFileSync(process.argv[2]||'guide-data.json',JSON.stringify(guides,null,2))
