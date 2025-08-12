const {
    StringSelectMenuBuilder, 
    StringSelectMenuOptionBuilder,
    SlashCommandBuilder,
    EmbedBuilder
  } = require("discord.js");
const Discord = require("discord.js");
const axios = require("axios");
const config = require("../../config.json");
const { dev_ids } = require("../../config.json");
const fs = require("fs");
module.exports = {
    data: new SlashCommandBuilder()
    .setName("set-key")
    .setDescription("Set the API key for the bot to use, auth only.")
    //string option for ign
    .addStringOption((option) => option.setName("key").setDescription("the key to set to").setRequired(true)),

    async execute(interaction) {
            try {
                    // Check if the user's id is in the dev_ids array
                    const userId = interaction.user.id;
                    if (!dev_ids.includes(userId)) {
                            await interaction.reply({content: "You are not authorized to run this command", ephemeral: true});
                            return;
                    }

                    // Set the api_key in ../../config.json to the inputted key
                    const key = interaction.options.getString("key");
                    config.api_key = key;
                    fs.writeFileSync("./config.json", JSON.stringify(config, null, 4));
                    await interaction.reply({content: `Key set to ${key}`, ephemeral: true});
            } catch (error) {
                    console.error("Error:", error);
                    await interaction.reply({content: "There was an error running your command", ephemeral: true});
            }
    }
}
