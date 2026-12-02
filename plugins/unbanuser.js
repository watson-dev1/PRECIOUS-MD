import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

const handler = async (m, { text }) => {
  const num = (text || m.quoted?.sender || '').replace(/[^0-9]/g, '')
  if (!num) return m.reply('Tag or sebutkan number target! Example: *.unbanuser 628xxx*')
  const jid = `${num}@s.whatsapp.net`
  const user = databaseApi.getUser(jid)
  user.banned = false
  databaseApi.save()
  await m.reply(`✓ user @${num} successful in-unban.`, null, { mentions: [jid] })
}
handler.help = ['unbanuser <number/@tag>']
handler.tags = ['owner']
handler.command =["unbanuser"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
