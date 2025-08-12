const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const axios = require("axios");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("chat")
    .setDescription("Sends a message")
    .addStringOption(option => 
      option.setName("message")
        .setDescription("The message to send")
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      // Define the role ID that is allowed to use this command
      const allowedRoleId = "813898112929103942"; // Replace with the actual role ID

      // Check if the user has the required role
      if (!interaction.member.roles.cache.has(allowedRoleId) &&  interaction.user.id !== "1235910094961639447" && interaction.user.id !== "434499473310351370") {
        return interaction.reply("You do not have the required role or permission to use this command.");
      }

      // Get the input message from the user
      const userMessage = interaction.options.getString("message");

      // Make a request to the specified IP address with the message
      await axios.get(``, {// url hidden for security purposes
        params: { message: `/gc [Staff]: ${userMessage}` }
      });

      // Send confirmation reply
      await interaction.reply("Sent!");

    } catch (error) {
      console.error("Error:", error);
      await interaction.reply("There was an error processing your request.");
    }
  },
};
