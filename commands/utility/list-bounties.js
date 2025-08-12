const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("list-bounties")
    .setDescription("Lists all bounties and their rewards"),
  
  async execute(interaction) {
    try {
      // Define the file path
      const filePath = path.join(__dirname, '../../logs/bountys.log');
      
      // Read the file asynchronously
      fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
          console.error("Error reading file:", err);
          return interaction.reply({ content: "Failed to read bounties file.", ephemeral: true });
        }

        // Split file content into lines
        const lines = data.trim().split('\n');
        
        // Extract names and rewards from lines
        const bountyDetails = lines.map(line => {
          const parts = line.split('-');
          const name = parts[1] || "Unknown";
          const reward = parts[2] || "No reward";
          return `${name} - Reward: ${reward}`;
        });

        // Create an embed to list the names and rewards
        const embed = new EmbedBuilder()
          .setTitle("Bounties")
          .setDescription(bountyDetails.join('\n') || "No bounties found.")
          .setColor("#00FF00");
        
        // Send the embed in response
        interaction.reply({ embeds: [embed] });
      });
    } catch (error) {
      console.error("Error:", error);
      interaction.reply({ content: "An error occurred while listing bounties.", ephemeral: true });
    }
  },
};
