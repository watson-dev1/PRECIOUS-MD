import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	const nik = (text || '').replace(/[^0-9]/g, '');

	if (nik.length !== 16) {
		return reply(
			`🇮🇩 *CEK information NIK KTP*\n\n` +
			`Format: *${usedPrefix + command} <16_digit_nik>*\n` +
			`Example: *${usedPrefix + command} 3201010101900001*\n\n` +
			`_This feature decodes the regional code, date of birth, gender, and age based on the national ID numbering standard Kemendagri._`
		);
	}

	reply(global.mess?.wait || '⏳ Menganalisis NIK...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/nik', { nik }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const res = data.result || data.data || data;
		if (!res) {
			return reply('❌ Failed process NIK.');
		}

		let out = `🇮🇩 *information NIK KTP*\n\n`;
		out += `• *NIK* : \`${res.nik || nik}\`\n`;
		out += `• *type gender* : ${res.gender || res.jenis_kelamin || '-'}\n`;
		out += `• *Date of Birth* : ${res.birth_date || res.tgl_lahir || '-'}\n`;
		out += `• *age* : ${res.age || res.usia || '-'}\n`;
		out += `• *Zodiak* : ${res.zodiac || res.zodiak || '-'}\n\n`;

		out += `📍 *region Pendaftaran*:\n`;
		out += `• *province* : ${res.province || res.provinsi || '-'}\n`;
		out += `• *Kabupaten/Kota* : ${res.city || res.kabupaten || res.kota || '-'}\n`;
		out += `• *Kecamatan* : ${res.district || res.kecamatan || '-'}\n`;
		out += `• *code Pos* : ${res.postal_code || res.kodepos || '-'}`;

		return reply(out);
	} catch (e) {
		console.error('[NIK PARSER ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['ceknik <16_digit_nik>'];
handler.tags = ['tools'];
handler.command =["ceknik", "nik"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
