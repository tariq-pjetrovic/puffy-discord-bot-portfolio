const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { denied_channel } = require("../../config.json");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("bounty")
    .setDescription(`places a "r" bounty on a user`)
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Username of the player")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("award")
        .setDescription("The award for the bounty")
        .setRequired(false)
    ),

  async execute(interaction) {
    try {
      const channel = await interaction.guild.channels.fetch(denied_channel);
      const username = interaction.options.getString("username");
      const award = interaction.options.getString("award") || "No reward";

      let embed = new EmbedBuilder()
        .setColor("#00FFFF")
        .setTitle("Bounty")
        .addFields(
          { name: String(username), value: String(award), inline: true },
          { name: "Claiming:", value: "/claim ign to claim the bounty", inline: false }
        );

      const message = await channel.send({ embeds: [embed] });

      fs.appendFileSync(path.join(__dirname, "../../logs/bountys.log"), `${interaction.user.id}-${username}-${award}\n`);

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      console.log(error);
      await interaction.reply({ content: "An error occurred while processing your request.", ephemeral: true });
    }
  },
};
