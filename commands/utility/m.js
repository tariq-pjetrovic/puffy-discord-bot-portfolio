const { SlashCommandBuilder } = require('discord.js');

const command = new SlashCommandBuilder()
    .setName('m')
    .setDescription('Log a mute, warn, or timeout.')
    .addStringOption(option =>
        option.setName('level')
            .setDescription('Action level')
            .setRequired(true)
            .addChoices(
                { name: 'Mute', value: 'Mute' },
                { name: 'Warn', value: 'Warn' },
                { name: 'Timeout', value: 'Timeout' },
            ))
    .addStringOption(option =>
        option.setName('username')
            .setDescription('Username of the person being punished')
            .setRequired(true))
    .addStringOption(option =>
        option.setName('duration')
            .setDescription('Duration of punishment')
            .setRequired(true)
            .addChoices(
                { name: 'Spam/Chat Flood - 5m', value: 'Spam/Chat Flood - 5m' },
                { name: 'Toxicity - 10m', value: 'Toxicity - 10m' },
                { name: 'Asking for Promotion - 5m to 10m', value: 'Asking for Promotion - 5m to 10m' },
                { name: 'Inappropriate Comments - 10m to 30m', value: 'Inappropriate Comments - 10m to 30m' },
                { name: 'Advertisement - 10m to 60m', value: 'Advertisement - 10m to 60m' },
                { name: 'Admin Discretionary - 5m to 1 day', value: 'Admin Discretionary - 5m to 1 day' },
                { name: 'Discord Timeout - 1m to 1day', value: 'Discord Timeout - 1m to 1day' },
                { name: 'Joke Mute - Unmuted After Logged', value: 'Joke Mute - Unmuted After Logged' },
                { name: 'Other if not seen', value: 'Other if not seen' }
            ))
    .addAttachmentOption(option =>
        option.setName('evidence')
            .setDescription('Attach any supporting evidence (image, file)')
            .setRequired(true))
    .addStringOption(option =>
        option.setName('issued-by')
            .setDescription('Who issued the punishment')
            .setRequired(true))
    .addStringOption(option =>
        option.setName('extra-comments')
            .setDescription('Any extra comments or notes about the punishment')
            .setRequired(false));

module.exports = {
    data: command,
    async execute(interaction) {
        try {
            const level = interaction.options.getString('level');
            const username = interaction.options.getString('username');
            const duration = interaction.options.getString('duration');
            const evidence = interaction.options.getAttachment('evidence');
            const issuedBy = interaction.options.getString('issued-by');
            const extraComments = interaction.options.getString('extra-comments') || '*None provided.*';

            const embed = {
                color: 0xFF0000, // red
                title: `**${level}**`,
                fields: [
                    { name: 'Username', value: username, inline: false },
                    { name: 'Reason and Time Duration', value: duration, inline: false },
                ],
            };

            if (evidence) {
                embed.image = { url: `attachment://${evidence.name}` };
            }

            embed.fields.push({ name: 'Issued by', value: issuedBy, inline: false });
            embed.fields.push({ name: 'Comments', value: extraComments, inline: false });

            const logChannel = interaction.client.channels.cache.get('988338267730612265');
            if (!logChannel) {
                return interaction.reply({ content: 'Log channel not found.', ephemeral: true });
            }

            const payload = {
                embeds: [embed],
            };

            if (evidence) {
                payload.files = [evidence];
            }

            await logChannel.send(payload);
            await interaction.reply({ content: 'Punishment logged successfully!', ephemeral: true });

        } catch (error) {
            console.error("Error:", error);
            await interaction.reply({ content: 'There was an error logging the punishment.', ephemeral: true });
        }
    }

};