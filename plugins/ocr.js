import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import FormData from 'form-data';

let handler = async (m, { usedPrefix, command, reply }) => {
	const quoted = m.quoted ? m.quoted : m;
	const mime = quoted.mimetype || quoted.msg?.mimetype || '';

	if (!/image/i.test(mime)) {
		return reply(
			`📝 *OPTICAL CHARACTER RECOGNITION (OCR)*\n\n` +
			`Format: Reply (reply) image text with *${usedPrefix + command}*\n` +
			`_Mengekstrak text that contained in in image._`
		);
	}

	reply(global.mess?.wait || '⏳ extract text from image...');

	try {
		const buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download();
		if (!buffer || !Buffer.isBuffer(buffer)) {
			return reply('❌ Failed download image.');
		}

		const form = new FormData();
		form.append('file', buffer, { filename: 'ocr.jpg', contentType: 'image/jpeg' });

		const apiUrl = global.API('kyzz', '/api/tools/ocr', {}, 'apikey');
		const { data } = await axios.post(apiUrl, form, {
			headers: { ...form.getHeaders() },
			timeout: 45000
		});

		const textResult = data.text || data.result || data.data;
		if (!textResult || (typeof textResult === 'string' && !textResult.trim())) {
			return reply('❌ None text that successful read from image.');
		}

		let out = `📝 *OCR TEXT RESULTS*\n\n`;
		out += typeof textResult === 'string' ? textResult.trim() : JSON.stringify(textResult, null, 2);

		return reply(out);
	} catch (e) {
		console.error('[OCR ERROR]', e.message);
		return reply(`❌ Failed extract text: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['ocr [reply photo]'];
handler.tags = ['tools'];
handler.command =["ocr", "imagetotext"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
