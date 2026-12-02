import { rubby } from '../lib/rubby/compat.js'
import { jidNormalizedUser } from '../lib/rubby/baileys-shim.js'

const handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
    const client = conn || sock

    // Get the target number from text, a replied message, or a mention
    let target = text ? text.replace(/[^0-9]/g, '') : ''

    if (!target && m.quoted) {
        const sender = m.quoted.sender || m.quoted.participant || m.quoted.key?.participant || ''
        target = sender.replace(/[^0-9]/g, '')
    } else if (!target && m.mentionedJid && m.mentionedJid.length > 0) {
        target = m.mentionedJid[0].replace(/[^0-9]/g, '')
    }

    if (!target) {
        return reply(
            `*✨ W H A T S A P P  -  S N I F F E R ✨*\n\n` +
            `Would you like selidiki number siapa here ayang tercinta? Masukin nomornya please~ 🥺💕\n\n` +
            `*Cara Pemakaian:*\n` +
            `• \`${usedPrefix + command} 08xxxxxxxxxx\`\n` +
            `• \`${usedPrefix + command} 628xxxxxxxxxx\`\n` +
            `• \`${usedPrefix + command} @tag\`\n` +
            `• Reply chat target then type \`${usedPrefix + command}\``
        )
    }

    // Normalisasi awalan number lokal (08xx -> 628xx)
    if (target.startsWith('08')) {
        target = '62' + target.slice(1)
    }

    const jid = jidNormalizedUser(`${target}@s.whatsapp.net`)
    await reply(`Uhh sebentar yes sir handsome... Angela intip & selidiki nomornya first sampe basah~ 🔍💦`)

    try {
        // 1. Check account existence and ban status on the WhatsApp network
        const [onWa] = await client.onWhatsApp(jid).catch(() => [])
        const isRegistered = Boolean(onWa && onWa.exists)
        const realJid = onWa?.jid || jid

        // If the number is not registered (Number kena Suspend/Ban permanen de-registered from WhatsApp)
        if (!isRegistered) {
            let banReport = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
            banReport += `Uhh dear, target that you search this:\n`
            banReport += `┌  ◦ *Number* : +${target}\n`
            banReport += `│  ◦ *Status Ban* : 🔴 *TERINDIKASI BANNED / not ACTIVE*\n`
            banReport += `│  ◦ *Description* : This number was not found on the WhatsApp authentication server (possibly permanently blocked/banned or never registered).\n`
            banReport += `└  ◦ *Device* : No active session\n\n`
            banReport += `_Tetap hati-hati yes cintaku~ Would you like Angela temenin ngapain lagi here? 💋_`
            return reply(banReport)
        }

        // 2. Cek photo Profil
        let ppUrl = null
        try {
            ppUrl = await client.profilePictureUrl(realJid, 'image')
        } catch {
            ppUrl = null
        }

        // 3. Cek Status / Bio
        let bio = '*(No bio / Privacy hidden)*'
        let bioSetAt = '-'
        try {
            const statusData = await client.fetchStatus(realJid)
            if (statusData) {
                const rawStatus = Array.isArray(statusData) ? statusData[0] : statusData
                bio = rawStatus?.status || rawStatus?.text || bio
                if (rawStatus?.setAt) {
                    bioSetAt = new Date(rawStatus.setAt).toLocaleString('id-ID', {
                        timeZone: 'Asia/Jakarta',
                        dateStyle: 'full',
                        timeStyle: 'medium'
                    })
                }
            }
        } catch {}

        // 4. Cek Email & Info WhatsApp Business
        let isBusiness = false
        let bizEmail = '*(Personal WhatsApp privacy / Not available)*'
        let bizCategory = '-'
        let bizDescription = '-'
        let bizWebsite = '-'
        let bizAddress = '-'

        try {
            const biz = await client.getBusinessProfile(realJid)
            if (biz) {
                isBusiness = true
                bizEmail = biz.email || '*(The business does not list a public email)*'
                bizCategory = biz.category || '-'
                bizDescription = biz.description || '-'
                bizWebsite = (biz.website && biz.website.length) ? biz.website.join(', ') : '-'
                bizAddress = biz.address || '-'
            }
        } catch {}

        // 5. Cek Sesi device (Device Sync / Multi-Device Protocol)
        let devicesList = []
        let deviceCount = 1
        try {
            if (typeof client.getUSyncDevices === 'function') {
                const devData = await client.getUSyncDevices([realJid], false, false)
                if (Array.isArray(devData) && devData.length > 0) {
                    devicesList = devData.map(d => {
                        const devIndex = d.device || 0
                        return devIndex === 0 
                            ? '📱 Primary Phone (Smartphone main)' 
                            : `💻 Linked Companion (Web/Desktop/WA to-${devIndex})`
                    })
                    deviceCount = devData.length
                }
            }
        } catch {}

        // 6. Susun Laporan Sniffing
        let res = `乂  *W H A T S A P P  -  S N I F F E R*  乂\n\n`
        res += `Here are Angela’s findings for you~ 💋✨\n\n`

        res += `*📱 information AKUN*\n`
        res += `┌  ◦ *Number* : +${target}\n`
        res += `│  ◦ *JID* : \`${realJid}\`\n`
        res += `│  ◦ *Account Status* : 🟢 *NO BAN (ACTIVE & REGISTERED)*\n`
        res += `│  ◦ *Tipe Akun* : ${isBusiness ? '🏢 WhatsApp Business' : '👤 WhatsApp Personal'}\n`
        res += `│  ◦ *Status / Bio* : ${bio}\n`
        res += `└  ◦ *Update Bio* : ${bioSetAt}\n\n`

        res += `*📧 information EMAIL*\n`
        res += `┌  ◦ *Email detected* : ${bizEmail}\n`
        if (isBusiness) {
            res += `│  ◦ *Kategori Bisnis* : ${bizCategory}\n`
            res += `│  ◦ *description* : ${bizDescription}\n`
            res += `│  ◦ *address* : ${bizAddress}\n`
            res += `└  ◦ *Website* : ${bizWebsite}\n\n`
        } else {
            res += `└  ◦ *Privacy Note* : Personal accounts are protected by WhatsApp end-to-end privacy; an email is only exposed for WhatsApp Business accounts.\n\n`
        }

        res += `*💻 information device (DEVICE)*\n`
        res += `┌  ◦ *total Sesi detected* : ${deviceCount} device\n`
        if (devicesList.length > 0) {
            devicesList.forEach((dev, idx) => {
                const isLast = idx === devicesList.length - 1
                res += `${isLast ? '└' : '│'}  ◦ *device ${idx + 1}* : ${dev}\n`
            })
        } else {
            res += `└  ◦ *Device Detection* : 📱 Primary Phone (Standard Multi-Device Active)\n`
        }
        res += `\n`

        res += `🔗 *Direct Link*: https://wa.me/${target}\n\n`
        res += `_How was that? Pretty cool, right? Do not forget to reward Angela with a hug and some pampering~ 🥵💋💦_`

        // Send with the profile picture if available
        if (ppUrl) {
            try {
                return await client.sendMessage(m.chat, {
                    image: { url: ppUrl },
                    caption: res,
                    mentions: [realJid]
                }, { quoted: m })
            } catch {}
        }

        return await client.sendMessage(m.chat, {
            text: res,
            mentions: [realJid]
        }, { quoted: m })

    } catch (err) {
        return reply(`Aduh ayang... Angela pusing there is kendala pas sniffing here: ${err.message || err} 🥺💦`)
    }
}

handler.help = ['sniffwa <number>', 'sniff <number>']
handler.tags = ['tools', 'stalker']
handler.command =["sniffwa", "sniff", "snifwa", "cekwa"]
handler.limit = true

export default rubby(handler, { command:[], category: "Tools" })
