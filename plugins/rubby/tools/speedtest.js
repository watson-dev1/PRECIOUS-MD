import { rubby } from '../../../lib/rubby/compat.js'
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

let handler = async (m, { sock, reply }) => {
    await reply('⚡ Running speedtest, ᴍᴏʜᴏɴ ᴛᴜɴɢɢᴜ...');
    try {
        const { stdout, stderr } = await execPromise('speedtest-cli --simple');
        if (stdout) {
            await sock.sendMessage(m.chat, { text: `🚀 *🚀 *ʜᴀsɪʟ sᴘᴇᴇᴅᴛᴇsᴛ:**\n\n${stdout.trim()}` }, { quoted: m });
        } else if (stderr) {
            await sock.sendMessage(m.chat, { text: `⚠️ *Speedtest Error:*\n${stderr}` }, { quoted: m });
        }
    } catch (err) {
        await sock.sendMessage(m.chat, { text: `❌ *Error executing speedtest:*\n${err.message}` }, { quoted: m });
    }
};

handler.help = ['speedtest'];
handler.tags = ['tools', 'owner'];
handler.command = ["speedtest", "pingbot"];
handler.limit = true;

export default rubby(handler, { command: ["speedtest", "pingbot"], category: "Tools" })
