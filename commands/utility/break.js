const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");
const schedule = require("node-schedule");
const config = require("../../config.json");

module.exports = {
    data: new SlashCommandBuilder()
    .setName("break")
    .setDescription("Issues a Break and notifies senior staff of your absence")
    .addStringOption((option) =>
        option
        .setName("ign")
        .setDescription("Your in-game name")
        .setRequired(true)
    )
    .addStringOption((option) =>
        option
        .setName("reason")
        .setDescription("reason for break.")
        .setRequired(true)
        .addChoices(
            { name: 'Vacation', value: 'Vacation' },
            { name: 'Health',  value: 'Health'  },
            { name: 'School', value: 'School' },
            { name: 'Grounded', value: 'Grounded' },
            { name: 'Bored of MC', value: 'Bored of MC' },
            { name: 'Other', value: 'Other' }
        )
    )
    .addStringOption((option) =>
        option
        .setName("time")
        .setDescription("Duration in days (ex: 5d)")
        .setRequired(true)
        .setAutocomplete(true)
    )
    .addStringOption((option) =>
        option
        .setName("anything_else")
        .setDescription("Anything Else?")
        .setRequired(false)
    ),

    autocomplete: async (interaction) => {
        const focused = interaction.options.getFocused();
        const choices = Array.from({ length: 90 }, (_, i) => `${i + 1}d`);
        const filtered = choices.filter(c => c.startsWith(focused));
        await interaction.respond(
            filtered.slice(0, 25).map(c => ({ name: c, value: c }))
        );
    },

    async execute(interaction) {
    try {
        const ign = interaction.options.getString("ign");
        const reason = interaction.options.getString("reason");
        const time = interaction.options.getString("time").toLowerCase();

        const m = time.match(/^(\d+)d$/);
        if (!m) {
            return interaction.reply({
                content: "Invalid duration!  Use `Nd` for days where `N` is number in days, e.g. `5d`.",
                ephemeral: true
            });
        }
        const days = parseInt(m[1], 10);
        if (days < 0 || days > 90) {
            return interaction.reply({
                content: "Please choose a duration between **1d** and **90d**.",
                ephemeral: true
            });
        }
        let anythingElse = interaction.options.getString("anything_else") || "N/A";

        const responseEmbed = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle("BREAK - " + interaction.user.username)
            .addFields(
                { name: "IGN", value: ign },
                { name: "Reason", value: reason },
                { name: "Discord", value: interaction.user.username },
                { name: "Duration", value: time, inline: true },
                { name: "Anything Else", value: anythingElse, inline: true }
            )
            .setTimestamp();

        // Get break channel
        const configPath = path.join(__dirname, "../../config.json");
        const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
        const breakChannel = interaction.guild.channels.cache.get(config.breakChannel);
        if (!breakChannel) {
            return interaction.reply({
                content: "Break channel not found in the configuration.",
                ephemeral: true,
            });
        }

        // DM the user
        const dmEmbed = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle("Break Issued")
            .setDescription("Your Break has been issued. Enjoy your break and come back refreshed!")
            .setTimestamp();
        await interaction.user.send({ embeds: [dmEmbed] }).catch(console.error);

        // Schedule break end notification
        const durationInMs = days * 24 * 60 * 60 * 1000;
        const expiresAt = Date.now() + durationInMs;
        const expirationDate = new Date(expiresAt);
        schedule.scheduleJob(expirationDate, async () => {
            try {
                const response = new EmbedBuilder()
                    .setColor("#A020F0")
                    .setTitle("Break Ended - " + interaction.user.username)
                    .setTimestamp();

                const endEmbed = new EmbedBuilder()
                    .setColor("#A020F0")
                    .setTitle("Welcome back!")
                    .setDescription("Your Break has ended. We hope you had a refreshing break!")
                    .setTimestamp();

                await interaction.user.send({ embeds: [endEmbed] });
                await breakChannel.send({ embeds: [response] });
            } catch (err) {
                console.error("Error in break-end job:", err);
            }
        });

        // Log break (optional, can be removed if not needed)
        const logPath = path.join(__dirname, "../logs/breaks.json");
        let breaks = [];
        if (fs.existsSync(logPath)) {
            breaks = JSON.parse(fs.readFileSync(logPath, "utf8"));
        }
        breaks = breaks.filter(entry => entry.expiresAt > Date.now());
        breaks.push({
            userId: interaction.user.id,
            guildId: interaction.guild.id,
            expiresAt
        });
        fs.writeFileSync(logPath, JSON.stringify(breaks, null, 2));

        // Always send the embed to the break channel
        await breakChannel.send({ embeds: [responseEmbed] });

        await interaction.reply({ content: "Break issued!", ephemeral: true });
    } catch (error) {
        console.error("Error in /break command:", error);
        if (!interaction.replied) {
            await interaction.reply({
                content: "There was an error issuing your Break.",
                ephemeral: true,
            });
        }
    }
},
};