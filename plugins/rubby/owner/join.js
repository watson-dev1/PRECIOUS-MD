import { rubby } from '../../../lib/rubby/compat.js'
const handler = async (m, { sock, conn, text, reply, usedPrefix, command }) => {
	const client = conn || sock
	if (!text) {
		return reply(
			`📌 *Usage:*\n\n` +
			`• *${usedPrefix + command} <link_grup>*\n` +
			`  _Contoh: ${usedPrefix + command} https://chat.whatsapp.com/ExAmPlEcOdE123_\n\n` +
			`• *${usedPrefix + command} <code_invite>*\n` +
			`  _Contoh: ${usedPrefix + command} ExAmPlEcOdE123_`
		)
	}

	const linkRegex = /chat\.whatsapp\.com\/([0-9A-Za-z_-]{18,26})/i
	let match = text.match(linkRegex)

	let inviteCode = ''
	if (match) {
		inviteCode = match[1]
	} else {
		inviteCode = text.trim().split('/').pop().split('?')[0].replace(/[^0-9A-Za-z_-]/g, '')
	}

	if (!inviteCode || inviteCode.length < 15) {
		return reply('❌ Invalid group invite link or code!')
	}

	try {
		await reply('🔄 Attempting to join the group...')
		const res = await client.groupAcceptInvite(inviteCode)

		if (res) {
			reply(`✅ Successfully joined the group!\n🆔 JID: \`${res.endsWith('@g.us') ? res : res + '@g.us'}\``)
		} else {
			reply('✅ Successfully sent a request to join the group.')
		}
	} catch (err) {
		console.error('[JOIN ERROR]', err)
		const errMsg = err?.output?.payload?.message || err?.message || String(err)
		if (errMsg.includes('bad-request')) {
			reply('❌ *Failed to join:* The invite link is invalid, expired, or the bot has been removed from the group.')
		} else if (errMsg.includes('not-authorized')) {
			reply('❌ *Failed to join:* The bot is banned from this group or the group requires admin approval.')
		} else {
			reply(`❌ Failed to join ke grup:\n${errMsg}`)
		}
	}
}

handler.help = ['join <link/code>']
handler.tags = ['owner']
handler.command = ["joingroup"]
handler.owner = true
handler.register = true
handler.noJadiBot = true

export default rubby(handler, { command: ["joingroup"], category: "Owner" })
