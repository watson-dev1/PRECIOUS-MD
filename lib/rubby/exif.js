import { toWebp, addStickerExif } from '../converter.js'

// createSticker(buffer, { packName, packPublish, isVideo }) -> webp sticker Buffer (with pack/author exif)
export async function createSticker(buffer, options = {}) {
    const isVideo = Boolean(options.isVideo)
    const webp = await toWebp(buffer, isVideo ? 'mp4' : 'jpg', { isVideo })
    return await addStickerExif(webp, {
        packname: options.packName ?? options.packname ?? global.packname ?? 'PRECIOUS-MD',
        author: options.packPublish ?? options.author ?? global.author ?? 'PRECIOUS-MD'
    })
}
