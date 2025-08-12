//default url https://api.thecatapi.com/v1/images/search
//discord js command

const {
    StringSelectMenuBuilder, 
    StringSelectMenuOptionBuilder,
    SlashCommandBuilder,
    EmbedBuilder
  } = require("discord.js");
  const Discord = require("discord.js");
  const axios = require("axios");

  module.exports = {
    data: new SlashCommandBuilder()
    .setName("check-denied")
    .setDescription("Check if someone was denied")
    //string option for ign
    .addStringOption((option) => option.setName("ign").setDescription("The IGN of the person you want to check").setRequired(true)),

    async execute(interaction) {
        try {
            //split file ../logs/denied.log by line and check if there's a line with the ign if there is send that line in an embed, if theres multiple, send the first one
            const fs = require('fs')
            const ign = interaction.options.getString('ign')
            const deniedLog = fs.readFileSync('./logs/denied.log', 'utf8')
            const deniedLogArray = deniedLog.split('\n')
            let deniedLogEmbed = new Discord.EmbedBuilder()
            .setTitle("Denied")
            .setColor("#FF0000")
            let denied = false

            for (let i = 0; i < deniedLogArray.length; i++) {
                if (deniedLogArray[i].includes(ign)) {
                    deniedLogEmbed.setDescription(deniedLogArray[i])
                    denied = true
                    break
                }
            }
            if (denied) {
                interaction.reply({embeds: [deniedLogEmbed]})
            } else {
                interaction.reply({content: "This user has not been denied", ephemeral: true})
            }
            

        } catch (error) {
            //there was an error running your command
            console.error("Error:", error);
            await interaction.reply({content: "There was an error running your command", ephemeral: true})
        }
    }};