import { rubby } from '../lib/rubby/compat.js'
const handler = async (m, { text, usedPrefix, command }) => {
    if (!text) return m.reply(`🚩 *TEXT to BINARY*\n\nMasukkan text that want changed!\n\n*ᴄᴏɴᴛᴏʜ:* \`${usedPrefix + command} Halo\``);

    try {
        const binary = text.split('').map(char => {
            return char.charCodeAt(0).toString(2).padStart(8, '0');
        }).join(' ');

        await m.reply(`*✨ *ʜᴀsɪʟ:**\n\n\`\`\`${binary}\`\`\``);
    } catch (e) {
        m.reply(`❌ *Error:* ${e.message}`);
    }
};

handler.help = ['text2biner <text>'];
handler.tags = ['tools'];
handler.command =["text2biner", "texttobinary"];

handler.limit = true;

export default rubby(handler, { command:[], category: "Tools" })
