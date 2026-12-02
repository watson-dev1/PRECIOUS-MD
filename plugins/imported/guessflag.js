import { getAccount, saveEconomy } from '../../lib/economy.js'

const TIMEOUT = 120000
const REWARD = 4999
const DATA_URL = 'https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakbendera2.json'

// Active games live on global so the answer listener (lib/events/imported.js) can see them.
const games = (global.guessFlagGames ||= new Map())

let handler = async (m, { waClient, command, prefix }) => {
    if (command === 'fhint') {
        const game = games.get(m.chat)
        if (!game) return m.reply('There is no active flag game in this chat.')
        return m.reply('```' + game.answer.name.replace(/[AIUEOaiueo]/g, '_') + '```')
    }

    if (games.has(m.chat)) return m.reply('There are still unanswered questions in this chat.')
    const response = await fetch(DATA_URL, { signal: AbortSignal.timeout(20000) })
    const list = await response.json()
    const answer = list[Math.floor(Math.random() * list.length)]
    const caption = `*GUESSFLAG*\nTimeout *${(TIMEOUT / 1000).toFixed(2)} seconds*\nReply to this message with your answer.\nUse ${prefix}fhint for a hint\nReward: ${REWARD} XP`
    const sent = await waClient.sendMessage(m.chat, { image: { url: answer.img }, caption }, { quoted: m })

    const timer = setTimeout(() => {
        if (games.get(m.chat)?.sentId !== sent.key.id) return
        games.delete(m.chat)
        waClient.sendMessage(m.chat, { text: `Time's up!\nThe answer is *${answer.name}*` }, { quoted: sent }).catch(() => {})
    }, TIMEOUT)
    timer.unref?.()
    games.set(m.chat, { answer, sentId: sent.key.id, sent, timer, reward: REWARD })
}
handler.command = ['guessflag', 'fhint']
handler.help = ['guessflag', 'fhint']
handler.group = true
export default handler

export function awardFlagWin(jid, reward) {
    getAccount(jid).xp += reward
    saveEconomy()
}
