import { rubby } from '../../../lib/rubby/compat.js'
import axios from "axios";
import FormData from "form-data";
import crypto from "crypto";

let handler = async (m, { sock, reply }) => {
  try {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || "";

    if (!mime.startsWith("image/")) {
      return m.reply("🌸 *ʜᴀʀᴀᴘ ʀᴇᴘʟʏ / ᴋɪʀɪᴍ ɢᴀᴍʙᴀʀ ʏᴀɴɢ ɪɴɢɪɴ ᴅɪ-ʜᴅ-ᴋᴀɴ ʏᴀᴀ!* ✨");
    }

    reply(global.mess?.wait || "⏳ ᴍᴏʜᴏɴ ᴛᴜɴɢɢᴜ, sᴇᴅᴀɴɢ ᴅɪᴘʀᴏsᴇs... 🎀✨");

    let media = await q.download();

    const serial = crypto.randomBytes(16).toString("hex");
    const fname = `Image_${crypto.randomBytes(6).toString("hex")}.jpg`;

    const form = new FormData();

    form.append("original_image_file", media, {
      filename: fname,
      contentType: "image/jpeg",
    });

    form.append("scale_factor", 3);
    form.append("upscale_type", "image-upscale");

    const headers = {
      ...form.getHeaders(),
      "product-serial": serial,
    };

    const createJob = await axios.post(
      "https://api.unblurimage.ai/api/imgupscaler/v2/ai-image-unblur/create-job",
      form,
      { headers }
    );

    const jobId = createJob.data?.result?.job_id;

    if (!jobId) {
      return m.reply("❌ ɢᴀɢᴀʟ ᴍᴇᴍʙᴜᴀᴛ ᴊᴏʙ ᴜᴘsᴄᴀʟᴇ ʜᴅ.");
    }

    let outputUrl = null;
    const timeout = Date.now() + 180000;

    while (Date.now() < timeout) {
      const poll = await axios.get(
        `https://api.unblurimage.ai/api/imgupscaler/v2/ai-image-unblur/get-job/${jobId}`,
        { headers }
      );

      if (
        poll.data.code === 100000 &&
        poll.data.result?.output_url?.[0]
      ) {
        outputUrl = poll.data.result.output_url[0];
        break;
      }

      await new Promise((r) => setTimeout(r, 3000));
    }

    if (!outputUrl) {
      return m.reply("❌ ɢᴀɢᴀʟ ᴍᴇɴᴅᴀᴘᴀᴛᴋᴀɴ ʜᴀsɪʟ ʜᴅ.");
    }

    const resultImg = await axios.get(outputUrl, {
      responseType: "arraybuffer",
    });

    await sock.sendMessage(
      m.chat,
      {
        image: Buffer.from(resultImg.data),
        caption: "✨ *ʜᴀsɪʟ ᴜᴘsᴄᴀʟᴇ ʜᴅ (3x)* ✨\n\n🖼️ *sᴛᴀᴛᴜs:* ɢᴀᴍʙᴀʀ ʙᴇʀʜᴀsɪʟ ᴅɪᴊᴇʀɴɪʜᴋᴀɴ 🌸\n🎀 *sᴇʟᴇsᴀɪ ᴅᴀʟᴀᴍ ᴋᴜᴀʟɪᴛᴀs ᴛɪɴɢɢɪ!*",
      },
      { quoted: m }
    );
  } catch (err) {
    console.error(err);

    m.reply(
      `❌ ᴀᴅᴀ ʏᴀɴɢ ᴇʀʀᴏʀ ɴɪʜ 🥺:\n${err?.response?.data?.message || err.message}`
    );
  }
};

handler.help = ["unblurhd", "hd"];
handler.tags = ["tools"];
handler.command = ["unblur", "upscalehd"];
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["unblur", "upscalehd"], category: "Tools" })
