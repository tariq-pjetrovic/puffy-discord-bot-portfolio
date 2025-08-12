const { SlashCommandBuilder } = require("@discordjs/builders");
const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("review")
    .setDescription("See the top recruiters for the past month."),

  async execute(interaction) {
    const gotLogPath = path.join(__dirname, "../../logs/got.json");

    try {
      if (!fs.existsSync(gotLogPath)) {
        return await interaction.reply({
          content: "No recruitment data found!",
          ephemeral: true,
        });
      }

      const gotLog = JSON.parse(fs.readFileSync(gotLogPath, "utf8"));

      if (gotLog.length === 0) {
        return await interaction.reply({
          content: "There are no recorded recruitments yet.",
          ephemeral: true,
        });
      }

      // Function to get top recruiters for the past month
      function getTopRecruitersPastMonth(log, topN = 5) {
        const recruitmentsByRecruiter = {};
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthYear = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

        log.forEach(({ recruiter, unixTime }) => {
          const date = new Date(unixTime * 1000);
          const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

          if (monthYear !== lastMonthYear) return; // Only count the past month

          const recruiterName = recruiter.toLowerCase();

          recruitmentsByRecruiter[recruiterName] =
            (recruitmentsByRecruiter[recruiterName] || 0) + 1;
        });

        const sortedRecruiters = Object.entries(recruitmentsByRecruiter)
          .sort((a, b) => b[1] - a[1])
          .slice(0, topN);

        if (sortedRecruiters.length === 0) return `No recruitment data available for **${lastMonthYear}**.`;

        return `📅 **${lastMonthYear}** - **Top ${sortedRecruiters.length} Recruiters**:\n\n` +
          sortedRecruiters
            .map(([recruiter, count], index) => `🏆 **#${index + 1}** - **${recruiter.charAt(0).toUpperCase() + recruiter.slice(1)}** → **${count} recruits**`)
            .join("\n");
      }

      const results = getTopRecruitersPastMonth(gotLog);

      const embed = new EmbedBuilder()
        .setColor("#31b0ac")
        .setTitle("📊 Monthly Recruitment Leaderboard")
        .setDescription(results)
        .setFooter({ text: "Top recruiters for the past month" });

      await interaction.reply({ embeds: [embed], ephemeral: false });
    } catch (err) {
      console.error("Error in '/review' command:", err);
      await interaction.reply({
        content: "An error occurred while processing the recruitment review.",
        ephemeral: true,
      });
    }
  },
};