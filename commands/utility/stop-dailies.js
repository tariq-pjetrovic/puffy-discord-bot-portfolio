const { SlashCommandBuilder } = require('@discordjs/builders');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stopdailies')
    .setDescription('Stops the daily dailies reminder'),
  async execute(interaction) {
    const userId = interaction.user.id;

    // retrieves job
    const job = interaction.client.reminderJobs.get(userId);
    if (job) {
      job.cancel();
      interaction.client.reminderJobs.delete(userId);
      await interaction.reply('Your daily reminder has been canceled.');
    } else {
      await interaction.reply('No active reminder found.');
    }
  },
};