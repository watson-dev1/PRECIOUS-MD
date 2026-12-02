import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

const handler = async (m, { sock, conn, text, args, usedPrefix, command, reply }) => {
	const client = sock || conn;
	let code = text ? text.trim() : '';

	// If quoting a message, use quoted text
	if (!code && m.quoted && m.quoted.text) {
		code = m.quoted.text.trim();
	}

	if (!code) {
		return reply(
			`🛡️ *JAVASCRIPT CODE OBFUSCATOR* 🎀✨\n\n` +
			`Enkripsi and amankan source code JavaScript agar sulit read & didekompilasi.\n\n` +
			`*Usage:*\n` +
			`• \`${usedPrefix + command} <kode_js>\`\n` +
			`• \`${usedPrefix + command} --level <low/medium/high> <kode_js>\`\n` +
			`• or reply/reply to a message that contains code JavaScript with \`${usedPrefix + command}\`\n\n` +
			`*Example:*\n` +
			`\`${usedPrefix + command} console.log("Hello World");\`\n` +
			`\`${usedPrefix + command} --high function add(a, b) { return a + b; }\``
		);
	}

	let level = 'medium';
	if (code.startsWith('--high') || code.startsWith('--level high') || args[0] === 'high') {
		level = 'high';
		code = code.replace(/^(--high|--level\s+high|high)\s*/i, '').trim();
	} else if (code.startsWith('--low') || code.startsWith('--level low') || args[0] === 'low') {
		level = 'low';
		code = code.replace(/^(--low|--level\s+low|low)\s*/i, '').trim();
	} else if (code.startsWith('--medium') || code.startsWith('--level medium') || args[0] === 'medium') {
		level = 'medium';
		code = code.replace(/^(--medium|--level\s+medium|medium)\s*/i, '').trim();
	}

	if (!code) {
		return reply('❌ enter code JavaScript that want diobfuscate!');
	}

	await global.react?.(client, m, '⏳').catch(() => {});
	reply('⏳ *currently mengamankan & obfuscate code JavaScript...*');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/js-obfuscator', {}, 'apikey');
		const res = await axios.post(apiUrl, { code, level }, {
			headers: { 'Content-Type': 'application/json' },
			timeout: 30000
		});

		const data = res.data;
		if (!data || !data.status || !data.result) {
			await global.react?.(client, m, '❌').catch(() => {});
			return reply(`❌ Failed obfuscate code: ${data?.error || 'Tidak ada output dari server'}`);
		}

		const obfusResult = data.result;
		const origLen = data.originalLength || code.length;
		const obfusLen = data.obfuscatedLength || obfusResult.length;
		const outLevel = data.level || level;

		const headerInfo =
			`🛡️ *JS OBFUSCATOR RESULT* 🎀✨\n\n` +
			`• ⚙️ *Level:* \`${outLevel.toUpperCase()}\`\n` +
			`• 📊 *Size Awal:* \`${origLen} character\`\n` +
			`• 🔒 *Size Obfuscated:* \`${obfusLen} character\`\n\n`;

		// If code length is short to medium, send formatted text with copy code button
		if (obfusResult.length <= 3500) {
			const fullCaption = `${headerInfo}\`\`\`javascript\n${obfusResult}\n\`\`\``;

			if (client && typeof client.sendButtons === 'function') {
				try {
					await client.sendButtons(m.chat, {
						text: fullCaption,
						footer: `© ${global.namaBot || 'PRECIOUS-MD'} • JavaScript Obfuscator`,
						buttons: [
							{ copyCode: obfusResult, text: '📋 Salin code Obfuscated' }
						]
					}, { quoted: m });
					await global.react?.(client, m, '✅').catch(() => {});
					return;
				} catch (_) {}
			}

			await reply(fullCaption);
			await global.react?.(client, m, '✅').catch(() => {});
			return;
		}

		// If result is large, send as .js document file
		const fileBuffer = Buffer.from(obfusResult, 'utf-8');
		await client.sendMessage(
			m.chat,
			{
				document: fileBuffer,
				fileName: `obfuscated_${Date.now()}.js`,
				mimetype: 'application/javascript',
				caption: headerInfo + `💡 _Kode result obfuscation too long (${obfusLen} character), sent as file document .js in atas._`
			},
			{ quoted: m }
		);
		await global.react?.(client, m, '✅').catch(() => {});
	} catch (e) {
		console.error('[JS OBFUSCATOR ERROR]:', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ An error occurred saat obfuscate code: ${e.response?.data?.error || e.message}`);
	}
};

handler.help = ['obfuscate <kode_js>'];
handler.tags = ['tools'];
handler.command =["obfuscate"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
