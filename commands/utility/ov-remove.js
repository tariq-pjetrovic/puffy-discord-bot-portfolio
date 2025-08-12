const fetch = require('node-fetch');
const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const SAFE_LIST_FILE = './safeList.json';

module.exports = {
  data: new SlashCommandBuilder()
  .setName('ov-remove-safe')
  .setDescription('Remove a guild member from the safe list.')
  .addStringOption((option) =>
    option
      .setName('username')
      .setDescription('The username of the guild member to remove from the safe list.')
      .setRequired(true)
    ),
  async execute(interaction) {
    const username = interaction.options.getString('username');
    let safeList = JSON.parse(fs.readFileSync(SAFE_LIST_FILE, 'utf8'));

    try {
      const response = await fetch(`https://api.mojang.com/users/profiles/minecraft/${username}`);
      const data = await response.json();

      if (!data || !data.id) {
        return interaction.reply({ content: `Player ${username} not found.`, ephemeral: true });
      }

      const uuid = data.id;

      if (!safeList.includes(uuid)) {
        return interaction.reply({ content: `${username} is not on the safe list.`, ephemeral: true });
      }

      safeList = safeList.filter((id) => id !== uuid);
      fs.writeFileSync(SAFE_LIST_FILE, JSON.stringify(safeList, null, 2));
      interaction.reply({ content: `${username} has been removed from the safe list.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      interaction.reply({ content: 'An error occurred while removing the player from the safe list.', ephemeral: true });
    }
  },
};