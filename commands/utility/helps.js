// commands/general/helps.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('helps')
    .setDescription('All the important Puffy Guild info and support options'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('📘 Puffy Guild Help Menu')
      .setColor('#800080')
      .addFields(
        {
          name: '📜 Guild Info',
          value: 'Read <#818265470780047400> for rules, ranks, and general guild info.',
        },
        {
          name: '🛌 Going on a Break?',
          value: 'Use `/break` to let staff know you’re away.',
        },
        {
          name: '💡 Suggestions',
          value: 'Post your ideas in <#1075562690283581491>.',
        }
      )
      .setFooter({ text: 'Puffy Guild Network', iconURL: interaction.client.user.displayAvatarURL() });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
