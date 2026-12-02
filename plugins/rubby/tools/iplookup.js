import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';

const handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
	const client = conn || sock || global.mainSock;
	if (!text) {
		return reply(`🔎 *🌸 ɪᴘ ʟᴏᴏᴋᴜᴘ / ᴡʜᴏɪs ɪᴘ 🌸*\n\n✨ ᴋᴇᴛɪᴋ ᴀʟᴀᴍᴀᴛ ɪᴘ ʏᴀɴɢ ᴍᴀᴜ ᴋᴀᴋᴀᴋ ᴄᴇᴋ ʏᴀᴀ~ ✨ ✨\n\n*ᴄᴏɴᴛᴏʜ:*\n*${usedPrefix + command} 1.1.1.1*\n*${usedPrefix + command} 8.8.8.8*`);
	}

	const ip = text.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');

	await global.react(client, m, 'loading');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/ip-lookup', { ip }, 'apikey');
		const { data: res } = await axios.get(apiUrl, { timeout: 20000 });

		if (!res || !res.status || !res.result) {
			await global.react(client, m, 'error');
			return reply(`❌ Informasi IP *"${ip}"* tidak ditemukan.`);
		}

		const data = res.result;

		let caption = `🌐 *✨ ʜᴀsɪʟ ɪᴘ ʟᴏᴏᴋᴜᴘ ✨*\n\n`;
		caption += `📌 *📌 *ɪᴘ ᴀᴅᴅʀᴇss:** ${data.ip || ip}\n`;
		caption += `🏳️ *🏳️ *ɴᴇɢᴀʀᴀ:** ${data.country || '-'} (${data.country_code || '-'})\n`;
		caption += `🏙️ *Wilayah/Provinsi:* ${data.region || '-'}\n`;
		caption += `🏢 *Kota:* ${data.city || '-'}\n`;
		caption += `📮 *Kode Pos:* ${data.zip || '-'}\n`;
		caption += `🧭 *🧭 *ᴋᴏᴏʀᴅɪɴᴀᴛ:** Lat ${data.latitude ?? '-'}, Lon ${data.longitude ?? '-'}\n`;
		caption += `⏰ *Zona Waktu:* ${data.timezone || '-'}\n`;
		caption += `📡 *🏢 *ɪsᴘ:** ${data.isp || '-'}\n`;
		caption += `🏢 *🌐 *ᴏʀɢᴀɴɪsᴀsɪ:** ${data.org || '-'}\n`;
		caption += `🔢 *AS:* ${data.as || '-'}\n\n`;
		caption += `꒰ © PRECIOUS-MD ꒱`;

		await reply(caption.trim());
		await global.react(client, m, 'success');
	} catch (e) {
		console.error('[IP LOOKUP ERROR]', e.message);
		await global.react(client, m, 'error');
		return reply(`❌ ᴀᴅᴀ ʏᴀɴɢ ᴇʀʀᴏʀ ɴɪʜ 🥺 saat memeriksa IP: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['iplookup <ip>', 'cekip <ip>', 'ipinfo <ip>'];
handler.tags = ['tools'];
handler.command = ["cekip", "whoisip"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["cekip", "whoisip"], category: "Tools" })
