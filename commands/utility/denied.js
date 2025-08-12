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
  .setName("deny")
  .setDescription("Mark someone as denied")
  //string option for ign
  .addStringOption((option) => option.setName("ign").setDescription("The IGN of the person you want to mark as denied").setRequired(true)),

  async execute(interaction) {
      try {
          //get the ign from the options
          const ign = interaction.options.getString('ign')
          //send an embed saying they were denied and also log their name in /logs/denied.log in format  [IGN] was denied by [MODERATOR] at [TIME]
          const deniedEmbed = new Discord.EmbedBuilder()
          .setTitle("Denied")
          //desc says who was denied by who
          .setDescription(`${ign} denied recruitment from ${interaction.user.username}`)
          .setColor("#FF0000")
          //get the channel by id 1215309928118493305
          //read channel from config
          channelID = require("../../config.json").denied_channel
          const channel = interaction.guild.channels.cache.get(channelID)
          channel.send({embeds: [deniedEmbed]})
          //log the denied user
          const fs = require('fs')
          const log = `${ign}\n`
          fs.appendFile('./logs/denied.log', log, (err) => {
              if (err) throw err;
              console.log('The denied user has been logged!');
            }
          );
          interaction.reply(`Denied ${ign}!`)
      } catch (error) {
          //there was an error running your command
          console.error("Error:", error);
          await interaction.reply({content: "There was an error running your command", ephemeral: true})
      }
  }};