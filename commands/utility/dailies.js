const schedule = require('node-schedule');
const { SlashCommandBuilder } = require('@discordjs/builders');
const { logChannel } = require("../../config.json")

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dailies')
    .setDescription('Sets a daily reminder to do your dailies at 9:30 PM GMT+1'),
  async execute(interaction) {
    try {
      await interaction.deferReply({ ephemeral: true });

      const userId = interaction.user.id;
      const targetChannelId = '1147299496951304232';
      const targetChannel = interaction.client.channels.cache.get(targetChannelId);

      if (!targetChannel) {
        return await interaction.editReply('Target channel not found.');
      }

      const rule = new schedule.RecurrenceRule();
      rule.tz = 'Europe/Paris';
      rule.hour = 21;
      rule.minute = 30;

      const job = schedule.scheduleJob(rule, () => {
        targetChannel.send(`<@${userId}> It's time to do your dailies!`);
      });

      interaction.client.reminderJobs.set(userId, job);

      await interaction.editReply(`Daily reminder set in <#${targetChannelId}> for 9:30 PM GMT+1!`);
    } catch (error) {
      console.error('Error in /dailies command:', error);
      if (!interaction.replied) {
        await interaction.reply('There was an error setting your daily reminder.');
      }
    }
  },
};