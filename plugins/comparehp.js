import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

let handler = async (m, { text, usedPrefix, command, reply }) => {
	if (!text || !text.includes('|')) {
		return reply(
			`📱 *PERBANDINGAN SPESIFIKASI HP*\n\n` +
			`Format: *${usedPrefix + command} <HP 1> | <HP 2>*\n` +
			`Example: *${usedPrefix + command} Samsung Galaxy S24 | iPhone 15*`
		);
	}

	const [hp1, hp2] = text.split('|').map(v => v.trim());
	if (!hp1 || !hp2) {
		return reply(`❌ enter name second device that want dibandingkan dipisahkan with symbol '|'!`);
	}

	reply(global.mess?.wait || `⏳ compare spesifikasi ${hp1} vs ${hp2}...`);

	try {
		const apiUrl = global.API('kyzz', '/api/tools/compare-device', { hp1, hp2 }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		const p1 = data.phone1 || {};
		const p2 = data.phone2 || {};
		const sections = data.sections || [];

		if (!p1.title || !p2.title) {
			return reply('❌ Failed find data spesifikasi one of or second device.');
		}

		let out = `📱 *PERBANDINGAN GADGET*\n`;
		out += `1️⃣ *${p1.title}*\n`;
		out += `2️⃣ *${p2.title}*\n\n`;

		sections.slice(0, 8).forEach(sec => {
			out += `📌 *${(sec.section_title || 'Spesifikasi').toUpperCase()}*\n`;
			(sec.items || []).slice(0, 5).forEach(item => {
				out += `• *${item.name || item.title}*:\n`;
				out += `   1️⃣ ${item.val1 || item.phone1 || '-'}\n`;
				out += `   2️⃣ ${item.val2 || item.phone2 || '-'}\n`;
			});
			out += '\n';
		});

		return reply(out.trim());
	} catch (e) {
		console.error('[COMPARE DEVICE ERROR]', e.message);
		return reply(`❌ Failed: ${e.response?.data?.message || e.message}`);
	}
};

handler.help = ['comparehp <hp1> | <hp2>'];
handler.tags = ['tools'];
handler.command =["comparehp", "komparasi"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
