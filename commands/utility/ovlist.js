const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
    .setName("ovlist")
    .setDescription("Overseer Info List"),
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('No Kick List')
            .addFields({name: 'Usernames', value: `
                **nix_**
                Friend / TKR Stat holder
                Inactive

                **thecow321**
                Active

                **anatixaa**
                MM Stat Holder - 2-year
                Semi-Active

                **Tetrizz**
                TKR / PB/ TNT Stat Holder
                Semi-Active

                **Rayjer**
                VZ/TKR/PB/MM/Sw Stat Holder
                Active

                **Mrs_Inarious**

                **MakonGR**
                Semi-Active

                **Rewardings**
                Bedwars / Skyward / Duels
                Active

                **Cukrenka**
                BLC Friend / Stat Holder
                Semi-Active

                **MajorHurricane**
                MM
                Active
            `});

        interaction.reply({ embeds: [embed] });
    },
};
