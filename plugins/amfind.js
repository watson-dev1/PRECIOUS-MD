import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🎬 *ALIGHT MOTION PRESET FINDER*\n\n` +
			`Format: *${usedPrefix + command} <url_alight_motion>*\n` +
			`Example: *${usedPrefix + command} http://alight.link/...*`
		);
	}

	const url = text.trim();
	reply(global.mess?.wait || '⏳ Fetching details preset Alight Motion...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/amfind', { url }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const res = data.result || data.data || data;
		if (!res) {
			return reply('❌ Failed mendapatkan details preset Alight Motion.');
		}

		let out = `🎬 *ALIGHT MOTION PRESET DETAILS*\n\n`;
		out += `• *title* : ${res.title || res.name || '-'}\n`;
		out += `• *Author* : ${res.author || res.creator || '-'}\n`;
		out += `• *Size* : ${res.size || '-'}\n`;
		if (res.download_url || res.url) out += `• *Link Download* : ${res.download_url || res.url}\n`;

		return reply(out);
	} catch (e) {
		console.error('[AMFIND ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['amfind <url_alight_link>'];
handler.tags = ['tools'];
handler.command =["amfind", "findam"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
