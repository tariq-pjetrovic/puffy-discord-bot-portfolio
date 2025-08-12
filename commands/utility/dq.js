// commands/general/dq.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dq')
    .setDescription('Learn how daily challenges work and see some easy ones!'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🧩 Daily Challenges Guide')
      .setColor('#800080')
      .addFields(
        {
          name: '📍 Where to Find Them',
          value: 'Open the **Quest Master** and go to the **Daily Quests** tab.',
        },
        {
          name: '🕒 How It Works',
          value: 'You get **10 daily quests** every day. Completing them earns XP and contributes to `/g quest`.',
        },
        {
          name: '✅ Easy Challenge Examples',
          value: [
            '• **TNT Tag** – Tag 5 players',
            '• **TNT Run** – Survive 3 minutes',
            '• **Bedwars** – Collect 10 diamonds',
            '• **Duels (Teams)** – Kill 2 players',
            '• **Duels** – Void kill a player',
            '• **TKR** – Pick up 30 coins or hit with banana',
            '• **Paintball** – Use 5 killstreaks',
          ].join('\n'),
        }
      )
      .setFooter({ text: 'Tip: Completing dailies is the fastest way to rank up!' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
