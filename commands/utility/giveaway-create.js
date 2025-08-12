const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    MessageButton,
} = require("discord.js");
const ms = require('ms');
const { testInfoChannel } = require("../../config.json");
const fs = require("fs");
const path = require("path");
const moment = require("moment");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("giveaway-create")
        .setDescription("Create a giveaway")
        .addStringOption((option) =>
            option
                .setName("title")
                .setDescription("Giveaway title")
                .setRequired(true)
        )
        .addStringOption((option) =>
            option
                .setName("award")
                .setDescription("The award(s) to the winner(s)")
                .setRequired(true)
        )
        .addStringOption((option) =>
            option
                .setName("duration")
                .setDescription("Duration of the giveaway (e.g., 1h, 30m, 1d)")
                .setRequired(true)
        )
        .addIntegerOption((option) =>
            option
                .setName("winners")
                .setDescription("The number of giveaway winners")
                .setRequired(false)
        ),
    async execute(interaction) {
        // Constants
        const title = interaction.options.getString("title");
        const reward = interaction.options.getString("award");
        const winnerCount = interaction.options.getInteger("winners") || 1;
        const duration = interaction.options.getString("duration");
        const giveawayForumsChannel = interaction.guild.channels.cache.get(testInfoChannel);
        const interactee = interaction.user;
        const participants = new Map();

        try {
            // Create giveaway embed
            const giveawayEmbed = new EmbedBuilder()
                .setTitle(title)
                .setDescription(`Award: ${reward}\nWinners: ${winnerCount}\nDuration: ${duration}`)
                .setColor("#FF0000")
                .setTimestamp();

            // Create action row with a button to enter the giveaway
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('enter-giveaway')
                    .setLabel('Enter Giveaway')
                    .setStyle(ButtonStyle.Primary)
            );

            // Send the giveaway message
            const giveawayMessage = await giveawayForumsChannel.send({
                embeds: [giveawayEmbed],
                components: [row],
            });

            // Handle button interactions to track participants
            const filter = (i) => i.customId === 'enter-giveaway';
            console.log(ms(duration))
            const collector = giveawayMessage.createMessageComponentCollector({ filter, time: ms(duration) });

            collector.on('collect', async (i) => {
                if (!participants.has(i.user.id)) {
                    participants.set(i.user.id, i.user);
                    try {
                        //await i.reply({ content: 'You have entered the giveaway!', ephemeral: true });
                    } catch (error) {
                        console.error('Error replying to interaction:', error);
                    }
                } else {
                    try {
                        //await i.reply({ content: 'You have already entered the giveaway!', ephemeral: true });
                    } catch (error) {
                        console.error('Error replying to interaction:', error);
                    }
                }
            });

            collector.on('end', async () => {
                console.log("collector ended")
                try {
                    if (participants.size === 0) {
                        await giveawayForumsChannel.send("No participants for the giveaway.");
                        return;
                    }

                    // Randomly select winners
                    const winners = Array.from(participants.values()).sort(() => Math.random() - 0.5).slice(0, winnerCount);

                    // Announce winners
                    await giveawayForumsChannel.send(`Giveaway ended! Winners: ${winners.map(user => `<@${user.id}>`).join(", ")}`);

                    // Log the giveaway end to a file
                    const logFilePath = path.join(__dirname, "../../msglog.log");
                    const logMessage = `--GIVEAWAYEND--Title: ${title} - Winners: ${winners.map(user => user.tag).join(", ")} - By: ${interactee.tag}\n`;
                    fs.appendFileSync(logFilePath, logMessage);
                } catch (error) {
                    console.error('Error ending the giveaway:', error);
                }
            });

            // Log the giveaway start to a file
            const logFilePath = path.join(__dirname, "../../msglog.log");
            const logMessage = `--GIVEAWAYSTART--Title: ${title} - Award: ${reward} - Winners: ${winnerCount} - By: ${interactee.tag}\n`;
            fs.appendFileSync(logFilePath, logMessage);

            // Respond to the interaction
            await interaction.reply({
                content: 'Giveaway created successfully!',
                ephemeral: true,
            });
        } catch (error) {
            await interaction.channel.send("There was an error while processing your request.");
            console.error("Error executing the giveaway-create command:", error);
        }
    },
};