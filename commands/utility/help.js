const {
    StringSelectMenuBuilder, 
    StringSelectMenuOptionBuilder,
    SlashCommandBuilder,
    EmbedBuilder
  } = require("discord.js");
  const Discord = require("discord.js");
  const axios = require("axios");
const { channel } = require("diagnostics_channel");

  module.exports = {
    data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Credit someone that has helped you!")
    //string option for ign
    .addStringOption((option) => option.setName("ign").setDescription("The IGN of the person you want to credit").setRequired(true)),

    async execute(interaction) {
        try {
            //get the ign from the options
            const ign = interaction.options.getString('ign')
            //send an embed saying they were denied and also log their name in /logs/denied.log in format  [IGN] was denied by [MODERATOR] at [TIME]
            const deniedEmbed = new Discord.EmbedBuilder()
            .setTitle("Helped!")
            //desc says who was denied by who
            .setDescription(`${ign} was helped by ${interaction.user.username},\n thanks for your help!`)
            .setColor("green")
            channelID = require("../../config.json").denied_channel
            const channel = interaction.guild.channels.cache.get(channelID)
            channel.send({embeds: [deniedEmbed]})
            const fs = require('fs')
            const log = `[${ign}] was helped by [${interaction.user.username}] at [${new Date().toLocaleString()}]\n`
            fs.appendFile('./logs/help.log', log, (err) => {
                if (err) throw err;
                console.log('You have credited someone! Thanks for your help in finding the best staff members!');
              }
            );

        } catch (error) {
            //there was an error running your command
            console.error("Error:", error);
            await interaction.reply({content: "There was an error running your command", ephemeral: true})
        }
    }};