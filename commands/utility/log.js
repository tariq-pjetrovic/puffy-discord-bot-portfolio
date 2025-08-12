const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const fs = require("fs");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("log")
    .setDescription("adds a log for a user to the log file")
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Username of the member to make a log for")
        .setRequired(true)
    )
    .addStringOption((option) =>
    option
      .setName("reason")
      .setDescription("Reason for the log")
      .setRequired(true)
  ),

  async execute(interaction) {
    try {
      const username = interaction.options.getString("username");
      const reason = interaction.options.getString("reason");
      console.log("username:", username);
      const initMessage = await interaction.reply({content:"logging..", ephemeral: true})
      // logs the username and the date into ../../logs/username.log
        const logFilePath = path.join(__dirname, "../../logs/username.log");
        const date = new Date();
        const log = `${date.toISOString()} - ${username} - ${reason}`;
        fs.appendFile(logFilePath, log + "\n", function (err) {
          if (err) throw err;
        });
        interaction.channel.send({content:`Logged ${username} at ${date.toISOString()}`, ephemeral: true})

        
    } catch (error) {
      console.error("Error:", error);
    }
  },
};
