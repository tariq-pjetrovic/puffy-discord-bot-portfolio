const { SlashCommandBuilder, EmbedBuilder, italic } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { channel } = require("diagnostics_channel");
const { text } = require("express");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("zadie")
    .setDescription("What does this command do? Ig try it and see."),

  async execute(interaction) {
    try {
        // Read the file .logs/zadiequotes.txt split by new line, and randomly return a quote
        const logFilePath = path.join(__dirname, "../../logs/zadiequotes.txt");
        const quotes = fs.readFileSync(logFilePath, "utf8").split("\n");
        const quote = quotes[Math.floor(Math.random() * quotes.length)];

        // Reply in an embed with the quote
        const formattedQuote = `"`+italic(quote)+ `"`;
        //remove newlines
        formattedQuote.replace(/(\r\n|\n|\r)/gm, "");

        const embed = new EmbedBuilder()
            .setTitle(formattedQuote) // Updated line
            .setFooter({ text: `Zadie` })
            .setColor("#ff0000");

        await interaction.reply({ embeds: [embed] });
    } catch (error) {
        console.error("Error:", error);
    }
  },
};
