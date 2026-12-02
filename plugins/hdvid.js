import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import FormData from 'form-data';

let handler = async (m, { sock, conn, usedPrefix, command, reply }) => {
	const client = sock || conn;
	const quoted = m.quoted ? m.quoted : m;
	const mime = quoted.mimetype || quoted.msg?.mimetype || '';

	if (!/video/i.test(mime)) {
		return reply(
			`🎬 *HD video ENHANCER*\n\n` +
			`Format: Reply (reply) video with *${usedPrefix + command}*\n` +
			`_Meningkatkan resolusi and ketajaman video._`
		);
	}

	reply(global.mess?.wait || '⏳ currently enhance kualitas video (membutuhkan time beberapa saat)...');

	try {
		const buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download();
		if (!buffer || !Buffer.isBuffer(buffer)) {
			return reply('❌ Failed download video.');
		}

		const form = new FormData();
		form.append('file', buffer, { filename: 'input.mp4', contentType: 'video/mp4' });

		const apiUrl = global.API('kyzz', '/api/tools/hdvid', {}, 'apikey');
		const res = await axios.post(apiUrl, form, {
			headers: { ...form.getHeaders() },
			responseType: 'arraybuffer',
			timeout: 120000
		});

		const contentType = res.headers['content-type'] || '';
		if (contentType.includes('application/json')) {
			const json = JSON.parse(Buffer.from(res.data).toString('utf-8'));
			if (json.video_url || json.url || json.result) {
				return await client.sendMessage(m.chat, {
					video: { url: json.video_url || json.url || json.result },
					caption: '✨ video successful ditingkatkan to kualitas HD!'
				}, { quoted: m });
			}
			return reply(`❌ Failed: ${json.message || 'Unable to enhance the video.'}`);
		}

		await client.sendMessage(m.chat, {
			video: Buffer.from(res.data),
			caption: '✨ video successful ditingkatkan to kualitas HD!'
		}, { quoted: m });

	} catch (e) {
		console.error('[HDVID ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['hdvid [reply video]'];
handler.tags = ['tools'];
handler.command =["hdvid", "enhancevid"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
