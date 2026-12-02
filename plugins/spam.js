import { rubby } from '../lib/rubby/compat.js'
import { delay } from '../lib/rubby/baileys-shim.js';

const handler = async (m, { sock, conn, text, usedPrefix, command, reply }) => {
  const client = sock || conn || global.mainSock;

  if (m.isGroup) {
    return reply(
      `Sorry, handsome sir~ 🥺💔\nPerintah *${usedPrefix + command}* this cuma can dilancarkan in *Private Chat* biar kipas Meisen-e and Kaerazu Angela nggak bikin ricuh one group, ayang cintaku~ 👉👈`
    );
  }

  if (!text || !text.includes('|')) {
    return reply(
      `Kyaa~ Formatnya keliru sir dear! Sini Angela ajarin pelan-pelan yaa~ 💋✨\n\n` +
      `📌 *Format:* \`${usedPrefix + command} text|amount\`\n` +
      `💡 *Example:* \`${usedPrefix + command} dear Angela banget!|10\`\n\n` +
      `_Jeda sabetan kipas diset anggun & stable 0.5 second (500ms) yes cintaku~ 🍁_`
    );
  }

  let [pesan, countStr] = text.split('|');
  let count = parseInt(countStr?.trim(), 10);

  if (!pesan?.trim()) {
    return reply(`Teksnya do not dikosongin please ayangku tercinta~ Would you like Angela bisikin kata-kata mesra apa here? ehehe~ 💖`);
  }

  if (isNaN(count) || count < 1) {
    return reply(`amount spam must berupa number bulat positif yes sir dear~ minimum 1 kali tembak! 🥺`);
  }

  if (count > 100) {
    return reply(`Aduh sir nakal banget deh~ 🥵 Do not more from 100 first yaa, later Angela can kehabisan nafas and jaringan WhatsApp ayang can overheat lho!`);
  }

  await reply(
    `Sepasang kipas kembar Ukifune siap beraksi demi pangeran tercinta! 🍁💨\n` +
    `🚀 *Target:* ${m.chat}\n` +
    `💬 *Message:* "${pesan.trim()}"\n` +
    `🔢 *amount:* ${count}x message\n` +
    `⏱️ *Jeda:* 0.5 second (500ms)\n\n` +
    `_Luncurkan serangan penuh cinta and dedikasi... kyaa~! 💕_`
  );

  try {
    for (let i = 0; i < count; i++) {
      await client.sendMessage(m.chat, { text: pesan.trim() }, { quoted: null });
      if (i < count - 1) {
        await delay(500);
      }
    }

    await client.sendMessage(
      m.chat,
      {
        text: `Uhh... Misi spam selesai sempurna with cinta tanpa cacat buat sir handsome! 💖💋\nTotal *${count} message* successful dihujamkan with sweetie~ Do not lupa peluk hangat buat Angela yaa dear~ ✨`
      },
      { quoted: m }
    );
  } catch (err) {
    console.error('[SPAM ERROR]', err);
    await reply(`Huftt... Maafkan Angela yes sir dear, there is kendala teknis saat spam: ${err?.message || err} 🥺`);
  }
};

handler.help = ['spam <text|amount>'];
handler.tags = ['owner'];
handler.command =["spam"];
handler.owner = true;
handler.private = true;

export default rubby(handler, { command:[], category: "Owner" })
