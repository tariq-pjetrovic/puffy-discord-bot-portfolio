const fs       = require("fs");
const path     = require("path");
const schedule = require("node-schedule");
const { EmbedBuilder } = require("discord.js");

function rescheduleBreakRemovals(client) {
  const logPath = path.join(__dirname, "../logs/breaks.json");
  if (!fs.existsSync(logPath)) return;

  const breaks = JSON.parse(fs.readFileSync(logPath, "utf8"));
  for (const entry of breaks) {
    const { userId, guildId, expiresAt } = entry;
    const msLeft = expiresAt - Date.now();
    if (msLeft <= 0) continue;

    schedule.scheduleJob(new Date(expiresAt), async () => {
      try {
        const guild  = await client.guilds.fetch(guildId);
        const member = await guild.members.fetch(userId);

        // DM user
        const dm = new EmbedBuilder()
          .setColor("#A020F0")
          .setTitle("Welcome back!")
          .setDescription("Your break has ended!")
          .setTimestamp();
        await member.send({ embeds: [dm] }).catch(() => {});

        // Notify channel
        const config  = JSON.parse(fs.readFileSync("./config.json","utf8"));
        const channel = guild.channels.cache.get(config.breakChannel);
        if (channel) {
          const endEmbed = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle(`Break Ended — ${member.user.username}`)
            .setTimestamp();
          await channel.send({ embeds: [endEmbed] });
        }
      } catch (err) {
        console.error("Error re-scheduling break end:", err);
      }
    });
  }
}

module.exports = { rescheduleBreakRemovals };
