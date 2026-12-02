let handler = async (m, { text, args, command, prefix }) => {
    prefix = prefix || global.prefix || '.'
    const input = String(text || m.quoted?.text || '').trim()
    const [w, h] = [parseFloat(args[0]), parseFloat(args[1])]
    if (!(w > 0) || !(h > 0)) return m.reply(`Use: ${prefix}${command} 70 175 (weight in kg, height in cm)`)
    const bmi = w / ((h / 100) ** 2)
    const label = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese'
    return m.reply(`⚖️ *BMI:* ${bmi.toFixed(1)}\nCategory: ${label}\n\n_General guide only, not medical advice._`)
}

handler.help = ['bmi <weight kg> <height cm>']
handler.command = ['bmi', 'bmicalc']
handler.category = 'Extra Tools'
export default handler
