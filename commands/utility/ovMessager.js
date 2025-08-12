const { SlashCommandBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

const overseersPath = path.join(__dirname, "../../logs/overseerMessagers.json");

// Function to read overseers JSON file
function getOverseers() {
  try {
    if (!fs.existsSync(overseersPath)) {
      fs.writeFileSync(overseersPath, JSON.stringify([])); // Create file if missing
    }
    const data = fs.readFileSync(overseersPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read overseers.json:", error);
    return [];
  }
}

// Function to write overseers JSON file
function saveOverseers(overseers) {
  try {
    fs.writeFileSync(overseersPath, JSON.stringify(overseers, null, 2));
  } catch (error) {
    console.error("Failed to write to overseers.json:", error);
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ov-manage-messagers")
    .setDescription("Manage overseer messagers (add/remove).")
    .addStringOption(option =>
      option
        .setName("action")
        .setDescription("Choose whether to add or remove a user")
        .setRequired(true)
        .addChoices(
          { name: "add", value: "add" },
          { name: "remove", value: "remove" }
        )
    )
    .addStringOption(option =>
      option.setName("username")
        .setDescription("The Minecraft username to add or remove")
        .setRequired(true)
    ),
  
  async execute(interaction) {
    await interaction.deferReply();

    const action = interaction.options.getString("action");
    const username = interaction.options.getString("username");

    let overseers = getOverseers();

    if (action === "add") {
      if (overseers.some(user => user.name === username)) {
        return interaction.editReply(`❌ ${username} is already an overseer.`);
      }
      overseers.push({ name: username });
      saveOverseers(overseers);
      return interaction.editReply(`✅ Added **${username}** as an overseer.`);
    } 
    
    if (action === "remove") {
      const newOverseers = overseers.filter(user => user.name !== username);
      if (newOverseers.length === overseers.length) {
        return interaction.editReply(`❌ ${username} is not an overseer.`);
      }
      saveOverseers(newOverseers);
      return interaction.editReply(`✅ Removed **${username}** from overseers.`);
    }
  },
};
