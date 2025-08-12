const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { denied_channel } = require("../../config.json")

module.exports = {
  data: new SlashCommandBuilder()
    .setName("left")
    .setDescription("Logs user's username")
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Username of the member that left the guild")
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const username = interaction.options.getString("username");
      const initMessage = interaction.reply({content:"logging..", ephemeral: true})
      let embed = new EmbedBuilder()
          .setColor("#eb5534")
      console.log("embed:", embed);
      const leftText = "has left the guild."
      embed.addFields({ name: String(username), value: String(leftText), inline: true}, {name: "Protocol", value: `Please contact ${username} and ask them why they left.`, inline: false});
      //get from denied_channel
      const channelLogs = await interaction.guild.channels.fetch(denied_channel);
      const message = await channelLogs.send({ embeds: [embed] });
      //react to message with a throw up emoji
      await message.react('🤮');

      
      // Construct the log file path using the relative path
      const logFilePath = path.join(__dirname, "../../logs/username.log");

      // Write the username to the log file
      fs.appendFileSync(logFilePath, `${username}\n`);
    } catch (error) {
      console.error("Error:", error);
    }
  },
};
