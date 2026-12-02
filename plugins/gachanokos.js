import { rubby } from '../lib/rubby/compat.js'
import axios from 'axios';
import { getJamPercentage, checkMetaBusiness } from '../lib/rubby/src/cekbio.js';

const BASE_URL = 'https://smsku.zelapi.eu.cc/api';
const activePolls = new Map();

async function pollOtp(sock, chatJid, numClean, maxMinutes = 3) {
  if (activePolls.has(numClean)) {
    clearInterval(activePolls.get(numClean));
  }

  const startTime = Date.now();
  const maxTime = maxMinutes * 60 * 1000;

  const intervalId = setInterval(async () => {
    try {
      if (Date.now() - startTime > maxTime) {
        clearInterval(intervalId);
        activePolls.delete(numClean);
        await sock.sendMessage(chatJid, {
          text: `⏱️ *time OTP out of stock*\n\n📞 Number: +${numClean}\nWaktu wait 3 minute telah berakhir. OTP not yet received.`
        });
        return;
      }

      const { data } = await axios.get(`${BASE_URL}/latest_otp`, {
        params: { number: numClean },
        timeout: 10000
      });

      if (data && data.success && data.has_otp && data.otp_code) {
        clearInterval(intervalId);
        activePolls.delete(numClean);
        await sock.sendMessage(chatJid, {
          text: `🎉 *code OTP inbox automatically!*\n\n` +
                `📞 *Number:* +${numClean}\n` +
                `🔑 *code OTP:* \`${data.otp_code}\`\n\n` +
                `💡 soon use code OTP this!`
        });
      }
    } catch (e) {}
  }, 5000);

  activePolls.set(numClean, intervalId);
}

