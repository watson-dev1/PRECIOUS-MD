import { rubby } from '../lib/rubby/compat.js'
import databaseApi from '../lib/rubby/database.js'

const handler = async (m) => {
  const chat = databaseApi.getChat(m.chat)
  chat.isBanned = false
  databaseApi.save()
  await m.reply('✓ Chat this successful in-unban, bot will respond again.')
}
handler.help = ['unbanchat']
handler.tags = ['owner']
handler.command =["unmutechat"]
handler.owner = true

export default rubby(handler, { command:[], category: "Owner" })
