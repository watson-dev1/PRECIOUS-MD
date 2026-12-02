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

	// ── 1. DEFAULT: exchange rate list currency main ────────────────────────────────
	if (!text) {
		await global.react?.(client, m, '⏳').catch(() => {});
		reply('⏳ *Fetching data latest global currency rates...*');

		try {
			const fetchList = POPULAR_CURRENCIES.map(async (c) => {
				try {
					const apiUrl = global.API('kyzz', '/api/tools/currency', { from: c.code, to: 'IDR', amount: 1 }, 'apikey');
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
			out += `💡 *want conversion amount tertentu?*\n`;
			out += `type: \`${usedPrefix + command} <amount> <from> <to>\`\n`;
			out += `Example:\n`;
			out += `• *${usedPrefix + command} 100 USD IDR*\n`;
			out += `• *${usedPrefix + command} 50 SGD IDR*\n`;
			out += `• *${usedPrefix + command} 2500000 IDR USD*`;

			if (client && typeof client.sendButtons === 'function') {
				try {
					await client.sendButtons(m.chat, {
						text: out.trim(),
						footer: `© ${global.namaBot || 'PRECIOUS-MD'} • Live Exchange Rates`,
						buttons: [
							{ displayText: '🇺🇸 conversion $100 USD', id: `${usedPrefix + command} 100 USD IDR` },
							{ displayText: '🇸🇬 conversion $50 SGD', id: `${usedPrefix + command} 50 SGD IDR` },
							{ displayText: '🇪🇺 conversion €50 EUR', id: `${usedPrefix + command} 50 EUR IDR` }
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

	// ── 2. CONVERT SPECIFIC CURRENCY ───────────────────────────────────────────
	let amount = 1;
	let from = 'USD';
	let to = 'IDR';

	// Case: ".currency 100 USD IDR" or ".currency 100 USD" or ".currency USD IDR"
	if (args.length === 1) {
		from = args[0].toUpperCase();
		to = 'IDR';
	} else if (args.length === 2) {
		if (!isNaN(args[0])) {
			amount = parseFloat(args[0]);
			from = args[1].toUpperCase();
			to = 'IDR';
		} else {
			from = args[0].toUpperCase();
			to = args[1].toUpperCase();
		}
	} else if (args.length >= 3) {
		amount = parseFloat(args[0]) || 1;
		from = args[1].toUpperCase();
		to = args[2].toUpperCase();
	}

	await global.react?.(client, m, '⏳').catch(() => {});
	reply(`⏳ *Converting ${amount.toLocaleString('id-ID')} ${from} to ${to}...*`);

	try {
		const apiUrl = global.API('kyzz', '/api/tools/currency', { from, to, amount }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 25000 });

		if (!data || !data.status) {
			await global.react?.(client, m, '❌').catch(() => {});
			return reply(`❌ Failed to convert currency: ${data?.error || 'Currency is not supported.'}`);
		}

		const rate = data.rate || 0;
		const totalResult = data.result || (amount * rate);
		const formattedVal = data.formatted || totalResult.toLocaleString('id-ID');
		const lastUpdated = data.lastUpdated || 'Today';

		const out =
			`💱 *CURRENCY CONVERSION RESULT* 🎀✨\n\n` +
			`• 💵 *amount Awal:* *${amount.toLocaleString('id-ID')} ${from}*\n` +
			`• 🎯 *result conversion:* *${formattedVal} ${to}*\n` +
			`• 📈 *Rating exchange rate (Rate):* \`1 ${from} = ${rate.toLocaleString('id-ID')} ${to}\`\n` +
			`• 🕒 *Last Updated:* \`${lastUpdated}\`\n\n` +
			`━━━━━━━━━━━━━━━━━━━━\n` +
			`💡 _Data exchange rate fetched secara real time from the international foreign exchange market._`;

		if (client && typeof client.sendButtons === 'function') {
			try {
				await client.sendButtons(m.chat, {
					text: out.trim(),
					footer: `© ${global.namaBot || 'PRECIOUS-MD'} • Currency Exchange`,
					buttons: [
						{ displayText: '🔄 More Main Rates', id: `${usedPrefix + command}` },
						{ displayText: '💵 conversion $100 USD', id: `${usedPrefix + command} 100 USD IDR` }
					]
				}, { quoted: m });
				await global.react?.(client, m, '✅').catch(() => {});
				return;
			} catch (_) {}
		}

		await reply(out.trim());
		await global.react?.(client, m, '✅').catch(() => {});
	} catch (e) {
		console.error('[CURRENCY ERROR]:', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ An error occurred saat conversion currency: ${e.response?.data?.error || e.message}`);
	}
};

handler.help = ['currency <amount> <from> <to>'];
handler.tags = ['tools'];
handler.command =["currency"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
