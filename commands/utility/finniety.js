const { SlashCommandBuilder, EmbedBuilder, italic } = require("discord.js");
const path = require("path");
const fs = require("fs");
const { channel } = require("diagnostics_channel");
const { text } = require("express");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("finniety")
    .setDescription("What does this command do? Ig try it and see."),

  async execute(interaction) {
    try {
        // Read the file .logs/lamaquotes.txt split by new line, and randomly return a quote
        const logFilePath = path.join(__dirname, "../../logs/finnietyquotes.txt");
        const quotes = fs.readFileSync(logFilePath, "utf8").split("\n");
        const quote = quotes[Math.floor(Math.random() * quotes.length)];

        //remove newlines
        quote.replace(/(\r\n|\n|\r)/gm, "");
        // Reply in an embed with the quote
        const formattedQuote = `"`+italic(quote)+ `"`;
        //remove newlines
        formattedQuote.replace(/(\r\n|\n|\r)/gm, "");

        const embed = new EmbedBuilder()
            .setTitle(formattedQuote) // Updated line
            .setFooter({ text: `Finniety` })
            .setColor("#ff0000");

        await interaction.reply({ embeds: [embed] });
    } catch (error) {
        console.error("Error:", error);
    }
  },
};
