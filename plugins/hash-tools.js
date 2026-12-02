import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🔐 *HASH GENERATOR*\n\n` +
			`Format:\n` +
			`• *${usedPrefix + command} <text>*\n` +
			`• *${usedPrefix + command} <algoritma> | <text>*\n\n` +
			`Example:\n` +
			`• *${usedPrefix + command} halo world*\n` +
			`• *${usedPrefix + command} sha256 | halo world*\n\n` +
			`_Algoritma available: md5, sha1, sha256, sha512, ripemd160_`
		);
	}

	let algorithm = 'md5';
	let stringText = text.trim();

	if (text.includes('|')) {
		const parts = text.split('|').map(v => v.trim());
		if (parts.length >= 2) {
			algorithm = parts[0].toLowerCase();
			stringText = parts.slice(1).join(' ');
		}
	}

	reply(global.mess?.wait || '⏳ Mengenerate hash...');
	try {
		const apiUrl = global.API('kyzz', '/api/tools/hash', {}, 'apikey');
		const { data } = await axios.post(apiUrl, {
			text: stringText,
			algorithm
		}, { timeout: 30000 });

		if (!data.status) {
			return reply(`❌ Failed: ${data.message || 'An error occurred while generating the hash.'}`);
		}

		let out = `🔐 *HASH GENERATOR*\n\n`;
		out += `• *Text* : ${stringText}\n`;
		out += `• *Algoritma* : ${data.algorithm || algorithm}\n`;
		out += `• *result Hash* : \`${data.hash || data.result}\``;

		return reply(out);
	} catch (e) {
		console.error('[HASH ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['hash <text>', 'hash <algo> | <text>'];
handler.tags = ['tools'];
handler.command =["hasher"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
