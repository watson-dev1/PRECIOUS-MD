let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const map = { a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.' }
    const rev = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]))
    const mode = (args[0] || '').toLowerCase()
    const data = input.replace(/^\S+\s*/, '')
    if (!['encode', 'decode'].includes(mode) || !data) return m.reply(`Use: ${prefix}${command} encode hello\n${prefix}${command} decode .... . .-.. .-.. ---`)
    if (mode === 'encode') return m.reply(data.toLowerCase().split('').map(c => c === ' ' ? '/' : map[c] || '').filter(Boolean).join(' '))
    return m.reply(data.split(' / ').map(w => w.split(' ').map(c => rev[c] || '').join('')).join(' '))
}

handler.help = ['morse encode|decode <text>']
handler.command = ['morse', 'tomorse']
handler.category = 'Extra Tools'
export default handler
