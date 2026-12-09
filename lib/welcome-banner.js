import sharp from 'sharp'

const escapeXml = value => String(value || '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;')

function wrap(value, maxChars, maxLines) {
  const words = String(value || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  const lines = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = word
      if (lines.length === maxLines) break
    } else line = candidate
  }
  if (line && lines.length < maxLines) lines.push(line)
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.…]*$/, '')}…`
  }
  return lines.length ? lines : ['No group description set']
}

export async function createWelcomeBanner({ avatar, name, number, groupName, description, memberCount, botName = 'PRECIOUS-MD' }) {
  const width = 1280
  const height = 720
  const displayName = String(name || 'New member').slice(0, 70)
  const subject = String(groupName || 'WhatsApp group').slice(0, 90)
  const aboutLines = wrap(description || 'No group description set', 67, 3)
  let avatarUri = ''
  if (Buffer.isBuffer(avatar) && avatar.length) {
    try {
      const png = await sharp(avatar).rotate().resize(300, 300, { fit: 'cover' }).png().toBuffer()
      avatarUri = `data:image/png;base64,${png.toString('base64')}`
    } catch {}
  }
  const initials = escapeXml(displayName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || '👽')
  const avatarElement = avatarUri
    ? `<image href="${avatarUri}" x="95" y="258" width="280" height="280" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
    : `<text x="235" y="430" text-anchor="middle" font-family="Arial,sans-serif" font-size="94" font-weight="700" fill="#c7d2fe">${initials}</text>`
  const descriptionSvg = aboutLines.map((line, i) => `<text x="455" y="507" dy="${i * 39}" class="description">${escapeXml(line)}</text>`).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070b1a"/><stop offset="1" stop-color="#172544"/></linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#06b6d4"/></linearGradient>
      <clipPath id="avatarClip"><circle cx="235" cy="398" r="140"/></clipPath>
      <style>.description{font:24px Arial,sans-serif;fill:#cbd5e1}</style>
    </defs>
    <rect width="1280" height="720" rx="0" fill="url(#bg)"/>
    <circle cx="1120" cy="110" r="160" fill="#7c3aed" opacity=".12"/>
    <circle cx="1080" cy="650" r="230" fill="#06b6d4" opacity=".08"/>
    <rect x="42" y="42" width="1196" height="636" rx="38" fill="#0c1429" stroke="#334155" stroke-width="2"/>
    <rect x="42" y="42" width="1196" height="13" rx="7" fill="url(#accent)"/>
    <text x="92" y="112" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="4" fill="#67e8f9">${escapeXml(botName.toUpperCase())}  •  PROJECT GALAXY</text>
    <text x="92" y="184" font-family="Arial,sans-serif" font-size="39" font-weight="700" fill="#f8fafc">Welcome to ${escapeXml(subject)}</text>
    <circle cx="235" cy="398" r="153" fill="url(#accent)" opacity=".9"/>
    <circle cx="235" cy="398" r="144" fill="#111827"/>
    ${avatarElement}
    <text x="455" y="301" font-family="Arial,sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#a78bfa">NEW MEMBER</text>
    <text x="455" y="367" font-family="Arial,sans-serif" font-size="45" font-weight="700" fill="#f8fafc">${escapeXml(displayName)}</text>
    <text x="455" y="407" font-family="Arial,sans-serif" font-size="22" fill="#94a3b8">@${escapeXml(number || 'WhatsApp member')}</text>
    <rect x="455" y="443" width="700" height="2" fill="#334155"/>
    <text x="455" y="480" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2" fill="#67e8f9">GROUP DESCRIPTION</text>
    ${descriptionSvg}
    <rect x="92" y="584" width="1096" height="1" fill="#334155"/>
    <text x="92" y="633" font-family="Arial,sans-serif" font-size="21" fill="#cbd5e1">${Number(memberCount) || 0} members</text>
    <text x="1188" y="633" text-anchor="end" font-family="Arial,sans-serif" font-size="17" fill="#64748b">${escapeXml(botName)}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}
