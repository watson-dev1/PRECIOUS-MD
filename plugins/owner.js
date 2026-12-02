import fs from 'fs';import path from 'path'
const file=path.join(process.cwd(),'database','owner.json')
let handler=async(m)=>{let list=[];try{list=JSON.parse(fs.readFileSync(file,'utf8'))}catch{};const dev=[...new Set((global.developerNumbers||[]).map(x=>String(x).replace(/\D/g,'')))];const temp=list.filter(x=>!dev.includes(String(x).replace(/\D/g,'')));return m.reply(`*PRECIOUS-MD Owner Tiers*\n\n👑 Permanent developers\n${dev.join('\n')||'Not configured'}\n\n🤝 Temporary owners\n${temp.map(x=>String(x).split('@')[0]).join('\n')||'None'}`)}
handler.command=['panelowners', 'sudo'];handler.owner=true;export default handler
