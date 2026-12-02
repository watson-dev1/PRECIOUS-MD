import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text) {
		return reply(
			`🔐 *HASH GENERATOR*\n\n` +
			`Format:\n` +
			`• *${usedPrefix + command} <teks>*\n` +
			`• *${usedPrefix + command} <algoritma> | <teks>*\n\n` +
			`Contoh:\n` +
			`• *${usedPrefix + command} halo dunia*\n` +
			`• *${usedPrefix + command} sha256 | halo dunia*\n\n` +
			`_Algoritma tersedia: md5, sha1, sha256, sha512, ripemd160_`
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
			return reply(`❌ Gagal: ${data.message || 'Terjadi kesalahan saat membuat hash.'}`);
		}

		let out = `🔐 *HASH GENERATOR*\n\n`;
		out += `• *Teks* : ${stringText}\n`;
		out += `• *Algoritma* : ${data.algorithm || algorithm}\n`;
		out += `• *Hasil Hash* : \`${data.hash || data.result}\``;

		return reply(out);
	} catch (e) {
		console.error('[HASH ERROR]', e.message);
		return reply(`❌ Gagal: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['hash <teks>', 'hash <algo> | <teks>'];
handler.tags = ['tools'];
handler.command = ["hasher"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["hasher"], category: "Tools" })
