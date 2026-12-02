import { rubby } from '../lib/rubby/compat.js'
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const formatBytes = (bytes, decimals = 2) => {
	if (!bytes || bytes === 0) return '0 Bytes';
	const k = 1024;
	const dm = decimals < 0 ? 0 : decimals;
	const sizes = ['Bytes', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const formatDuration = (seconds) => {
	const sec = Math.floor(seconds || 0);
	const h = Math.floor(sec / 3600);
	const m = Math.floor((sec % 3600) / 60);
	const s = sec % 60;
	if (h > 0) return `${h} hour ${m} mnt ${s} dtk`;
	if (m > 0) return `${m} mnt ${s} dtk`;
	return `${s} second`;
};

const handler = async (m, { sock, conn, args, text, usedPrefix, command, reply }) => {
	const client = sock || conn;
	const q = m.quoted ? m.quoted : m;
	const mime = (q.msg || q).mimetype || q.mtype || '';

	if (!/video|gif/.test(mime)) {
		return reply(
			`🎬 *video STABILIZER (NATURAL GIMBAL)*\n\n` +
			`Reply to or send a video/GIF with this caption:\n` +
			`• \`${usedPrefix + command}\`\n\n` +
			`⚙️ *Available Modes:*\n` +
			`• \`${usedPrefix + command} low\` (Halus/ringan, pertahankan gerak alami)\n` +
			`• \`${usedPrefix + command} normal\` (Normal / natural gimbal default)\n` +
			`• \`${usedPrefix + command} high\` (Strong, for fast-moving or shaky videos)\n` +
			`• \`${usedPrefix + command} tripod\` (Stationary camera mode / static view)\n` +
			`• \`${usedPrefix + command} <number>\` (Custom smoothing 3–30, example: \`${usedPrefix + command} 12\`)\n\n` +
			`_Uses natural Gaussian smoothing without distortion to avoid strange or dizzy-looking video._ 🌿`
		);
	}

	// Natural configuration preset without warping or excessive zoom
	let presetName = 'Natural (Normal)';
	let shakiness = 5;
	let accuracy = 15;
	let smoothing = 10;
	let maxshift = 25;
	let maxangle = 0.03; // Limit maximum rotation ~1.7 derajat agar not miring aneh
	let zoom = 2; // Minimum zoom 2% to cover the edges without damaging the composition
	let isTripod = false;

	const opt = (text || '').trim().toLowerCase();
	if (opt === 'low' || opt === 'rendah' || opt === 'ringan' || opt === 'soft') {
		presetName = 'Halus (Low)';
		shakiness = 4;
		smoothing = 6;
		maxshift = 15;
		maxangle = 0.02;
		zoom = 1;
	} else if (opt === 'high' || opt === 'tinggi' || opt === 'kuat' || opt === 'hard') {
		presetName = 'strong (High)';
		shakiness = 7;
		smoothing = 16;
		maxshift = 35;
		maxangle = 0.04;
		zoom = 4;
	} else if (opt === 'tripod' || opt === 'statis' || opt === 'diam') {
		presetName = 'Tripod (Virtual Fix)';
		isTripod = true;
		zoom = 3;
	} else if (/^\d+$/.test(opt)) {
		const num = parseInt(opt, 10);
		smoothing = Math.min(30, Math.max(3, num));
		presetName = `Custom (Smoothing ${smoothing})`;
		maxshift = Math.min(40, smoothing * 2.5);
		maxangle = 0.035;
		zoom = Math.min(6, Math.max(1, Math.round(smoothing / 4)));
	}

	reply(global.mess?.wait || '⏳ _Downloading and naturally stabilizing the video... Please wait._ 🪄');

	const id = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
	const tmpDir = os.tmpdir();
	const tmpIn = path.join(tmpDir, `stab_in_${id}.mp4`);
	const trfFile = path.join(tmpDir, `stab_trf_${id}.trf`);
	const tmpOut = path.join(tmpDir, `stab_out_${id}.mp4`);

	try {
		let media;
		if (typeof q.download === 'function') {
			media = await q.download();
		} else if (typeof client?.downloadMediaMessage === 'function') {
			media = await client.downloadMediaMessage(q);
		}

		if (!media || !Buffer.isBuffer(media)) {
			return reply('❌ Failed to download the video. Make sure it can be played.');
		}

		// limit size 50 MB
		if (media.length > 50 * 1024 * 1024) {
			return reply('❌ The video is too large! Maximum size is 50 MB.');
		}

		await fs.promises.writeFile(tmpIn, media);

		// Cek duration video with ffprobe
		let duration = 0;
		try {
			const probeRes = await execFileAsync('ffprobe', [
				'-v', 'quiet',
				'-print_format', 'json',
				'-show_format',
				'-show_streams',
				tmpIn
			]);
			const probeData = JSON.parse(probeRes.stdout || '{}');
			duration = parseFloat(
				probeData.format?.duration ||
				(probeData.streams || []).find(s => s.codec_type === 'video')?.duration ||
				0
			);

			// limit duration maximum 120 second (2 minute) demi beban CPU
			if (duration > 120) {
				return reply(`❌ The video is too long (${formatDuration(duration)})!\nThe maximum allowed duration is 120 second (2 minute).`);
			}
		} catch (e) {
			console.warn('[STABILIZE PROBE WARN]', e?.message || e);
		}

		// Pass 1: Analisis getaran frame (vidstabdetect)
		await execFileAsync('ffmpeg', [
			'-y',
			'-loglevel', 'error',
			'-i', tmpIn,
			'-vf', `vidstabdetect=stepsize=6:shakiness=${shakiness}:accuracy=${accuracy}:result=${trfFile}`,
			'-f', 'null',
			'-'
		], { maxBuffer: 10 * 1024 * 1024 });

		if (!fs.existsSync(trfFile)) {
			throw new Error('Failed to analyze video shake (Pass 1).');
		}

		// Pass 2: Stabilization using bilinear interpolation and Gaussian smoothing
		const transformFilter = isTripod
			? `vidstabtransform=input=${trfFile}:tripod=1:crop=keep:optzoom=0:zoom=${zoom}:interpol=bilinear`
			: `vidstabtransform=input=${trfFile}:smoothing=${smoothing}:optalgo=gauss:maxshift=${maxshift}:maxangle=${maxangle}:crop=keep:optzoom=0:zoom=${zoom}:interpol=bilinear`;

		await execFileAsync('ffmpeg', [
			'-y',
			'-loglevel', 'error',
			'-i', tmpIn,
			'-vf', transformFilter,
			'-c:v', 'libx264',
			'-preset', 'fast',
			'-crf', '22',
			'-pix_fmt', 'yuv420p',
			'-c:a', 'aac',
			'-b:a', '128k',
			tmpOut
		], { maxBuffer: 10 * 1024 * 1024 });

		if (!fs.existsSync(tmpOut) || fs.statSync(tmpOut).size === 0) {
			throw new Error('The stabilized video output is empty or was not created.');
		}

		const outBuffer = await fs.promises.readFile(tmpOut);
		const sizeBefore = formatBytes(media.length);
		const sizeAfter = formatBytes(outBuffer.length);
		const durText = duration > 0 ? ` (${duration.toFixed(1)}s)` : '';

		const caption = `🎬 *video STABILIZER SUCCESS* ✨\n\n` +
			`• ⚙️ *Mode:* \`${presetName}\`\n` +
			`• 🔄 *Smoothing:* \`${isTripod ? 'Tripod' : smoothing}\`\n` +
			`• 📐 *Zoom Pangkas:* \`${zoom}%\`\n` +
			`• ⏱️ *duration:* \`${formatDuration(duration)}${durText}\`\n` +
			`• 📦 *Size:* \`${sizeBefore} ➔ ${sizeAfter}\`\n` +
			`• 🛠️ *Metode:* \`Natural Gaussian (No Distortion)\`\n\n` +
			`_The video is now more stable, without shaky or strange zoom effects!_ 🌿`;

		await client.sendMessage(
			m.chat,
			{
				video: outBuffer,
				mimetype: 'video/mp4',
				caption
			},
			{ quoted: m }
		);
	} catch (err) {
		console.error('[STABILIZE ERROR]', err);
		reply(`❌ Failed stabilize video: ${err?.message || err}`);
	} finally {
		const cleanup = async (filePath) => {
			if (filePath && fs.existsSync(filePath)) {
				await fs.promises.unlink(filePath).catch(() => null);
			}
		};
		await cleanup(tmpIn);
		await cleanup(trfFile);
		await cleanup(tmpOut);
	}
};

handler.help = ['stabilize [mode]', 'stabilvid [mode]'];
handler.tags = ['tools'];
handler.command =["stabilize", "stabilvid", "stabilin", "stabil", "stabi", "vidstab"];
handler.category = 'tools';
handler.description = 'Naturally stabilize shaky videos without distortion using FFmpeg libvidstab';
handler.limit = true;
handler.register = true;

export default rubby(handler, { command:[], category: "Tools" })
