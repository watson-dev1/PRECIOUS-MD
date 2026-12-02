import { openStore } from './featurestore.js'

// Settings for the imported passive features (antifake, anticmds, autosticker, autodetect, autobio).
const store = () => openStore('imported', { antifake: {}, anticmds: {}, autosticker: {}, autodetect: {}, autobio: false })

export function isEnabled(feature, chat) {
    const data = store().data
    return feature === 'autobio' ? Boolean(data.autobio) : Boolean(data[feature]?.[chat])
}

export function setEnabled(feature, chat, value) {
    const data = store().data
    if (feature === 'autobio') data.autobio = Boolean(value)
    else (data[feature] ||= {})[chat] = Boolean(value)
    store().save()
}
