const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("end-loa")
        .setDescription("Ends your LOA"),
    async execute(interaction) {
        try {
            const response = new EmbedBuilder()
                .setColor("#A020F0")
                .setTitle("LOA Ended - " + interaction.user.globalName)
                .setTimestamp();
            
            const member = interaction.member;
            const channelFilePath = path.join(__dirname, "../../config.json");
            const channelFile = fs.readFileSync(channelFilePath, "utf8");
            const channelData = JSON.parse(channelFile);
            const channelId = channelData.loaChannel;
            const logChannel = interaction.guild.channels.cache.get(channelId);

            const message = await interaction.reply({ content: "Ending LOA", fetchReply: true });
            await message.edit({ content: "Sending LOA end notification to staff" });
            message.react("✅");

            //message the user that the LOA has ended
            const endEmbed = new EmbedBuilder()
                .setColor("#FFA500")
                .setTitle("Welcome back!")
                .setDescription("Your LOA has ended. We hope you had a refreshing break!")
                .setTimestamp();

            await interaction.user.send({ embeds: [endEmbed] });

            try {
                await interaction.member.setNickname(member.displayName.replace("[LOA] ", ""));
            } catch (e) {
                console.log(e);
            }

           
            const loaLogPath = path.join(__dirname, "../../logs/loa.json");
            const loaLog = fs.readFileSync(loaLogPath, "utf8");
            let loaData = JSON.parse(loaLog);
            loaData = loaData || [];
            const currentDate = new Date().toLocaleDateString();
            //log the loa end with type:end and the discord username
            loaData.push({ type: "end", currentDate: currentDate, name: interaction.user.globalName});

            fs.writeFileSync(loaLogPath, JSON.stringify(loaData, null, 2));
            return logChannel.send({ embeds: [response] });
        } catch (error) {
            console.log(error);
        }
    },
};

