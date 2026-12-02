// Anonymous file uploaders (catbox first, uguu as fallback). Return a public URL string.
async function uploadCatbox(buffer, fileName = 'file.bin') {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', new Blob([buffer]), fileName)
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form, signal: AbortSignal.timeout(60000) })
    const url = (await res.text()).trim()
    if (!/^https?:\/\//.test(url)) throw new Error('catbox upload failed')
    return url
}

export async function pomf(buffer, fileName = 'file.bin') {
    const form = new FormData()
    form.append('files[]', new Blob([buffer]), fileName)
    const res = await fetch('https://uguu.se/upload', { method: 'POST', body: form, signal: AbortSignal.timeout(60000) })
    const json = await res.json()
    const url = json?.files?.[0]?.url
    if (!url) throw new Error('uguu upload failed')
    return url
}

export async function uploadMedia(buffer, fileName = 'file.bin') {
    try { return await uploadCatbox(buffer, fileName) } catch { return await pomf(buffer, fileName) }
}
