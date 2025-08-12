const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events,
    ComponentType,
} = require("discord.js");
const { denied_channel } = require("../../config.json");
const fs = require("fs");
const path = require("path");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("accept")
        .setDescription("Log a new member joining the guild!")
        .addStringOption(option =>
            option
                .setName("player")
                .setDescription("The player that has been accepted")
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName("staff")
                .setDescription("The person that accepted the player")
                .setRequired(true)
        ),
    async execute(interaction) {
        const player = interaction.options.getString("player").toLowerCase();
        const staff = interaction.options.getString("staff").toLowerCase();

        try {
            // Log acceptance
            fs.appendFile(path.join(__dirname, "../../logs/accept.log"), `${staff}\n`, err => {
                if (err) console.error("Error writing to accept.log:", err);
            });
            fs.appendFile(path.join(__dirname, "../../logs/acceptedPlayers.log"), `${player} recruited by ${staff}\n`, err => {
                if (err) console.error("Error writing to acceptedPlayers.log:", err);
            });

            // Read and process accept.log
            const acceptLog = fs.readFileSync(path.join(__dirname, "../../logs/accept.log"), "utf8").toLowerCase();
            const recruiterCount = acceptLog.split(staff).length - 1;

            const recruiterCounts = acceptLog.split("\n").reduce((counts, line) => {
                const recruiterName = line.trim();
                if (recruiterName) {
                    counts[recruiterName] = (counts[recruiterName] || 0) + 1;
                }
                return counts;
            }, {});

            const sortedRecruiters = Object.entries(recruiterCounts).sort((a, b) => b[1] - a[1]);
            const recruiterIndex = sortedRecruiters.findIndex(([name]) => name === staff) + 1;

            const formattedPlayer = player.charAt(0).toUpperCase() + player.slice(1);
            const formattedStaff = staff.charAt(0).toUpperCase() + staff.slice(1);

            // Create and send the embed
            const embed = new EmbedBuilder()
                .setColor("#31b0ac")
                .setTitle("New Member!")
                .setDescription(`Welcome to the guild ${formattedPlayer}, who was accepted by ${formattedStaff}!`)
                .setFooter({ text: `This recruiter has accepted ${recruiterCount} players in total! They are currently ranked #${recruiterIndex}` });

                await interaction.reply({ embeds: [embed], ephemeral: true });
    
                const logChannel = interaction.guild.channels.cache.get(denied_channel);
                await logChannel.send({ embeds: [embed] });
    
            } catch (error) {
                console.error("Error executing the accept command:", error);
                await interaction.reply({
                    content: "There was an error while processing your request.",
                    ephemeral: true
                });
            }
        },
    };
    