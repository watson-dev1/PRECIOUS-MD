import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';
import FormData from 'form-data';

const handler = async (m, { usedPrefix, command, reply, sock, conn }) => {
	const client = sock || conn;
	const q = m.quoted ? m.quoted : m;
	const mime = (q.msg || q).mimetype || '';

	if (!/image/.test(mime)) {
		return reply(
			`🪄 *REMOVE BACKGROUND FOTO* ✨\n\n` +
			`Kirim atau balas foto dengan perintah: *${usedPrefix + command}*`
		);
	}

	await global.react?.(client, m, '⏳').catch(() => {});
	reply(global.mess?.wait || '⏳ Menghapus background foto...');

	try {
		const buffer = await q.download?.();
		if (!buffer) return reply('❌ Gagal mengunduh gambar.');

		const form = new FormData();
		form.append('image', buffer, { filename: 'image.png', contentType: mime });

		const apiUrl = `https://api.kyzzz.xyz/api/tools/remove-bg?apikey=kyuuimp`;
		const res = await axios.post(apiUrl, form, {
			headers: form.getHeaders(),
			responseType: 'arraybuffer',
			timeout: 50000
		});

		await global.react?.(client, m, '✅').catch(() => {});
		return await client.sendMessage(m.chat, {
			image: Buffer.from(res.data),
			caption: '🪄 *Background Berhasil Dihapus!* 🎀✨'
		}, { quoted: m });
	} catch (e) {
		console.error('[REMOVE BG ERROR]', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ Gagal menghapus background: ${e.message}`);
	}
};

handler.help = ['removebg (reply foto)'];
handler.tags = ['tools'];
handler.command = ["removebg", "nobg", "hapusbg"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["removebg", "nobg", "hapusbg"], category: "Tools" })
