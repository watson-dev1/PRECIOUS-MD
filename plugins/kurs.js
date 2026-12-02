import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';

const POPULAR_CURRENCIES = [
	{ code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
	{ code: 'EUR', name: 'Euro', flag: '🇪🇺' },
	{ code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
	{ code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
	{ code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
	{ code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
	{ code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
	{ code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
	{ code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' }
];

const handler = async (m, { sock, conn, text, args, usedPrefix, command, reply }) => {
	const client = sock || conn;
	const currInput = (args[0] || text || '').toUpperCase().trim();

	await global.react?.(client, m, '⏳').catch(() => {});

	// ── 1. if TANPA PARAMETER: display TABEL exchange rate LENGKAP ──────────────────
	if (!currInput) {
		reply('⏳ *Fetching data exchange rate foreign exchange foreign today...*');

		try {
			const fetchList = POPULAR_CURRENCIES.map(async (c) => {
				try {
					const apiUrl = global.API('kyzz', '/api/tools/kurs', { from: c.code, to: 'IDR', amount: 1 }, 'apikey');
					const { data } = await axios.get(apiUrl, { timeout: 15000 });
					return {
						...c,
						rate: data.rate || data.result,
						formatted: data.formatted || (data.rate ? data.rate.toLocaleString('id-ID') : null)
					};
				} catch (_) {
					return { ...c, rate: null, formatted: '-' };
				}
			});

			const results = await Promise.all(fetchList);

			let out = `💱 *TODAY’S WORLD CURRENCY RATES* 🎀✨\n\n`;
			out += `Rating tukar currency global to *Rupiah (IDR)*:\n\n`;

			for (const r of results) {
				const rateText = r.rate ? `Rp ${Math.round(r.rate).toLocaleString('id-ID')}` : 'No available';
				out += `${r.flag} *1 ${r.code}* (${r.name}):\n   └ 💵 *${rateText}*\n\n`;
			}

			out += `━━━━━━━━━━━━━━━━━━━━\n`;
			out += `💡 *Cek exchange rate spesifik:*\n`;
			out += `type: \`${usedPrefix + command} <mata_uang>\`\n`;
			out += `Example: \`${usedPrefix + command} USD\` or \`${usedPrefix + command} SGD\``;

			if (client && typeof client.sendButtons === 'function') {
				try {
					await client.sendButtons(m.chat, {
						text: out.trim(),
						footer: `© ${global.namaBot || 'PRECIOUS-MD'} • Live Exchange Rates`,
						buttons: [
							{ displayText: '🇺🇸 Cek exchange rate USD', id: `${usedPrefix + command} USD` },
							{ displayText: '🇸🇬 Cek exchange rate SGD', id: `${usedPrefix + command} SGD` },
							{ displayText: '🇪🇺 Cek exchange rate EUR', id: `${usedPrefix + command} EUR` }
						]
					}, { quoted: m });
					await global.react?.(client, m, '✅').catch(() => {});
					return;
				} catch (_) {}
			}

			await reply(out.trim());
			await global.react?.(client, m, '✅').catch(() => {});
			return;
		} catch (e) {
			console.error('[exchange rate LIST ERROR]:', e.message);
			await global.react?.(client, m, '❌').catch(() => {});
			return reply(`❌ Failed to fetch exchange rate: ${e.message}`);
		}
	}

	// ── 2. CEK exchange rate SPESIFIK ───────────────────────────────────────────────────
	reply(`⏳ *Fetching exchange rate ${currInput} to IDR...*`);
	try {
		const apiUrl = global.API('kyzz', '/api/tools/kurs', { from: currInput, to: 'IDR', amount: 1 }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 20000 });

		if (!data || !data.status) {
			await global.react?.(client, m, '❌').catch(() => {});
			return reply(`❌ Currency *"${currInput}"* not found.`);
		}

		const rate = data.rate || data.result || 0;
		const formattedVal = data.formatted || `Rp ${Math.round(rate).toLocaleString('id-ID')}`;

		const out =
			`💱 *INFO exchange rate currency* 🎀✨\n\n` +
			`• 💵 *currency:* *1 ${currInput}*\n` +
			`• 🇮🇩 *Rating Rupiah:* *${formattedVal} IDR*\n` +
			`• 🕒 *Update:* \`${data.lastUpdated || 'Hari ini'}\`\n\n` +
			`━━━━━━━━━━━━━━━━━━━━\n` +
			`💡 _Data exchange rate fetched secara real time from market currency international._`;

		if (client && typeof client.sendButtons === 'function') {
			try {
				await client.sendButtons(m.chat, {
					text: out.trim(),
					footer: `© ${global.namaBot || 'PRECIOUS-MD'} • Live exchange rate`,
					buttons: [
						{ displayText: '🔄 list exchange rate others', id: `${usedPrefix + command}` }
					]
				}, { quoted: m });
				await global.react?.(client, m, '✅').catch(() => {});
				return;
			} catch (_) {}
		}

		await reply(out.trim());
		await global.react?.(client, m, '✅').catch(() => {});
	} catch (e) {
		console.error('[exchange rate SINGLE ERROR]:', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ Failed to fetch exchange rate ${currInput}: ${e.message}`);
	}
};

handler.help = ['exchange rate [mata_uang]'];
handler.tags = ['tools'];
handler.command =["kurs"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
