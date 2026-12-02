import { rubby } from '../lib/rubby/compat.js'
const providers = {
  tinyurl: {
    name: 'TinyURL',
    desc: 'Supports custom link aliases',
    supportCustom: true,
    make: async (url, custom) => {
      let endpoint = `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`
      if (custom) endpoint += `&alias=${encodeURIComponent(custom)}`
      const res = await fetch(endpoint)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      if (!text.startsWith('http')) throw new Error(text || 'Alias is already taken or the URL is invalid')
      return text.trim()
    }
  },
  spoome: {
    name: 'spoo.me',
    desc: 'Supports custom link aliases',
    supportCustom: true,
    make: async (url, custom) => {
      let body = `url=${encodeURIComponent(url)}`
      if (custom) body += `&alias=${encodeURIComponent(custom)}`
      const res = await fetch('https://spoo.me/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body
      })
      const data = await res.json()
      if (data.short_url) return data.short_url
      throw new Error(data.error || 'Alias is already taken or invalid')
    }
  },
  dagd: {
    name: 'da.gd',
    desc: 'Supports custom link aliases',
    supportCustom: true,
    make: async (url, custom) => {
      let endpoint = `https://da.gd/s?url=${encodeURIComponent(url)}`
      if (custom) endpoint += `&shorturl=${encodeURIComponent(custom)}`
      const res = await fetch(endpoint)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      if (text.toLowerCase().includes('error') || !text.startsWith('http')) {
        throw new Error(text.trim() || 'Alias is already taken or invalid')
      }
      return text.trim()
    }
  },
  vgd: {
    name: 'v.gd',
    desc: 'Safe and previewable service',
    supportCustom: false,
    make: async (url) => {
      const res = await fetch(`https://v.gd/create.php?format=simple&url=${encodeURIComponent(url)}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      if (text.toLowerCase().includes('error')) throw new Error(text)
      return text.trim()
    }
  },
  clckru: {
    name: 'clck.ru',
    desc: 'Stable short link from Yandex',
    supportCustom: false,
    make: async (url) => {
      const res = await fetch(`https://clck.ru/--?url=${encodeURIComponent(url)}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      return text.trim()
    }
  },
  cleanuri: {
    name: 'CleanURI',
    desc: 'Clean & direct redirect',
    supportCustom: false,
    make: async (url) => {
      const res = await fetch('https://cleanuri.com/api/v1/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `url=${encodeURIComponent(url)}`
      })
      const data = await res.json()
      if (data.result_url) return data.result_url
      throw new Error(data.error || 'ɢᴀɢᴀʟ process URL')
    }
  },
  spoomemoji: {
    name: 'spoo.me (Emoji)',
    desc: 'Short link with unique emoji characters',
    supportCustom: false,
    make: async (url) => {
      const res = await fetch('https://spoo.me/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: `url=${encodeURIComponent(url)}&emojify=true`
      })
      const data = await res.json()
      if (data.short_url) return data.short_url
      throw new Error(data.error || 'ɢᴀɢᴀʟ process URL')
    }
  },
  smolurl: {
    name: 'SmolURL',
    desc: 'Simple and clean short-link service',
    supportCustom: false,
    make: async (url) => {
      const res = await fetch('https://smolurl.com/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ url })
      })
      const data = await res.json()
      if (data?.data?.short_url) return data.data.short_url
      throw new Error(data.message || 'ɢᴀɢᴀʟ process URL')
    }
  },
  hrefli: {
    name: 'href.li',
    desc: 'Anonymizer & referer remover',
    supportCustom: false,
    make: async (url) => `https://href.li/?${url}`
  },
  anonymz: {
    name: 'Anonymz',
    desc: 'Link anonim pengacak referrer',
    supportCustom: false,
    make: async (url) => `https://anonymz.com/?${url}`
  },
  nullrefer: {
    name: 'NullRefer',
    desc: 'Hide HTTP Referrer header',
    supportCustom: false,
    make: async (url) => `https://nullrefer.com/?${url}`
  }
}

