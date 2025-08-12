const { SlashCommandBuilder } = require("@discordjs/builders");
const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");
const config = require("../../config.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("got")
    .setDescription("Tell the GMs who you've recruited")
    .addStringOption((option) =>
      option
        .setName("player")
        .setDescription("The player you've recruited")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("recruiter")
        .setDescription("The recruiter of the player")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("main-gamemode")
        .setDescription("The main gamemode of the player ( can be multiple )")
        .setRequired(false)
        ),

  async execute(interaction) {
    const player = interaction.options.getString("player").toLowerCase();
    const recruiter = interaction.options.getString("recruiter").toLowerCase();    
    const mainGamemode = interaction.options.getString("main-gamemode") || "none";
    const currentUnixTime = Math.floor(Date.now() / 1000);
    const date = new Date().toISOString().slice(0, 10);

    const gotLogPath = path.join(__dirname, "../../logs/got.json");
    const gamemodefilepath = path.resolve(__dirname, '../../logs/gamemode-member.json');
    const recruitedPlayersPath = path.join(__dirname, "../../logs/recruitedPlayers.json");

    try {
      /*try {
        const content = fs.readFileSync(gamemodefilepath, "utf8");
        const gamemodeData = JSON.parse(content);
        // Save the gamemode data to the file, if it currently exists, += it's value, if not, add it
        gamemodeData[player] = mainGamemode;
        // Check if it already exists, if not, create it
        fs.writeFileSync(gamemodefilepath, JSON.stringify(gamemodeData, null, 2));
      } catch (err) {
        console.error("Error reading or writing gamemode file:", err);
        await interaction.reply({
          content: "An error occurred while processing the gamemode data.",
          ephemeral: true,
        });
        return;
      }*/

      // Ensure log files exist and are initialized
      if (!fs.existsSync(gotLogPath)) fs.writeFileSync(gotLogPath, JSON.stringify([]));
      if (!fs.existsSync(recruitedPlayersPath)) fs.writeFileSync(recruitedPlayersPath, JSON.stringify([]));

      // Read existing logs
      const gotLog = JSON.parse(fs.readFileSync(gotLogPath, "utf8"));
      const recruitedPlayers = JSON.parse(fs.readFileSync(recruitedPlayersPath, "utf8"));

      // Update logs
      gotLog.push({ recruiter, unixTime: currentUnixTime });
      recruitedPlayers.push({ player, recruiter, date, unixTime: currentUnixTime });

      fs.writeFileSync(gotLogPath, JSON.stringify(gotLog, null, 2));
      fs.writeFileSync(recruitedPlayersPath, JSON.stringify(recruitedPlayers, null, 2));

      // Calculate stats for the last 30 days
      const thirtyDaysAgo = currentUnixTime - 30 * 24 * 60 * 60;
      const recentRecruitments = gotLog.filter(
        (entry) => entry.recruiter.toLowerCase() === recruiter && entry.unixTime >= thirtyDaysAgo
      );      
      const recruiterCount = recentRecruitments.length;

      const leaderboard = gotLog.reduce((counts, entry) => {
        if (entry.unixTime >= thirtyDaysAgo) {
          const name = entry.recruiter.toLowerCase();
          counts[name] = (counts[name] || 0) + 1;
        }
        return counts;
      }, {});

      const ranked = Object.entries(leaderboard).sort((a, b) => b[1] - a[1]);
      const recruiterRank = ranked.findIndex(([name]) => name.toLowerCase() === recruiter) + 1;

      const formattedPlayer = player.charAt(0).toUpperCase() + player.slice(1);
      const formattedRecruiter = recruiter.charAt(0).toUpperCase() + recruiter.slice(1);

      // Create embed
      const embed = new EmbedBuilder()
        .setColor("#31b0ac")
        .setTitle("New Member!")
        .setDescription(`Welcome to the guild ${formattedPlayer}, recruited by ${formattedRecruiter}!`)
        .setFooter({
          text: `This recruiter has recruited ${recruiterCount} players in the last 30 days and is ranked #${recruiterRank}.`,
        });

      // Send responses
      await interaction.reply({ embeds: [embed], ephemeral: true });

      const logChannel = interaction.guild.channels.cache.get(config.denied_channel);
      if (logChannel) await logChannel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Error in 'got' command:", err);
      await interaction.reply({
        content: "An error occurred while processing your request.",
        ephemeral: true,
      });
    }
  },
};
