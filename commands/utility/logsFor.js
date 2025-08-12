const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { channel } = require("diagnostics_channel");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("logsfor")
    .setDescription("Returns all the users logs")
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Username of the member to look up logs for")
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const username = interaction.options.getString("username");
      console.log("username:", username);
      const initMessage = await interaction.reply({content:"logging..", ephemeral: true})
      // checks the relative path ../../logs/username.log for the username and returns all lines with the userrname in it with emphemeral
      
                              
        const logFilePath = path.join(__dirname, "../../logs/username.log");
        const data = fs.readFileSync(logFilePath, "utf8");
        


        const lines = data.split("\n");
        let userLogs = [];
        try{for (const line of lines) {
          if (line.includes(username)) {
            userLogs.push(line);
          }
        }
        let embed = new EmbedBuilder()
          .setColor("#ff0000")
          .setTitle(`Logs for ${username}`)
          .setDescription(userLogs.join("\n"));
        const channel = interaction.channel;
        const message = await channel.send({ embeds: [embed] });
    }catch (error) {
          console.error("Error:", error);
        interaction.channel.send({content:"No logs found for this user", ephemeral: true})
        }
        
    } catch (error) {
      console.error("Error:", error);
    }
  },
};
