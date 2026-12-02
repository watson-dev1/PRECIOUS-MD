import { rubby } from '../../../lib/rubby/compat.js'
import databaseApi from '../../../lib/rubby/database.js'

const handler = async (m) => {
  const chat = databaseApi.getChat(m.chat)
  chat.isBanned = true
  databaseApi.save()
  await m.reply('✓ Chat ini berhasil dibanned dari respon bot.')
}
handler.help = ['banchat']
handler.tags = ['owner']
handler.command = ["mutechat"]
handler.owner = true

export default rubby(handler, { command: ["mutechat"], category: "Owner" })