const handler = async (m, { sock, conn, text, usedPrefix, command, reply }) => {
  const client = sock || conn || global.mainSock
  let input = (text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '') || '').trim()

  if (!input) {
    return reply(
      `🔗 *SHORTLINK GENERATOR*\n\n` +
      `*How to Use:*\n` +
      `• *${usedPrefix}${command} <url>*\n` +
      `  _Choose a short-link provider from the popup menu_\n\n` +
      `• *${usedPrefix}${command} <provider> <url>*\n` +
      `  _Langsung to provider tertentu_\n\n` +
      `• *${usedPrefix}${command} <provider> <url> <alias>*\n` +
      `  _Custom link name (tinyurl, spoome, dagd)_\n\n` +
      `💡 *ᴄᴏɴᴛᴏʜ:*\n` +
      `• ${usedPrefix}${command} https://google.com\n` +
      `• ${usedPrefix}${command} tinyurl https://api.kyzzz.xyz\n` +
      `• ${usedPrefix}${command} tinyurl https://api.kyzzz.xyz kyzzz-api`
    )
  }

  const parts = input.split(/\s+/)
  let selectedProvider = null
  let targetUrl = ''
  let customAlias = ''

  const maybeProvider = parts[0]?.toLowerCase()

  if (providers[maybeProvider] || maybeProvider === 'all') {
    selectedProvider = maybeProvider
    targetUrl = parts[1] || ''
    customAlias = parts.slice(2).join('-').trim()
  } else {
    targetUrl = parts[0]
    customAlias = parts.slice(1).join('-').trim()
  }

  if (!targetUrl) {
    return reply(`❌ Please enter URL that valid!\n*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} https://google.com`)
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = 'https://' + targetUrl
  }

  try {
    new URL(targetUrl)
  } catch {
    return reply(`❌ *Invalid URL!*\nMake sure the link format is correct, example: https://google.com`)
  }

  if (!selectedProvider && customAlias) {
    selectedProvider = 'tinyurl'
  }

  if (selectedProvider) {
    reply(global.mess?.wait || '⏳ Shortening URL...')

    if (selectedProvider === 'all') {
      const providerList = Object.keys(providers)
      const results = await Promise.allSettled(
        providerList.map(async (key) => {
          const p = providers[key]
          const link = await p.make(targetUrl, customAlias)
          return { key, name: p.name, link }
        })
      )

      let successText = `✅ *all SHORT-LINK RESULTS*\n\n🌐 *Original:* ${targetUrl}\n`
      if (customAlias) successText += `🏷️ *Custom Alias:* ${customAlias}\n`
      successText += '\n'

      let count = 0
      results.forEach((res, i) => {
        const key = providerList[i]
        const p = providers[key]
        if (res.status === 'fulfilled') {
          count++
          successText += `*${count}. ${p.name}*\n↳ ${res.value.link}\n\n`
        }
      })

      if (count === 0) {
        return reply(`❌ Sorry, all short-link services are currently unavailable. Please try again later.`)
      }
      successText += `_Total ${count}/${providerList.length} services created successfully._`
      return reply(successText.trim())
    }

    const prov = providers[selectedProvider]
    if (!prov) {
      return reply(`❌ Provider *${selectedProvider}* not found.`)
    }

    if (customAlias && !prov.supportCustom) {
      return reply(`⚠️ Provider *${prov.name}* does not support custom aliases. Providers that support custom aliases: *tinyurl*, *spoome*, *dagd*.`)
    }

    try {
      const shortUrl = await prov.make(targetUrl, customAlias)
      const caption = [
        `✅ *SHORTLINK ʙᴇʀʜᴀsɪʟ created*`,
        ``,
        `🌐 *Provider:* ${prov.name}`,
        `🔗 *Original:* ${targetUrl}`,
        customAlias ? `🏷️ *Custom Alias:* ${customAlias}` : null,
        `🚀 *✨ *ʜᴀsɪʟ:** ${shortUrl}`
      ].filter(Boolean).join('\n')

      return reply(caption)
    } catch (e) {
      return reply(`❌ ɢᴀɢᴀʟ shorten using *${prov.name}*:\n${e.message}`)
    }
  }

  const rows = [
    {
      id: `${usedPrefix}${command} all ${targetUrl}`,
      title: '⚡ all Provider (all)',
      description: 'Generate to all 11 web shortlink sekaligus'
    },
    ...Object.entries(providers).map(([key, prov]) => ({
      id: `${usedPrefix}${command} ${key} ${targetUrl}`,
      title: `${prov.supportCustom ? '✨ ' : '🔗 '}${prov.name}${prov.supportCustom ? ' (Bisa Custom)' : ''}`,
      description: `${prov.desc}`
    }))
  ]

  const messageText = `🔗 *SHORTLINK GENERATOR*\n\n🌐 *Target URL:* ${targetUrl}\n\nChoose one of the short-link providers below to shorten your URL:\n_(symbol ✨ indicates provider supports Custom Alias)_`

  try {
    if (client && typeof client.sendButtons === 'function') {
      return await client.sendButtons(m.chat, {
        text: messageText,
        footer: `${global.namaBot || 'PRECIOUS-MD'} • URL Shortener Tools`,
        buttons: [
          {
            title: '🌐 Select Web Shortlink',
            sections: [
              {
                title: 'list Web Shortlink',
                rows: rows
              }
            ]
          }
        ]
      }, { quoted: m })
    }
  } catch (err) {
    console.error('[SHORTLINK BUTTON ERROR]', err)
  }

  let caption = `🔗 *SHORTLINK GENERATOR*\n\n🌐 *Target URL:* ${targetUrl}\n\n*Choose an option by typing the command:*\n\n`
  caption += `• *${usedPrefix}${command} all ${targetUrl}* (all Services)\n`
  Object.entries(providers).forEach(([key, prov]) => {
    caption += `• *${usedPrefix}${command} ${key} ${targetUrl}* (${prov.name}${prov.supportCustom ? ' - Bisa Custom' : ''})\n`
  })
  return reply(caption.trim())
}

handler.help = ['shortlink <url>', 'shortlink <opsi> <url> [alias]']
handler.tags = ['tools']
handler.command =["shortlink"]
handler.limit = true
handler.register = false

export default rubby(handler, { command:[], category: "Tools" })
