import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';

const handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text || !text.startsWith('http')) {
		return reply(
			`🔓 *OUO SHORTLINK BYPASSER* 🚀\n\n` +
			`Format: *${usedPrefix + command} <URL OuO>*` +
			`\nContoh: *${usedPrefix + command} https://ouo.io/xxxx*`
		);
	}

	reply(global.mess?.wait || '⏳ Mem-bypass link OuO...');

	try {
		const apiUrl = global.API('kyzz', '/api/bypass/ouo', { url: text.trim() }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const res = data.result || data.data || data;
		const targetUrl = res.url || res.link || res.destination;

		if (!targetUrl) {
			return reply('❌ Gagal mem-bypass tautan OuO.');
		}

		return reply(
			`🔓 *BYPASS OUO BERHASIL* 🚀\n\n` +
			`• 🔗 *Direct Link:* ${targetUrl}`
		);
	} catch (e) {
		console.error('[BYPASS OUO ERROR]', e.message);
		return reply(`❌ Gagal bypass: ${e.message}`);
	}
};

handler.help = ['bypassouo <url>'];
handler.tags = ['tools'];
handler.command = ["bypassouo", "ouobypass"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["bypassouo", "ouobypass"], category: "Tools" })
