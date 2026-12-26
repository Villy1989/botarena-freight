import {cpSync,mkdirSync,writeFileSync,readdirSync,readFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildDossier} from './vendor/makefun-game.ts'
const out=process.env.MAKEFUN_OUTPUT_DIR??'/output'
const root=fileURLToPath(new URL('.',import.meta.url))
for(const folder of ['game','screenshots']){
 const src=resolve(root,folder)
 if(resolve(out,folder)===src || resolve(out)===src || resolve(out).startsWith(src+sep))
  throw new Error('Choose a separate output directory')
}
const captures=readdirSync(join(root,'screenshots'))
if(captures.length<3 || captures.length>4)
 throw new Error('Expected three or four Chrome captures')
for(const filename of captures){
 const bytes=readFileSync(join(root,'screenshots',filename))
 if(bytes.length>262144 || bytes.length<24 || bytes.readUInt32BE(0)!==0x89504e47)
  throw new Error('Invalid PNG: '+filename)
 const width=bytes.readUInt32BE(16)
 const height=bytes.readUInt32BE(20)
 if(Math.min(width,height)<480 || Math.max(width,height)>1280)
  throw new Error('Capture outside judge dimensions: '+filename)
}
mkdirSync(out,{recursive:true})
for(const folder of ['game','screenshots'])
 cpSync(new URL('./'+folder,import.meta.url),join(out,folder),{recursive:true})
writeFileSync(join(out,'dossier.json'),buildDossier(out,{
 text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},
 game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000
}))
