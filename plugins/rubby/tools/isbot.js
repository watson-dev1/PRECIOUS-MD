import { rubby } from '../../../lib/rubby/compat.js'
import { getDevice } from '../../../lib/rubby/baileys-shim.js';
import { isBotMessage } from '../../../lib/rubby/src/detectbot.js';
import { getActiveThumbBuffer } from '../../../lib/rubby/src/thumb.js';

const parseDeviceDetailed = (msgId, isBot) => {
	const raw = getDevice(msgId) || 'unknown';
	if (isBot) return 'WhatsApp Bot (Baileys / Multi-Device)';
	switch (raw.toLowerCase()) {
		case 'android':
			return 'Android (Official WhatsApp)';
		case 'ios':
			return 'iOS / iPhone (Official WhatsApp)';
		case 'web':
			return 'WhatsApp Web (Browser)';
		case 'desktop':
			return 'WhatsApp Desktop (Windows / Mac)';
		default:
			return raw.charAt(0).toUpperCase() + raw.slice(1);
	}
};

const handler = async (m, { sock, conn, reply }) => {
	const client = sock || conn || global.mainSock;
	const targetMsg = m.quoted ? m.quoted : m;
	const targetSender = targetMsg.sender || targetMsg.key?.participant || (targetMsg.key?.fromMe ? (client.decodeJid ? client.decodeJid(client.user?.id || '') : client.user?.id) : m.sender);
	const targetNumber = (targetSender || '').replace(/[^0-9]/g, '');

	const analysis = isBotMessage(targetMsg, client);
	const detailedDevice = parseDeviceDetailed(analysis.msgId, analysis.isBot);

	const status = analysis.isBot
		? `🤖 *ʙᴏᴛ* (${analysis.confidence}%)`
		: `👤 *ʜᴜᴍᴀɴ* (${100 - analysis.confidence}%)`;

	const captionText = `🤖 *ᴅᴇᴛᴇᴋsɪ ʙᴏᴛ & ᴅᴇᴠɪᴄᴇ* ✨\n\n` +
		`• 👤 *ᴛᴀʀɢᴇᴛ:* @${targetNumber}\n` +
		`• 📊 *sᴛᴀᴛᴜs:* ${status}\n` +
		`• 📱 *ᴅᴇᴠɪᴄᴇ:* ${detailedDevice}\n` +
		`• 🆔 *ᴍᴇssᴀɢᴇ ɪᴅ:* \`${analysis.msgId}\`\n` +
		`• 📑 *ᴛɪᴘᴇ ᴘᴇsᴀɴ:* \`${analysis.msgType}\``;

	const thumbBuffer = await getActiveThumbBuffer().catch(() => null);

	try {
		if (client && typeof client.sendButtons === 'function') {
			await client.sendButtons(m.chat, {
				location: {
					degreesLatitude: 0,
					degreesLongitude: 0,
					name: '🤖 Deteksi Bot & Device',
					address: `Target: @${targetNumber} • Status: ${analysis.isBot ? 'BOT' : 'HUMAN'}`,
					jpegThumbnail: thumbBuffer
				},
				text: '',
				footer: captionText,
				contextInfo: {
					mentionedJid: [targetSender]
				}
			}, {
				quoted: m,
				mentions: [targetSender]
			});
		} else {
			await client.sendMessage(m.chat, {
				location: {
					degreesLatitude: 0,
					degreesLongitude: 0,
					name: '🤖 Deteksi Bot & Device',
					address: `Target: @${targetNumber} • Status: ${analysis.isBot ? 'BOT' : 'HUMAN'}`,
					jpegThumbnail: thumbBuffer
				},
				caption: captionText,
				mentions: [targetSender],
				contextInfo: {
					mentionedJid: [targetSender]
				}
			}, { quoted: m });
		}
	} catch (e) {
		console.error('[ISBOT ERROR]', e);
		return await reply(captionText, { mentions: [targetSender] });
	}
};

handler.help = ['isbot', 'cekdevice'];
handler.tags = ['tools'];
handler.command = ["isbot", "cekbot", "botcheck", "cekdevice", "device"];
handler.category = 'tools';
handler.description = 'Cek apakah suatu akun/pesan adalah Bot atau Human beserta detail device pengirim';
handler.register = true;

handler.limit = true;

export default rubby(handler, { command: ["isbot", "cekbot", "botcheck", "cekdevice", "device"], category: "Tools" })
