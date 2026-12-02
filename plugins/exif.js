import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import { uploadMedia } from '../lib/rubby/src/Uploader.js';

const handler = async (m, { sock, conn, text, args, usedPrefix, command, reply }) => {
	const client = sock || conn;
	const q = m.quoted ? m.quoted : m;
	const msgContent = q.message || q;
	const targetMedia = msgContent.imageMessage || (msgContent.documentMessage && /image/i.test(msgContent.documentMessage.mimetype || '')) || null;
	const mime = targetMedia ? targetMedia.mimetype : (q.msg || q).mimetype || '';

	let targetUrl = (text || '').trim();

	if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
		targetUrl = '';
	}

	if (!targetUrl && !mime.startsWith('image/')) {
		return reply(
			`📸 *IMAGE EXIF & METADATA INSPECTOR* 🎀✨\n\n` +
			`Cek data metadata photo, information camera, settings lensa, eksposur, and koordinat lokasi photo.\n\n` +
			`*Usage:*\n` +
			`• Send photo with caption \`${usedPrefix + command}\`\n` +
			`• or reply/reply photo with \`${usedPrefix + command}\`\n` +
			`• or enter link photo directly: \`${usedPrefix + command} <url_gambar>\`\n\n` +
			`*Example:*\n` +
			`\`${usedPrefix + command} https://example.com/photo.jpg\``
		);
	}

	await global.react?.(client, m, '⏳').catch(() => {});
	reply('⏳ *Menganalisis metadata & EXIF image...*');

	try {
		if (!targetUrl) {
			const mediaBuffer = await q.download();
			if (!mediaBuffer) return reply('❌ Failed download image for analisis.');

			const ext = mime.split('/')[1]?.split(';')[0] || 'jpg';
			const fileName = `exif_${Date.now()}.${ext}`;
			targetUrl = await uploadMedia(mediaBuffer, fileName);

			if (!targetUrl) {
				await global.react?.(client, m, '❌').catch(() => {});
				return reply('❌ Failed upload image temporary to server uploader.');
			}
		}

		const apiUrl = global.API('kyzz', '/api/tools/exif', { url: targetUrl }, 'apikey');
		const { data } = await axios.get(apiUrl, { timeout: 35000 });

		if (!data || !data.status) {
			await global.react?.(client, m, '❌').catch(() => {});
			return reply(`❌ Failed to read image EXIF data: ${data?.error || 'Image format is not supported.'}`);
		}

		const img = data.image || {};
		const cam = data.camera || {};
		const shot = data.shot || {};
		const loc = data.location || {};

		const sizeKb = img.sizeBytes ? (img.sizeBytes / 1024).toFixed(2) + ' KB' : '-';
		const dimensions = img.width && img.height ? `${img.width} × ${img.height} piksel` : '-';

		let out = `📸 *result INSPEKSI EXIF & METADATA* 🎀✨\n\n`;
		out += `🖼️ *information Image:*\n`;
		out += `• Format: \`${(img.format || 'JPEG').toUpperCase()}\`\n`;
		out += `• Resolusi: \`${dimensions}\`\n`;
		out += `• Size File: \`${sizeKb}\`\n`;
		out += `• Color Space: \`${img.space || 'sRGB'}\`\n\n`;

		if (data.hasExif) {
			out += `📷 *device camera:*\n`;
			out += `• Merek: \`${cam.make || '-'}\`\n`;
			out += `• Model camera: \`${cam.model || '-'}\`\n`;
			if (cam.lensModel) out += `• Model Lensa: \`${cam.lensModel}\`\n`;
			if (cam.software) out += `• Software/Editor: \`${cam.software}\`\n`;
			out += `\n`;

			out += `⚙️ *settings Pengambilan photo (Shot):*\n`;
			out += `• date & Time: \`${shot.dateTimeOriginal ? new Date(shot.dateTimeOriginal).toLocaleString('id-ID') : '-'}\`\n`;
			out += `• ISO: \`${shot.iso || '-'}\`\n`;
			out += `• Aperture: \`${shot.fNumber ? 'f/' + shot.fNumber : '-'}\`\n`;
			out += `• Focal Length: \`${shot.focalLength || '-'}\`\n`;
			out += `• Shutter Speed: \`${shot.exposureTime ? shot.exposureTime + 's' : '-'}\`\n`;
			out += `\n`;

			if (loc.latitude && loc.longitude) {
				out += `📍 *Koordinat Lokasi GPS:*\n`;
				out += `• Latitude: \`${loc.latitude}\`\n`;
				out += `• Longitude: \`${loc.longitude}\`\n`;
				out += `• Google Maps: https://maps.google.com/?q=${loc.latitude},${loc.longitude}\n\n`;
			}
		} else {
			out += `ℹ️ *Note:* Image this not has data EXIF camera (possibly already compressed WhatsApp/medsos or metadata telah dibersihkan).\n\n`;
		}

		out += `━━━━━━━━━━━━━━━━━━━━\n`;
		out += `© ${global.namaBot || 'PRECIOUS-MD'} • EXIF Inspector`;

		await reply(out.trim());
		await global.react?.(client, m, '✅').catch(() => {});
	} catch (e) {
		console.error('[EXIF ERROR]:', e.message);
		await global.react?.(client, m, '❌').catch(() => {});
		return reply(`❌ An error occurred saat memeriksa EXIF: ${e.response?.data?.error || e.message}`);
	}
};

handler.help = ['exif <reply/image>'];
handler.tags = ['tools'];
handler.command =["exif"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
