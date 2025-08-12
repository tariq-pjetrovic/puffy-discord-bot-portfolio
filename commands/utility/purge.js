const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Delete a custom amount of messages in a chosen channel.')
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Number of messages to delete (max 100)')
                .setRequired(true))
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Channel to purge')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');
        const channel = interaction.options.getChannel('channel');

        if (amount < 1 || amount > 100) {
            return interaction.reply({ content: 'Please provide a number between 1 and 100.', ephemeral: true });
        }

        if (!channel.isTextBased()) {
            return interaction.reply({ content: 'Please select a text channel.', ephemeral: true });
        }

        try {
            const messages = await channel.bulkDelete(amount, true);
            await interaction.reply({ content: `Deleted ${messages.size} messages in ${channel}.`, ephemeral: true });
        } catch (error) {
            await interaction.reply({ content: `Failed to delete messages: ${error.message}`, ephemeral: true });
        }
    },
};
// /purge amount:custom, channel:#general 