function digits(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 15)
}

async function handler(m, { text }) {
  const target = digits(text) || digits(m.quoted?.sender) || digits(m.mentionedJid?.[0])
  if (target.length < 7) return m.reply(`Usage: ${global.prefix || '.'}wa <number with country code>\nYou can also reply to or mention a contact.`)
  await m.reply(`WhatsApp contact link:\nhttps://wa.me/${target}`)
  try { await m.react?.('✅') } catch {}
}

handler.command = ['wa']
handler.category = 'Tools'
handler.description = 'Create a WhatsApp chat link from a number, mention, or quoted sender.'
export default handler
