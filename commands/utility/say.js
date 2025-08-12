const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require("discord.js");
//import path and fs
const fs = require("fs");
const path = require("path");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("say")
    .setDescription("says something in a channel.")
    .addStringOption(option =>
      option.setName("message")
        .setDescription("The message to say.")
        .setRequired(true))
    //text channel option
    .addChannelOption(option =>
      option.setName("channel")
        .setDescription("The channel to say the message in.")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)),
  async execute(interaction) {
    try {
     //send the message to the channel in the following format: "message {newline}> username"
      await interaction.options.getChannel("channel").send(interaction.options.getString("message"));
      //respond with success
      await interaction.reply({ content: "Message sent!", ephemeral: true });
    }catch{
        //log the errors
        console.log("could not run /say, called by: " + interaction.user.id)
        //respond with failed
        await interaction.reply({ content: "Failed to run /say", ephemeral: true });
    }
    }
};
