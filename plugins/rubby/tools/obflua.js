import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	let luaCode = text ? text.trim() : '';

	const quoted = m.quoted ? m.quoted : m;
	if (!luaCode && quoted.text) {
		luaCode = quoted.text.trim();
	}

	if (!luaCode) {
		return reply(
			`🔒 *LUA CODE OBFUSCATOR*\n\n` +
			`Format:\n` +
			`• *${usedPrefix + command} <kode_lua>*\n` +
			`• Balas (reply) pesan berisi skrip Lua dengan *${usedPrefix + command}*`
		);
	}

	reply(global.mess?.wait || '⏳ Mengobfuskasi skrip Lua...');

	try {
		const apiUrl = global.API('kyzz', '/api/tools/obf-lua', {}, 'apikey');
		const { data } = await axios.post(apiUrl, { code: luaCode }, { timeout: 35000 });

		const result = data.result || data.obfuscated || data.code || data;
		if (typeof result !== 'string' && !result.code) {
			return reply('❌ Gagal mengobfuskasi skrip Lua.');
		}

		const obfText = typeof result === 'string' ? result : result.code;
		return reply(`\`\`\`lua\n${obfText}\n\`\`\``);
	} catch (e) {
		console.error('[OBF LUA ERROR]', e.message);
		return reply(`❌ Gagal: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['obflua <kode>'];
handler.tags = ['tools'];
handler.command = ["obflua", "luaobf"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["obflua", "luaobf"], category: "Tools" })
