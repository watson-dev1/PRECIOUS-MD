import { rubby } from '../../../lib/rubby/compat.js'
import axios from 'axios';
import path from 'path';

const handler = async (m, { sock, conn, text, usedPrefix, command }) => {
    const { compressImage } = await import(path.join(process.cwd(), 'scrape', 'tinypng.js'));
    const client = sock || conn;
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    let imageBuffer;
    let contentType = 'image/jpeg';

    if (/image\/(jpeg|png)/.test(mime)) {
        imageBuffer = await q.download();
        contentType = mime;
    } else if (text && /https?:\/\/\S+/i.test(text)) {
        try {
            const urlResponse = await axios.get(text.trim(), { responseType: 'arraybuffer' });
            imageBuffer = Buffer.from(urlResponse.data);
            contentType = urlResponse.headers['content-type'] || 'image/jpeg';
        } catch {
            return m.reply('❌ ɢᴀɢᴀʟ mendownload gambar dari URL.');
        }
    } else {
        return m.reply(`*ᴄᴏɴᴛᴏʜ:* Kirim/reply gambar dengan caption \`${usedPrefix + command}\` atau masukkan link gambar.`);
    }

    try {
        const result = await compressImage(imageBuffer, contentType);

        const caption = `📉 *KOMPRESI GAMBAR ʙᴇʀʜᴀsɪʟ*\n\n` +
            `• Sebelum: *${(result.originalSize / 1024).toFixed(2)} KB*\n` +
            `• Sesudah: *${(result.compressedSize / 1024).toFixed(2)} KB*\n` +
            `• Hemat: *${result.savedPercent}%* (${(result.savedBytes / 1024).toFixed(2)} KB)\n` +
            `• Dimensi: *${result.width} x ${result.height}*`;

        await client.sendMessage(m.chat, {
            image: result.buffer,
            caption
        }, { quoted: m });

    } catch (error) {
        m.reply('❌ ɢᴀɢᴀʟ mengompres gambar.');
    }
};

handler.help = ['compress <reply/url>'];
handler.tags = ['tools'];
handler.command = ["compress", "kompres", "tinypng"];

handler.limit = true;

export default rubby(handler, { command: ["compress", "kompres", "tinypng"], category: "Tools" })
