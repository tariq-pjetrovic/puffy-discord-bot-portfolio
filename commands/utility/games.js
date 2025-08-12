// commands/staff/games.js
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('games')
    .setDescription('Links to online party games for staff')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild), // only staff/admins

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🎮 Staff Game Night Links')
      .setColor('#800080')
      .setDescription('Here are some fun online games for staff use only:')
      .addFields(
        {
          name: '🍕 Website Uno-ish',
          value: '[Play Uno](https://pizz.uno/)',
        },
        {
          name: '🃏 Cards Against Humanity',
          value: '[Play CAH](https://md.rereadgames.com/#new)',
        },
        {
          name: '🎴 Playing Cards',
          value: '[Launch a Room](https://playingcards.io/)',
        },
        {
          name: '🕵️ Code Names',
          value: '[Start a Game](https://codenames.game/)',
        },
        {
          name: '🎨 Skribbl',
          value: '[Draw & Guess](https://skribbl.io/)',
        }
      )
      .setFooter({ text: 'For Staff Use Only', iconURL: interaction.client.user.displayAvatarURL() });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
