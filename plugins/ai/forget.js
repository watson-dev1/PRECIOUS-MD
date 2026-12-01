import { clearChatbotConversation } from '../../lib/events/chatbot.js'

const handler = async m => {
    const cleared = clearChatbotConversation(m.chat, m.sender)
    return m.reply(cleared
        ? '🧹 Your chatbot conversation context has been cleared. Start a new topic whenever you like.'
        : 'There is no saved chatbot context for this conversation yet.')
}

handler.command = ['forget', 'newtopic']
handler.category = 'AI & Tools'
handler.description = 'Clear your own chatbot conversation context'
handler.usage = 'forget'

export default handler
