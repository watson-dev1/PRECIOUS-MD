import { rubby } from '../../../lib/rubby/compat.js'
import axios from "axios";

const handler = async (m, { sock, isPremium, isOwner, reply }) => {
	if (!isPremium && !isOwner) {
		return reply(global.mess.vip);
	}

	if (global.mess?.wait) reply(global.mess.wait);
	if (typeof global.react === "function") global.react(sock, m, "loading");

	try {
		const apiUrl = global.API("kyzz", "/api/nsfw/masturbation", {}, "apikey");
		const res = await axios.get(apiUrl, {
			responseType: "arraybuffer",
			timeout: 30000
		});

		const contentType = res.headers["content-type"] || "";
		let mediaBuffer = null;
		let isGif = false;

		if (contentType.includes("application/json")) {
			const jsonStr = Buffer.from(res.data).toString("utf-8");
			const json = JSON.parse(jsonStr);
			const imgUrl = json.url || json.result || json.image || json.data;
			if (!imgUrl) throw new Error("URL gambar tidak ditemukan pada response API.");
			const imgRes = await axios.get(imgUrl, { responseType: "arraybuffer", timeout: 30000 });
			mediaBuffer = Buffer.from(imgRes.data);
			isGif = imgUrl.toLowerCase().endsWith(".gif") || imgRes.headers["content-type"]?.includes("gif");
		} else {
			mediaBuffer = Buffer.from(res.data);
			isGif = contentType.includes("gif") || "masturbation" === "gifs";
		}

		if (!mediaBuffer || mediaBuffer.length === 0) {
			throw new Error("Buffer media kosong");
		}

		const caption = "huuuu cabulllll";

		if (isGif) {
			await sock.sendMessage(m.chat, {
				video: mediaBuffer,
				gifPlayback: true,
				caption: caption
			}, { quoted: m });
		} else {
			await sock.sendMessage(m.chat, {
				image: mediaBuffer,
				caption: caption
			}, { quoted: m });
		}

		if (typeof global.react === "function") global.react(sock, m, "success");
	} catch (e) {
		console.error("[NSFW masturbation ERROR]:", e.message);
		if (typeof global.react === "function") global.react(sock, m, "error");
		return reply("❌ Gagal mengambil gambar NSFW. Silakan coba lagi nanti.");
	}
};

handler.help = ["masturbation"];
handler.tags = ["nsfw"];
handler.command = ["masturbation"];
handler.premium = true;
handler.limit = true;
handler.register = true;

export default rubby(handler, { command: ["masturbation"], category: "NSFW" })
