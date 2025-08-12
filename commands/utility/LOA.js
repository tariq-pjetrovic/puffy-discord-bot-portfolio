const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");
const schedule = require("node-schedule");
const config = require("../../config.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("loa")
    .setDescription("Issues an LOA and notifies senior staff of your absence")
    .addStringOption((option) =>
      option
        .setName("ign")
        .setDescription("Your in-game name")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Type of break.")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("time")
        .setDescription("Duration in days (ex: 5d)")
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const ign = interaction.options.getString("ign");
      const reason = interaction.options.getString("reason");
      const time = interaction.options.getString("time");

      const responseEmbed = new EmbedBuilder()
        .setColor("#A020F0")
        .setTitle("LOA - " + interaction.user.username)
        .addFields(
          { name: "IGN", value: ign },
          { name: "Reason", value: reason },
          { name: "Discord", value: interaction.user.username },
          { name: "\u200B", value: "\u200B" },
          { name: "Duration", value: time, inline: true }
        )
        .setTimestamp();

      const member = interaction.member;

      const configPath = path.join(__dirname, "../../config.json");
      const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
      const logChannel = interaction.guild.channels.cache.get(config.loaChannel);
      if (!logChannel) {
        return interaction.reply({
          content: "LOA log channel not found in the configuration.",
          ephemeral: true,
        });
      }

      const dmEmbed = new EmbedBuilder()
        .setColor("#A020F0")
        .setTitle("LOA Issued")
        .setDescription("Your LOA has been issued. Enjoy your break and come back refreshed!")
        .setTimestamp();
      await interaction.user.send({ embeds: [dmEmbed] }).catch(console.error);

      try {
        await member.setNickname(`[LOA] ${member.displayName}`);
      } catch (e) {
        console.error("Error setting LOA nickname:", e);
      }

      // Parse the duration (expecting a value like "5d")
      let durationInMs = 0;
      if (time.toLowerCase().endsWith("d")) {
        const days = parseFloat(time.slice(0, -1));
        if (!isNaN(days)) {
          durationInMs = days * 24 * 60 * 60 * 1000;
        } else {
          console.error("Invalid number of days provided in LOA time.");
        }
      } else {
        console.error("Time must be provided in days (ex: 5d).");
      }
      const expiresAt = Date.now() + durationInMs;

      const expirationDate = new Date(expiresAt);
      schedule.scheduleJob(expirationDate, async () => {
        try {
          const response = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle("LOA Ended - " + interaction.user.username)
            .setTimestamp();
      
          const member = interaction.member;
          const guild = interaction.guild;
          const memberToEdit = await guild.members.fetch(interaction.user.id);
          if (memberToEdit && memberToEdit.displayName.startsWith("[LOA] ")) {
            const newNick = memberToEdit.displayName.replace(/^\[LOA\]\s*/, "");
            await memberToEdit.setNickname(newNick);
            console.log(`Removed [LOA] prefix from ${interaction.user.username}`);
          }
          const endEmbed = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle("Welcome back!")
            .setDescription("Your LOA has ended. We hope you had a refreshing break!")
            .setTimestamp();

          await interaction.user.send({ embeds: [endEmbed] });

          return logChannel.send({ embeds: [response] });
        } catch (err) {
          console.error("Error removing LOA prefix:", err);
        }
      });

      const loaLogPath = path.join(__dirname, "../../logs/loa.json");
      let loaData = [];
      if (fs.existsSync(loaLogPath)) {
        try {
          loaData = JSON.parse(fs.readFileSync(loaLogPath, "utf8"));
        } catch (e) {
          console.error("Error reading LOA log file:", e);
        }
      }

      loaData.push({
        userid: interaction.user.id,
        username: interaction.user.username,
        guildId: interaction.guild.id,
        expiresAt: expiresAt,
      });
      fs.writeFileSync(loaLogPath, JSON.stringify(loaData, null, 2));


      await logChannel.send({ embeds: [responseEmbed] });

      await interaction.reply({ content: "LOA issued!", ephemeral: true });
    } catch (error) {
      console.error("Error in /loa command:", error);
      if (!interaction.replied) {
        await interaction.reply({
          content: "There was an error issuing your LOA.",
          ephemeral: true,
        });
      }
    }
  },
};