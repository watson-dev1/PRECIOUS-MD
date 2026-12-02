import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

const handler = async (m, { text, usedPrefix, command, reply, sock, conn }) => {
	const client = sock || conn;
	if (!text) {
		return reply(
			`🎙️ *ANIME VOICE TTS GENERATOR* 🌸\n\n` +
			`Format: *${usedPrefix + command} <text>*` +
			`\nExample: *${usedPrefix + command} Konnichiwa, watashi wa Angela desu!*\n\n` +
			`_Choose a character using this Format: ${usedPrefix + command} text | karakter_`
		);
	}

	const parts = text.split('|');
	const promptText = parts[0].trim();
	const char = parts[1] ? parts[1].trim() : 'nahida';

	await global.react?.(client, m, '⏳').catch(() => {});
	reply(global.mess?.wait || '⏳ change text into suara anime...');

	try {
		const apiUrl = global.API('kyzz', '/api/audio/anime-tts', { text: promptText, character: char }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 45000 });

		const audioUrl = data.result?.url || data.url || data.audio;
		if (!audioUrl) {
			await global.react?.(client, m, '❌').catch(() => {});
			return reply('❌ Failed generate audio TTS Anime.');
		}

		await global.react?.(client, m, '✅').catch(() => {});
		return await client.sendMessage(m.chat, {
			audio: { url: audioUrl },
			mimetype: 'audio/mp4',
			ptt: true
		}, { quoted: m });
	} catch (e) {
		console.error('[ANIME TTS ERROR]', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ Failed Anime TTS: ${e.message}`);
	}
};

handler.help = ['animetts <text>'];
handler.tags = ['tools'];
handler.command =["animetts", "ttsanime"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
