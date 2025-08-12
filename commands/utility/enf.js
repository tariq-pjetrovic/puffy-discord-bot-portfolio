const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('enf')
    .setDescription('Display staff resource links for the Puffy Guild Bot'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#ff00ff')
      .setTitle('📎 Staff Links')
      .addFields(
      { name: 'Servers', value: '[hypixel.net](https://hypixel.net/)', inline: false },
      { name: 'Server Status', value: '[status.hypixel.net](https://status.hypixel.net/)', inline: false },
      { name: 'Stats', value: '[25karma.xyz/frontpage](https://25karma.xyz/frontpage)', inline: false },
      { name: 'Backup Stats', value: '[sk1er.club/stats](https://sk1er.club/stats)', inline: false },
      { name: 'AP', value: '[notify.zone](https://notify.zone/)', inline: false },
      { name: 'Skyblock', value: '[sky.shiiyu.moe](https://sky.shiiyu.moe/)', inline: false },
      { name: 'Pit', value: '[pitpanda.rocks](https://pitpanda.rocks/)', inline: false },
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
