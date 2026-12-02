import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';
import FormData from 'form-data';

let handler = async (m, { sock, conn, usedPrefix, command, reply }) => {
	const client = sock || conn;
	const quoted = m.quoted ? m.quoted : m;
	const mime = quoted.mimetype || quoted.msg?.mimetype || '';

	if (!/video/i.test(mime)) {
		return reply(
			`🎬 *HD VIDEO ENHANCER*\n\n` +
			`Format: Balas (reply) video dengan *${usedPrefix + command}*\n` +
			`_Meningkatkan resolusi dan ketajaman video._`
		);
	}

	reply(global.mess?.wait || '⏳ Sedang meningkatkan kualitas video (membutuhkan waktu beberapa saat)...');

	try {
		const buffer = typeof quoted.download === 'function' ? await quoted.download() : await m.download();
		if (!buffer || !Buffer.isBuffer(buffer)) {
			return reply('❌ Gagal mengunduh video.');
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
					caption: '✨ Video berhasil ditingkatkan ke kualitas HD!'
				}, { quoted: m });
			}
			return reply(`❌ Gagal: ${json.message || 'Tidak dapat meningkatkan video.'}`);
		}

		await client.sendMessage(m.chat, {
			video: Buffer.from(res.data),
			caption: '✨ Video berhasil ditingkatkan ke kualitas HD!'
		}, { quoted: m });

	} catch (e) {
		console.error('[HDVID ERROR]', e.message);
		return reply(`❌ Gagal: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['hdvid [reply video]'];
handler.tags = ['tools'];
handler.command = ["hdvid", "enhancevid"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["hdvid", "enhancevid"], category: "Tools" })
