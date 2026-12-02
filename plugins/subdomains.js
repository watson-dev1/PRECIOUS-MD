import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🔍 *SUBDOMAIN FINDER*\n\n` +
			`Format: *${usedPrefix + command} <domain>*\n` +
			`Example: *${usedPrefix + command} github.com*`
		);
	}

	const domain = text.trim().replace(/^https?:\/\//i, '').split('/')[0];
	reply(global.mess?.wait || '⏳ Searching subdomain...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/subdomains', { domain }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const list = data.subdomains || data.result || [];
		if (!list.length) {
			return reply(`❌ Not found subdomain for domain *${domain}*.`);
		}

		let out = `🔍 *SUBDOMAINS FOR ${domain.toUpperCase()}*\n`;
		out += `total found: *${data.total || list.length} subdomain*\n\n`;

		list.slice(0, 40).forEach((sub, idx) => {
			out += `${idx + 1}. \`${sub}\`\n`;
		});

		if (list.length > 40) {
			out += `\n_...and ${list.length - 40} subdomain others._`;
		}

		return reply(out.trim());
	} catch (e) {
		console.error('[SUBDOMAINS ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['subdomains <domain>'];
handler.tags = ['tools'];
handler.command =["subdomain", "subdomains"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
