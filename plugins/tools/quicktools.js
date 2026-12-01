import crypto from 'crypto'

const morseMap = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---',
  k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-',
  u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.', '-': '-....-', '@': '.--.-.'
}
const reverseMorse = Object.fromEntries(Object.entries(morseMap).map(([key, value]) => [value, key]))
const pick = items => items[Math.floor(Math.random() * items.length)]
const quotes = [
  'Great things are done by a series of small things brought together. — Vincent van Gogh',
  'It always seems impossible until it is done. — Nelson Mandela',
  'The secret of getting ahead is getting started. — Mark Twain',
  'Well done is better than well said. — Benjamin Franklin',
  'Believe you can and you are halfway there. — Theodore Roosevelt'
]
const jokes = [
  'Why did the developer go broke? Because they used up all their cache.',
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I told my computer I needed a break. It said: “No problem, I’ll go to sleep.”',
  'Why was the JavaScript developer sad? They did not know how to null their feelings.'
]
const facts = [
  'Honey never spoils when stored properly; edible honey has been found in ancient tombs.',
  'Octopuses have three hearts.',
  'A day on Venus is longer than its year.',
  'Bananas are botanically berries, while strawberries are not.',
  'The Eiffel Tower can grow a little taller in hot weather as its metal expands.'
]
const riddles = [
  ['What has keys but cannot open locks?', 'A piano.'],
  ['What gets wetter the more it dries?', 'A towel.'],
  ['What has a face and two hands but no arms or legs?', 'A clock.'],
  ['What has to be broken before you can use it?', 'An egg.']
]

