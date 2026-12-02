import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🌐 *WHOIS DOMAIN LOOKUP*\n\n` +
			`Format: *${usedPrefix + command} <nama_domain>*\n` +
			`Example: *${usedPrefix + command} google.com*`
		);
	}

	const domain = text.trim().replace(/^https?:\/\//i, '').split('/')[0];
	reply(global.mess?.wait || '⏳ Fetching information whois...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/whois', { domain }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const res = data.result || data.data || data;
		if (!res || !res.domain) {
			return reply('❌ Domain information was not found.');
		}

		let out = `🌐 *WHOIS DOMAIN INFORMATION*\n\n`;
		out += `• *Domain* : ${res.domain || res.queried_domain}\n`;
		out += `• *Registrar* : ${res.registrar || '-'}\n`;
		out += `• *Creation Date* : ${res.created || '-'}\n`;
		out += `• *date Kedaluwarsa* : ${res.expires || '-'}\n`;
		out += `• *Update last* : ${res.updated || '-'}\n`;
		out += `• *Status* : ${Array.isArray(res.status) ? res.status.slice(0, 2).join(', ') : (res.status || '-')}\n`;

		const ns = res.nameservers || res.name_servers;
		if (Array.isArray(ns) && ns.length > 0) {
			out += `• *Nameservers* :\n  ${ns.slice(0, 4).join('\n  ')}\n`;
		}

		return reply(out.trim());
	} catch (e) {
		console.error('[WHOIS ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['whois <domain>'];
handler.tags = ['tools'];
handler.command =["whoislookup"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