const handler = async (m, { sock, text, args, command, reply }) => {
  const cmd = command.toLowerCase();

  try {
    if (cmd === 'gachanokos' || cmd === 'gachanokoswa') {
      let countryInput = text ? text.trim() : '';
      let count = 3;

      if (args && args.length > 0) {
        const lastArgNum = parseInt(args[args.length - 1]);
        if (!isNaN(lastArgNum) && lastArgNum > 0) {
          count = Math.min(10, Math.max(1, lastArgNum));
          countryInput = args.slice(0, -1).join(' ').trim();
        }
      }

      let targetCountries = [];
      try {
        const cRes = await axios.get(`${BASE_URL}/countries?service=WhatsApp`, { timeout: 10000 });
        if (cRes.data && cRes.data.success && Array.isArray(cRes.data.countries)) {
          targetCountries = cRes.data.countries;
        }
      } catch (e) {}

      const results = [];
      for (let i = 0; i < count; i++) {
        try {
          let selectedCountry = countryInput;
          if (!selectedCountry && targetCountries.length > 0) {
            const randomC = targetCountries[Math.floor(Math.random() * targetCountries.length)];
            selectedCountry = randomC.name || randomC.code || 'TG';
          }
          if (!selectedCountry) selectedCountry = 'TG';

          let reqPayload = { service: 'WhatsApp', country: selectedCountry };
          let res = await axios.post(`${BASE_URL}/request_number`, reqPayload, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 20000
          });

          let data = res.data;
          if ((!data || !data.success || !data.number) && targetCountries.length > 0) {
            for (const cItem of targetCountries) {
              const fallbackC = cItem.name || cItem.code;
              try {
                const fbRes = await axios.post(`${BASE_URL}/request_number`, {
                  service: 'WhatsApp',
                  country: fallbackC
                }, {
                  headers: { 'Content-Type': 'application/json' },
                  timeout: 15000
                });
                if (fbRes.data && fbRes.data.success && fbRes.data.number) {
                  data = fbRes.data;
                  selectedCountry = fallbackC;
                  break;
                }
              } catch (_) {}
            }
          }

          if (data && data.success && data.number) {
            const numClean = data.number.replace(/\D/g, '');
            let isRegistered = false;
            let bioText = "";
            let setAt = null;
            let metaBusiness = false;

            try {
              const jid = numClean + '@s.whatsapp.net';
              const [waCheck] = await sock.onWhatsApp(jid);
              if (waCheck && waCheck.exists) {
                isRegistered = true;
                try {
                  const statusResult = await sock.fetchStatus(jid);
                  let rawStatus = Array.isArray(statusResult) ? statusResult[0]?.status || statusResult[0] : statusResult?.status || statusResult;
                  if (rawStatus && typeof rawStatus === 'object') {
                    bioText = rawStatus.status !== undefined ? String(rawStatus.status) : (rawStatus.text !== undefined ? String(rawStatus.text) : "");
                    if (rawStatus.setAt) setAt = new Date(rawStatus.setAt);
                  } else if (typeof rawStatus === 'string') {
                    bioText = rawStatus;
                  }
                } catch (_) {}

                try {
                  const busCheck = await checkMetaBusiness(sock, jid);
                  metaBusiness = busCheck.isBusiness;
                } catch (_) {}
              }
            } catch (_) {}

            const jamPct = getJamPercentage(bioText, setAt, metaBusiness);

            results.push({
              number: numClean,
              registered: isRegistered,
              bio: bioText,
              setAt: setAt,
              metaBusiness: metaBusiness,
              jamPercentage: jamPct,
              country: data.country || selectedCountry
            });

            pollOtp(sock, m.chat, numClean);
          }
        } catch (err) {
          console.error(`ɢᴀɢᴀʟ request number to-${i + 1}:`, err.message);
        }
        if (i < count - 1) {
          await new Promise(r => setTimeout(r, 500));
        }
      }

      if (results.length === 0) {
        throw new Error('Number on server ZELAPI currently currently out of stock.');
      }

      let resText = `🎉 *GACHA NOKOS & CEK BIO (${results.length})*\n\n`;
      const buttons = [];

      results.forEach((item, idx) => {
        const regStatus = item.registered ? '✅ registered' : '❌ not yet registered';
        const bioInfo = item.bio ? `"${item.bio}"` : 'Tanpa Bio';
        const busInfo = item.metaBusiness ? ' MetaBiz' : '';

        resText += `*${idx + 1}.* \`+${item.number}\`\n`;
        resText += `   └ ${regStatus} | 📝 ${bioInfo}${busInfo}\n`;
        resText += `   └ 📮 ${item.jamPercentage}% Anti-hour\n\n`;

        buttons.push({
          copyCode: item.number,
          text: `📋 Salin #${idx + 1}`
        });
      });

      buttons.push({
        displayText: '🔄 Ganti Number (Gacha Lagi)',
        id: `.gachanokos ${countryInput || ''} ${results.length}`
      });

      buttons.push({
        displayText: '🌍 Ganti country',
        id: `.statzelapi`
      });

      if (typeof sock.sendButtons === 'function') {
        return await sock.sendButtons(m.chat, {
          text: resText.trim(),
          footer: '📌 Auto OTP active 3 minute',
          buttons: buttons
        }, { quoted: m });
      } else {
        return reply(resText.trim());
      }
    }

    if (cmd === 'cekotp') {
      if (!text) {
        return reply('❌ enter number!\n*ᴄᴏɴᴛᴏʜ:* `.cekotp 6288269202428`');
      }
      const numClean = text.replace(/\D/g, '');
      await reply(`🔍 Memeriksa OTP for number +${numClean}...`);

      const { data } = await axios.get(`${BASE_URL}/latest_otp`, {
        params: { number: numClean },
        timeout: 15000
      });

      if (!data || !data.success) {
        throw new Error(data?.error || 'ɢᴀɢᴀʟ memeriksa OTP.');
      }

      if (data.has_otp && data.otp_code) {
        if (activePolls.has(numClean)) {
          clearInterval(activePolls.get(numClean));
          activePolls.delete(numClean);
        }
        return reply(
          `📩 *OTP received!*\n\n` +
          `📞 *Number:* +${numClean}\n` +
          `🔑 *code OTP:* \`${data.otp_code}\`\n` +
          `🕒 *Time:* Baru anytime`
        );
      } else {
        return reply(
          `⏳ *not yet there is OTP*\n\n` +
          `📞 *Number:* +${numClean}\n` +
          `ℹ️ code OTP not yet inbox. Bot still memantau OTP secara automatically.`
        );
      }
    }

    if (cmd === 'lepasnokos' || cmd === 'releasenokos') {
      if (!text) {
        return reply('❌ enter number that will dilepas!\n*ᴄᴏɴᴛᴏʜ:* `.lepasnokos 6288269202428`');
      }
      const numClean = text.replace(/\D/g, '');
      if (activePolls.has(numClean)) {
        clearInterval(activePolls.get(numClean));
        activePolls.delete(numClean);
      }
      await reply(`⏳ Melepaskan number +${numClean}...`);

      const { data } = await axios.post(`${BASE_URL}/release_number`, {
        number: numClean
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      });

      if (data && data.success) {
        return reply(`✅ Number +${numClean} successful dilepaskan.`);
      } else {
        throw new Error(data?.error || 'ɢᴀɢᴀʟ melepaskan number.');
      }
    }

    if (cmd === 'listnokoszel' || cmd === 'mynokos') {
      await reply('⏳ Fetching list number active...');
      const { data } = await axios.get(`${BASE_URL}/my_numbers`, { timeout: 15000 });

      if (!data || !data.success) {
        throw new Error(data?.error || 'ɢᴀɢᴀʟ fetching data.');
      }

      const numbers = data.numbers || [];
      if (numbers.length === 0) {
        return reply('📋 None number active currently.');
      }

      let txt = `📋 *list number ACTIVE ZELAPI (${numbers.length})*\n\n`;
      numbers.forEach((item, idx) => {
        txt += `${idx + 1}. \`+${String(item.number || item).replace(/\D/g, '')}\` (ID: ${item.id || '-'})\n`;
      });
      return reply(txt);
    }

    if (cmd === 'statnokos' || cmd === 'statzelapi') {
      await reply('⏳ Fetching statistik ZELAPI...');
      const { data } = await axios.get(`${BASE_URL}/stats/detailed?period=daily`, { timeout: 15000 });

      return reply(
        `📊 *STATISTIK NOKOS ZELAPI*\n\n` +
        `📲 *total Number available:* ${data.available_numbers || 0}\n` +
        `📩 *total OTP received:* ${data.otp_count || 0}\n` +
        `🌍 *amount 🏳️ *ɴᴇɢᴀʀᴀ:** ${data.countries_count || 0}\n` +
        `📦 *amount service:* ${data.services_count || 0}`
      );
    }
  } catch (err) {
    const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'An error occurred system.';
    return reply(`❌ *Error:* ${errorMsg}`);
  }
};

handler.help = ['gachanokos [country] [amount]', 'cekotp <number>', 'lepasnokos <number>', 'listnokoszel', 'statnokos'];
handler.tags = ['tools', 'gacha'];
handler.command =["gachanokos", "cekotp", "releasenokos"];
handler.limit = true;

export default rubby(handler, { command:[], category: "Tools" })
