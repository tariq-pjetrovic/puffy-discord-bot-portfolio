const { SlashCommandBuilder } = require("@discordjs/builders");
const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("monthlyrecruits")
    .setDescription("Check the number of recruits for a recruiter in the last 30 days")
    .addStringOption((option) =>
      option
        .setName("recruiter")
        .setDescription("The name of the recruiter to check")
        .setRequired(true)
    ),

  async execute(interaction) {
    const recruiter = interaction.options.getString("recruiter");
    const currentUnixTime = Math.floor(Date.now() / 1000);
    const thirtyDaysAgo = currentUnixTime - 30 * 24 * 60 * 60;

    const gotLogPath = path.join(__dirname, "../../logs/got.json");

    try {
      // Ensure log file exists
      if (!fs.existsSync(gotLogPath)) {
        return interaction.reply({
          content: "No recruitment logs found.",
          ephemeral: true,
        });
      }

      // Read log data
      const gotLog = JSON.parse(fs.readFileSync(gotLogPath, "utf8"));

      // Filter logs for the recruiter in the last 30 days
      const recentRecruitments = gotLog.filter(
        (entry) => entry.recruiter === recruiter && entry.unixTime >= thirtyDaysAgo
      );

      const recruitCount = recentRecruitments.length;

      // Create response embed
      const embed = new EmbedBuilder()
        .setColor("#31b0ac")
        .setTitle("Monthly Recruitment Summary")
        .setDescription(
          `Recruiter: ${recruiter}
          Total recruits in the last 30 days: ${recruitCount}`
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (err) {
      console.error("Error in 'monthlyrecruits' command:", err);
      await interaction.reply({
        content: "An error occurred while processing your request.",
        ephemeral: true,
      });
    }
  },
};