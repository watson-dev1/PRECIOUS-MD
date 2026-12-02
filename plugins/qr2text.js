import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import { uploadMedia, pomf } from '../lib/rubby/src/Uploader.js';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	let qrUrl = text ? text.trim() : '';

	const quoted = m.quoted ? m.quoted : m;
	const mime = quoted.mimetype || quoted.msg?.mimetype || '';

	if (!qrUrl && /image/i.test(mime)) {
		reply(global.mess?.wait || '⏳ upload image QR...');
		try {
			const buf = typeof quoted.download === 'function' ? await quoted.download() : await m.download();
			if (buf) {
				qrUrl = await uploadMedia(buf).catch(() => pomf(buf));
			}
		} catch (err) {
			console.error('[QR2TEXT UPLOAD ERROR]', err);
		}
	}

	if (!qrUrl) {
		return reply(
			`📷 *QR CODE to TEXT*\n\n` +
			`Format:\n` +
			`• Reply image QR Code with *${usedPrefix + command}*\n` +
			`• *${usedPrefix + command} <url_gambar_qr>*\n\n` +
			`Example: *${usedPrefix + command} https://example.com/qr.png*`
		);
	}

	reply(global.mess?.wait || '⏳ read QR code...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/qr2text', { url: qrUrl }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const resultText = data.text || data.result;
		if (!resultText) {
			return reply('❌ None text / QR code that detected on image.');
		}

		let out = `📷 *result BACA QR CODE*\n\n`;
		out += `\`\`\`${resultText}\`\`\``;

		return reply(out);
	} catch (e) {
		console.error('[QR2TEXT ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['qr2text [reply photo / url]'];
handler.tags = ['tools'];
handler.command =["qr2text", "readqr"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
