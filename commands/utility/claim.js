const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { denied_channel } = require("../../config.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("claim")
    .setDescription("claims a bounty on a user")
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Username of the player")
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const channel = await interaction.guild.channels.fetch(denied_channel);
      const username = interaction.options.getString("username");
      const interId = interaction.user.id;

      const logFilePath = path.join(__dirname, "../../logs/bountys.log");
      const logContent = fs.readFileSync(logFilePath, "utf8");
      const logLines = logContent.split("\n");
      let bountyInfo;
      let updatedLogLines = [];

      for (const line of logLines) {
        if (line.includes(username)) {
          bountyInfo = line.split("-");
          continue;
        }
        updatedLogLines.push(line);
      }

      if (!bountyInfo) {
        await interaction.reply({ content: "No bounty found for this username.", ephemeral: true });
        return;
      }

      const creatorId = bountyInfo[0];
      const award = bountyInfo[2] || "No reward";

      let embed = new EmbedBuilder()
        .setColor("#00FFFF")
        .setTitle("Bounty claimed")
        .addFields({ name: "Claiming:", value: `<@${interId}> has claimed a bounty. Award: ${award}`, inline: false });

      await interaction.reply({ content: `You've claimed the bounty! Contact <@${creatorId}> if there was a reward: ${award}`, ephemeral: true });
      
      await channel.send({ embeds: [embed] });

      fs.writeFileSync(logFilePath, updatedLogLines.join("\n"));
    } catch (error) {
      console.log(error);
      await interaction.reply({ content: "An error occurred while processing your request.", ephemeral: true });
    }
  },
};