function evaluateMath(source) {
  const tokens = String(source).match(/\d+(?:\.\d+)?|[()+*/%\-]/g) || []
  if (tokens.join('') !== String(source).replace(/\s+/g, '')) throw new Error('Use numbers and + - * / % parentheses only.')
  let i = 0
  const primary = () => {
    const token = tokens[i++]
    if (token === '(') {
      const value = expression()
      if (tokens[i++] !== ')') throw new Error('Missing closing parenthesis.')
      return value
    }
    if (token === '-') return -primary()
    if (token === '+') return primary()
    const value = Number(token)
    if (!Number.isFinite(value)) throw new Error('Invalid expression.')
    return value
  }
  const term = () => {
    let value = primary()
    while (['*', '/', '%'].includes(tokens[i])) {
      const op = tokens[i++], rhs = primary()
      if ((op === '/' || op === '%') && rhs === 0) throw new Error('Cannot divide by zero.')
      value = op === '*' ? value * rhs : op === '/' ? value / rhs : value % rhs
    }
    return value
  }
  const expression = () => {
    let value = term()
    while (tokens[i] === '+' || tokens[i] === '-') {
      const op = tokens[i++], rhs = term()
      value = op === '+' ? value + rhs : value - rhs
    }
    return value
  }
  if (!tokens.length) throw new Error('Enter a math expression.')
  const result = expression()
  if (i !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid expression.')
  return result
}

async function handler(m, { command, args, text }) {
  const rawMessage = String(m.text || '')
  const prefix = String(m.prefix || global.prefix || '.')
  const commandPattern = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${command}(?:\\s+|$)`, 'i')
  const messageText = rawMessage.replace(commandPattern, '')
  const input = String(m.quoted?.text || messageText || text || args?.join(' ') || '').trim()
  const words = input.split(/\s+/).filter(Boolean)
  let result
  switch (command) {
    case 'reverse': result = input ? [...input].reverse().join('') : 'Usage: .reverse <text>'; break
    case 'upper': result = input ? input.toLocaleUpperCase() : 'Usage: .upper <text>'; break
    case 'lower': result = input ? input.toLocaleLowerCase() : 'Usage: .lower <text>'; break
    case 'title': result = input ? input.toLocaleLowerCase().replace(/\b\p{L}/gu, c => c.toLocaleUpperCase()) : 'Usage: .title <text>'; break
    case 'charcount': result = `Characters: ${[...input].length}${input ? ` (excluding spaces: ${[...input.replace(/\s/g, '')].length})` : '\nUsage: .charcount <text>'}`; break
    case 'wordcount': result = `Words: ${words.length}${input ? '' : '\nUsage: .wordcount <text>'}`; break
    case 'linecount': result = `Lines: ${input ? input.split(/\r?\n/).length : 0}`; break
    case 'trimtext': result = input ? input.split(/\r?\n/).map(line => line.trim()).filter(Boolean).join('\n') : 'Usage: .trimtext <text>'; break
    case 'dedupe': result = input ? [...new Set(input.split(/\r?\n/).map(x => x.trim()).filter(Boolean))].join('\n') : 'Usage: .dedupe <one item per line>'; break
    case 'sortlines': result = input ? input.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n') : 'Usage: .sortlines <one item per line>'; break
    case 'shufflelines': result = input ? input.split(/\r?\n/).sort(() => Math.random() - 0.5).join('\n') : 'Usage: .shufflelines <one item per line>'; break
    case 'repeattext': {
      const match = input.match(/^(\d{1,2})\s+([\s\S]+)$/)
      result = match ? Array.from({ length: Math.min(20, Number(match[1])) }, () => match[2]).join('\n') : 'Usage: .repeattext <1-20> <text>'
      break
    }
    case 'randomcase': result = input ? [...input].map(c => Math.random() < 0.5 ? c.toLowerCase() : c.toUpperCase()).join('') : 'Usage: .randomcase <text>'; break
    case 'emojicount': result = `Emoji count: ${[...input.matchAll(/\p{Extended_Pictographic}/gu)].length}`; break
    case 'links': result = input.match(/https?:\/\/[^\s<>()]+/gi)?.join('\n') || 'No links found.'; break
    case 'numbers': result = input.match(/\+?\d[\d\s().-]{4,}\d/g)?.join('\n') || 'No phone-like numbers found.'; break
    case 'urlencode': result = input ? encodeURIComponent(input) : 'Usage: .urlencode <text>'; break
    case 'urldecode': try { result = decodeURIComponent(input.replace(/\+/g, ' ')) } catch { result = 'That URL-encoded text is invalid.' } break
    case 'base64': result = input ? Buffer.from(input, 'utf8').toString('base64') : 'Usage: .base64 <text>'; break
    case 'unbase64': try { result = input ? Buffer.from(input, 'base64').toString('utf8') : 'Usage: .unbase64 <base64>' } catch { result = 'Invalid Base64 input.' } break
    case 'binary': result = input ? [...Buffer.from(input, 'utf8')].map(byte => byte.toString(2).padStart(8, '0')).join(' ') : 'Usage: .binary <text>'; break
    case 'unbinary': {
      const chunks = input.split(/\s+/).filter(Boolean)
      result = chunks.length && chunks.every(x => /^[01]{8}$/.test(x)) ? Buffer.from(chunks.map(x => parseInt(x, 2))).toString('utf8') : 'Usage: .unbinary <8-bit groups separated by spaces>'
      break
    }
    case 'morse': result = input ? [...input.toLowerCase()].map(c => c === ' ' ? '/' : (morseMap[c] || '?')).join(' ') : 'Usage: .morse <text>'; break
    case 'unmorse': result = input ? input.split(/\s+/).map(c => c === '/' ? ' ' : (reverseMorse[c] || '?')).join('') : 'Usage: .unmorse <Morse>'; break
    case 'hexencode': result = input ? Buffer.from(input, 'utf8').toString('hex') : 'Usage: .hexencode <text>'; break
    case 'hexdecode': result = input && /^(?:[a-f\d]{2})+$/i.test(input) ? Buffer.from(input, 'hex').toString('utf8') : 'Usage: .hexdecode <even-length hex>'; break
    case 'choose': {
      const options = input.split('|').map(value => value.trim()).filter(Boolean)
      result = options.length > 1 ? `I choose: ${pick(options)}` : 'Usage: .choose <option 1> | <option 2> | ...'
      break
    }
    case 'randnum': {
      const m2 = input.match(/^(-?\d+)\s+(-?\d+)$/)
      if (!m2 || Number(m2[1]) > Number(m2[2]) || Number(m2[2]) - Number(m2[1]) > 1e9) result = 'Usage: .randnum <minimum> <maximum>'
      else result = String(crypto.randomInt(Number(m2[1]), Number(m2[2]) + 1))
      break
    }
    case 'password': {
      const length = Number(input || 16)
      if (!Number.isInteger(length) || length < 8 || length > 64) result = 'Usage: .password [length 8-64]'
      else result = crypto.randomBytes(length).toString('base64url').slice(0, length)
      break
    }
    case 'uuid': result = crypto.randomUUID(); break
    case 'quote': result = pick(quotes); break
    case 'joke': result = pick(jokes); break
    case 'fact': result = pick(facts); break
    case 'riddle': { const [q, a] = pick(riddles); result = `Riddle: ${q}\nAnswer: ${a}`; break }
    case 'calc': try { result = String(evaluateMath(input)) } catch (error) { result = error.message } break
    case 'date': result = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date()); break
    case 'time': try { result = `${new Intl.DateTimeFormat('en', { timeStyle: 'long', timeZone: input || 'UTC' }).format(new Date())} (${input || 'UTC'})` } catch { result = 'Unknown time zone. Try a name such as Africa/Harare or America/New_York.' } break
    case 'countdown': {
      const date = new Date(input)
      if (!input || Number.isNaN(date.getTime())) result = 'Usage: .countdown <date, e.g. 2027-01-01>'
      else { const delta = date.getTime() - Date.now(); result = delta <= 0 ? 'That date is now or in the past.' : `${Math.floor(delta / 86400000)} days, ${Math.floor(delta % 86400000 / 3600000)} hours, ${Math.floor(delta % 3600000 / 60000)} minutes remaining until ${date.toISOString()}` }
      break
    }
    case 'slug': result = input ? input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'Usage: .slug <text>'; break
    case 'initials': result = words.map(word => [...word][0].toLocaleUpperCase()).join('') || 'Usage: .initials <name>'; break
    default: result = 'Unknown utility command.'
  }
  return m.reply(String(result))
}

handler.command = [
  'reverse', 'upper', 'lower', 'title', 'charcount', 'wordcount', 'linecount', 'trimtext', 'dedupe', 'sortlines',
  'shufflelines', 'repeattext', 'randomcase', 'emojicount', 'links', 'numbers', 'urlencode', 'urldecode', 'base64',
  'unbase64', 'binary', 'unbinary', 'morse', 'unmorse', 'hexencode', 'hexdecode', 'choose', 'randnum', 'password',
  'uuid', 'quote', 'joke', 'fact', 'riddle', 'calc', 'date', 'time', 'countdown', 'slug', 'initials'
]
handler.category = 'Tools'
handler.description = '40 new text, encoding, random, date, and math utilities.'
export default handler
