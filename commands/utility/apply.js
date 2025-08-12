const {
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");
const axios = require("axios");
const { applicationForum, api_key } = require("../../config.json");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("apply")
        .setDescription("Apply to join the guild")
        .addStringOption(option => option.setName("ign").setDescription("Your Minecraft in-game name").setRequired(true))
        .addStringOption(option => option.setName("info").setDescription("Please provide additional info").setRequired(true)),
    async execute(interaction) {
        try {
            interaction.reply({content: "Applied succesfully!", ephemeral: true})
            const channel = interaction.client.channels.cache.get(applicationForum);
            const thread = await channel.threads.create({
                name: `📝 Application | ${interaction.user.username} 📝`,
                message: {
                    content: `${interaction.user} has applied to join the guild. Please review their application.`
                }
            });

            const applicationEmbed = new EmbedBuilder()
                .setTitle("New Application")
                .setColor("#0099ff")
                .addFields(
                    { name: "IGN", value: interaction.options.getString("ign"), inline: true },
                    { name: "Discord", value: interaction.user.tag, inline: true },
                    { name: "User ID", value: interaction.user.id, inline: true },
                    { name: "Info", value: interaction.options.getString("info") }
                );

            await thread.send({ embeds: [applicationEmbed] });

            const getPlayerOnlineStats = async (name) => {
                try {
                    const uuidResponse = await axios.get(`https://api.mojang.com/users/profiles/minecraft/${name}`);
                    const uuid = uuidResponse.data.id;

                    const statsResponse = await axios.get(`https://api.hypixel.net/player?key=${api_key}&uuid=${uuid}`);
                    const player = statsResponse.data.player;
                    const bedwarsStats = player.stats.Bedwars || {};
                    const fkdr = bedwarsStats.final_kills_bedwars / bedwarsStats.final_deaths_bedwars || 0;
                    const bedwarsLevel = player.achievements.bedwars_level || null;
                    const skyblockLevel = player.achievements.skyblock_sb_levels || null;

                    return {
                        fkdr,
                        bedwarsLevel,
                        skyblockLevel
                    };
                } catch (error) {
                    console.error("Error fetching player stats:", error.message);
                    return {
                        fkdr: null,
                        bedwarsLevel: null,
                        skyblockLevel: null
                    };
                }
            };

            const playerStats = await getPlayerOnlineStats(interaction.options.getString("ign"));

            const statsEmbed = new EmbedBuilder()
                .setTitle("Player Stats")
                .setColor("#0099ff")
                .addFields(
                    { name: "IGN", value: interaction.options.getString("ign"), inline: true },
                    { name: "FKDR", value: playerStats.fkdr ? playerStats.fkdr.toFixed(2) : "N/A", inline: true },
                    { name: "Bedwars Level", value: playerStats.bedwarsLevel !== null ? playerStats.bedwarsLevel.toString() : "N/A", inline: true },
                    { name: "Skyblock Level", value: playerStats.skyblockLevel !== null ? playerStats.skyblockLevel.toString() : "N/A", inline: true }
                );

            await thread.send({ embeds: [statsEmbed] });

        } catch (error) {
            console.error("Error:", error);
        }
    }
};
