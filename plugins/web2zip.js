import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🗜️ *WEB to ZIP CLONER*\n\n` +
			`Format: *${usedPrefix + command} <url_website>*\n` +
			`Example: *${usedPrefix + command} https://example.com*`
		);
	}

	let targetUrl = text.trim();
	if (!/^https?:\/\//i.test(targetUrl)) targetUrl = 'https://' + targetUrl;

	reply(global.mess?.wait || '⏳ download aset & mengemas website into ZIP...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/web2zip', {}, 'apikey');
		const { data } = await axios.post(apiUrl, {
			url: targetUrl,
			rename_assets: true,
			save_structure: true
		}, { timeout: 60000 });

		const res = data.result || data.data || data;
		if (!res || (!res.zip_url && !res.download_url && !res.url)) {
			return reply(`❌ Failed: ${data.message || 'Unable to convert the website to a ZIP file.'}`);
		}

		const zipLink = res.zip_url || res.download_url || res.url;
		let out = `🗜️ *WEBSITE to ZIP ARCHIVE*\n\n`;
		out += `• *Website* : ${targetUrl}\n`;
		out += `• *Size* : ${res.size || '-'}\n\n`;
		out += `📥 *Link Download ZIP*:\n${zipLink}`;

		return reply(out);
	} catch (e) {
		console.error('[WEB2ZIP ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['web2zip <url>'];
handler.tags = ['tools'];
handler.command =["web2zip"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
