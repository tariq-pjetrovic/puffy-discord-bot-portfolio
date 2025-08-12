const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    MessageCollector,
    MessageComponentInteraction,
    Events,
    ComponentType,
} = require("discord.js");
const { denied_channel, giveawayForum } = require("../../config.json")
const fs = require("fs");
const path = require("path");
const { channel } = require("diagnostics_channel");
const { log } = require("console");
module.exports = {
    data: new SlashCommandBuilder()
        .setName("giveaway-submit")
        .setDescription("Submit a giveaway")
        .addStringOption((option) =>
            option
                .setName("title")
                .setDescription("giveaway title")
                .setRequired(true)
        )
        .addStringOption((option) =>
            option
                .setName("award")
                .setDescription("the award(s) to the winner(s)")
                .setRequired(true)
        )
        .addIntegerOption((option) =>
            option
                .setName("winners")
                .setDescription("the amount of giveaway winners")
                .setRequired(false)
        ),
    async execute(interaction) {
        //constants 
        const title = interaction.options.getString("title");
        const reward = interaction.options.getString("award");
        const winnerCount = interaction.options.getInteger("winners") || 1;
        const giveawayForumsChannel = giveawayForum;
        const interactee = interaction.user

        try {
            // Post Creation - Creates a post in a forum named "🎁 title | username | giveaway 🎁"
            const channel = interaction.client.channels.cache.get(giveawayForumsChannel);
            channel.threads.create({
                name: `🎁 ${title} | Giveaway 🎁`,
                message: {
                    content: `${interactee} has requested a giveaway to be created, due to security they can only be opened by Staff.`
                }
            }).then(thread => {
                thread.send(`A staff member can accept this giveaway by doing /giveaway-create award:${reward} creator:.. winners: ${winnerCount}`);
            }).catch(error => {
                // Handle errors if the thread creation fails
                console.error('Error creating thread:', error);
            });

        } catch (error) {
            const channel = interaction.channel;
            channel.send("There was an error while processing your request.");
            console.error("Error executing the daily-recruit command:", error);
        }
    },
};