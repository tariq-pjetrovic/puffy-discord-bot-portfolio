const { SlashCommandBuilder, EmbedBuilder, italic } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { channel } = require("diagnostics_channel");
const { text } = require("express");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("h2gg")
    .setDescription("hmm!"),

  async execute(interaction) {
    try {
        const embed = new EmbedBuilder()
            .setTitle("Reasons why H2GG is the best") // Updated line
            .addFields(
                {
                    name: "- ",
                    value: "no reasons found."
                }
            )
            .setFooter({ text: `The end` })
            .setColor("#ff0000");

        await interaction.reply({ embeds: [embed] });
    } catch (error) {
        console.error("Error:", error);
    }
  },
};
