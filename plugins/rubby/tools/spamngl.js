import { rubby } from '../../../lib/rubby/compat.js'
import path from 'path';

const handler = async (m, { args, usedPrefix, command }) => {
    const { sendNGL } = await import(path.join(process.cwd(), 'scrape', 'ngl.js'));

    const input = args.join(' ').split('|');
    if (input.length < 3) {
        return m.reply(`*Format:* \`${usedPrefix + command} username|pesan|jumlah\`\n*ᴄᴏɴᴛᴏʜ:* \`${usedPrefix + command} user123|Hai|5\``);
    }

    const username = input[0].trim();
    const message = input[1].trim();
    let total = parseInt(input[2].trim(), 10);

    if (isNaN(total) || total < 1) return m.reply('❌ Jumlah minimal 1!');
    if (total > 15) total = 15;

    let success = 0;
    let failed = 0;

    await m.reply(`🚀 Mulai spam ${total} pesan ke *${username}*...`);

    for (let i = 0; i < total; i++) {
        try {
            const res = await sendNGL({ username, message });
            if (res.status) {
                success++;
            } else {
                failed++;
            }
        } catch {
            failed++;
        }

        await new Promise(r => setTimeout(r, 1800 + Math.random() * 1000));
    }

    return m.reply(
        `✅ *SPAM NGL SELESAI*\n\n` +
        `• Target: *${username}*\n` +
        `• Pesan: _${message}_\n` +
        `• Total: *${total}*\n` +
        `• Sukses: *${success}*\n` +
        `• ɢᴀɢᴀʟ: *${failed}*`
    );
};

handler.help = ['spamngl <user|teks|jumlah>'];
handler.tags = ['tools'];
handler.command = ["spamngl"];
handler.limit = true;

export default rubby(handler, { command: ["spamngl"], category: "Tools" })
