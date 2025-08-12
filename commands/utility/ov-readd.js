const fetch = require('node-fetch');
const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const SAFE_LIST_FILE = './safeList.json';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ov-add-safe')
    .setDescription('Add a guild member to the safe list.')
    .addStringOption((option) =>
      option
        .setName('username')
        .setDescription('The username of the guild member to add to the safe list.')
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

      if (safeList.includes(uuid)) {
        return interaction.reply({ content: `${username} is already on the safe list.`, ephemeral: true });
      }

      safeList.push(uuid);
      fs.writeFileSync(SAFE_LIST_FILE, JSON.stringify(safeList, null, 2));
      interaction.reply({ content: `${username} has been added to the safe list.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      interaction.reply({ content: 'An error occurred while adding the player to the safe list.', ephemeral: true });
    }
  },
};