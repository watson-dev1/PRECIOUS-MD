import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import FormData from 'form-data';

const handler = async (m, { usedPrefix, command, reply, sock, conn }) => {
	const client = sock || conn;
	const q = m.quoted ? m.quoted : m;
	const mime = (q.msg || q).mimetype || '';

	if (!/audio|video/.test(mime)) {
		return reply(
			`🎙️ *TRANSCRIBE audio / SUARA to text* 📝\n\n` +
			`Send a voice note/audio or reply to an audio message with the command: *${usedPrefix + command}*`
		);
	}

	await global.react?.(client, m, '⏳').catch(() => {});
	reply(global.mess?.wait || '⏳ Menerjemahkan rekaman suara to text...');

	try {
		const buffer = await q.download?.();
		if (!buffer) return reply('❌ Failed to download audio.');

		const form = new FormData();
		form.append('audio', buffer, { filename: 'audio.mp3', contentType: mime });

		const apiUrl = `https://api.kyzzz.xyz/api/tools/transcribe?apikey=kyuuimp`;
		const { data } = await axios.post(apiUrl, form, {
			headers: form.getHeaders(),
			timeout: 60000
		});

		const res = data.result || data.text || data.data || data;
		const transcriptText = typeof res === 'string' ? res : (res.text || res.transcript || JSON.stringify(res));

		await global.react?.(client, m, '✅').catch(() => {});
		return reply(`📝 *result TRANSKRIP SUARA:*\n\n"${transcriptText}"`);
	} catch (e) {
		console.error('[TRANSCRIBE ERROR]', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ Failed to transcribe audio: ${e.message}`);
	}
};

handler.help = ['transcribe (reply audio)'];
handler.tags = ['tools'];
handler.command =["transcribe", "voicetotext", "suaraketeks"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
