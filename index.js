require("dotenv").config();
const fs = require("fs");
const { Client, GatewayIntentBits } = require("discord.js");
const { google } = require("googleapis");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_API_KEY
});

const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
  checkYouTube();
  setInterval(checkYouTube, CHECK_INTERVAL);
});

async function checkYouTube() {
  try {
    const res = await youtube.search.list({
      part: "snippet",
      channelId: process.env.CHANNEL_ID,
      maxResults: 1,
      order: "date",
      type: "video"
    });

    const latestVideo = res.data.items[0];
    if (!latestVideo) return;

    const videoId = latestVideo.id.videoId;
    const data = JSON.parse(fs.readFileSync("lastVideo.json"));

    if (data.videoId === videoId) return;

    data.videoId = videoId;
    fs.writeFileSync("lastVideo.json", JSON.stringify(data));

    const channel = await client.channels.fetch(
      process.env.DISCORD_CHANNEL_ID
    );

    channel.send(
      `📢 **New YouTube Video Upload!**\n🎬 **${latestVideo.snippet.title}**\n🔗 https://youtu.be/${videoId}`
    );

  } catch (err) {
    console.error("YouTube check error:", err.message);
  }
}

client.login(process.env.DISCORD_TOKEN);
