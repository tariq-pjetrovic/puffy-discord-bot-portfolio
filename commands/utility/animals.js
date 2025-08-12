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
  const fs = require("fs");
  const path = require("path");
  module.exports = {
    data: new SlashCommandBuilder()
    .setName("animals")
    .setDescription("Get a random image of an animal")
    .addStringOption((option) => option.setName("animal").setDescription("the animal chosen").setRequired(true).addChoices
    (
      {
        "name": "Cat",
        "value": "cat"
      },
      {
        "name": "Dog",
        "value": "dog"
      },
      {
        "name": "Snail",
        "value": "snail"
      },
      {
        "name": "Panda",
        "value": "panda"
      },
      {
        "name": "Bird",
        "value": "bird"
      },
      {
        "name": "Raccoon",
        "value": "raccoon"
      },
      {
        "name": "Llama",
        "value": "llama"
      }
    )),
    async execute(interaction) {
        try {if(interaction.options.getString('animal') === "cat"){
            const initMessage = await interaction.reply({content:"Here's a cat!", ephemeral: false})
            //the url for the image is in the data[0].url
            const animal = interaction.options.getString('animal')
            const animalImage = await axios.get(`https://api.thecatapi.com/v1/images/search`)
            const animalImageUrl = animalImage.data[0].url
            const animalEmbed = new Discord.EmbedBuilder()
            //title should randomly select from "Here's a cat!", "Meow!", "Cat time!", "Cat incoming!", and more!
            .setTitle(["Here's a cat!", "Meow!", "Cat time!", "Cat incoming!", "Someone called me?", "Bryce :arrow_down:"][Math.floor(Math.random()*6)])
            .setImage(animalImageUrl)
            //the color should be a random HEX color from 10 presets
            .setColor(["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#00FFFF", "#FF00FF", "#FFA500", "#FFC0CB", "#800080", "#008000"][Math.floor(Math.random()*10)])
            interaction.editReply({embeds: [animalEmbed]})
            console.log("CODE: 10 - REFFER TO README.md FOR MORE INFO")
        }else if (interaction.options.getString('animal') === "dog"){
            const initMessage = await interaction.reply({content:"Here's a dog!", ephemeral: false})
            //the url for the image is in the data[0].url
            const animal = interaction.options.getString('animal')
            const animalImage = await axios.get(`https://api.thedogapi.com/v1/images/search`)
            const animalImageUrl = animalImage.data[0].url
            const animalEmbed = new Discord.EmbedBuilder()
            //title should randomly select from "Here's a dog!", "Woof!", "Dog time!", "Dog incoming!", and more!
            .setTitle(["Here's a dog!", "Woof!", "Dog time!", "Dog incoming!", "Someone called me?"][Math.floor(Math.random()*5)])
            .setImage(animalImageUrl)
            //the color should be a random HEX color from 10 presets
            .setColor(["#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#00FFFF", "#FF00FF", "#FFA500", "#FFC0CB", "#800080", "#008000"][Math.floor(Math.random()*10)])
            interaction.editReply({embeds: [animalEmbed]})
            console.log("CODE: 10 - REFFER TO README.md FOR MORE INFO")
        }else if (interaction.options.getString('animal') === "snail"){
            //send an embed with a random image from the dirrectory ../assets/snails, there's 14
           
            //get all the files in the directory
            const fs = require('fs');
            const path = require('path');
            const dir = path.join(__dirname, '../../assets/snails');
            const files = fs.readdirSync(dir);
            //get a random file
            const randomFile = files[Math.floor(Math.random() * files.length)];
            //create an embed with the image
            const snailEmbed = new Discord.EmbedBuilder()
            .setTitle("Here's a snail!")
            .setImage(`attachment://${randomFile}`)
            .setColor("#FFA500")
            //send the embed with the image
            interaction.reply({embeds: [snailEmbed], files: [`${dir}/${randomFile}`]})
            console.log("CODE: 10 - REFFER TO README.md FOR MORE INFO")
        }else if (interaction.options.getString('animal') === "panda") {
          // Update the path to pandas directory
          const dir = path.join(__dirname, '../../assets/pandas');
      
          try {
              // Read files asynchronously to avoid blocking the event loop
              const files = await fs.promises.readdir(dir);
              
              // Ensure there are files in the directory
              if (files.length === 0) {
                  return interaction.reply("No pandas found!");
              }
      
              // Select a random file from the list
              const randomFile = files[Math.floor(Math.random() * files.length)];
      
              // Create the panda embed
              const pandaEmbed = new Discord.EmbedBuilder()
                  .setTitle("Here's a panda!")
                  .setImage(`attachment://${randomFile}`)
                  .setColor("#FFC0CB");
      
              // Send the embed with the file attached
              interaction.reply({
                  embeds: [pandaEmbed],
                  files: [`${dir}/${randomFile}`]
              });
          } catch (error) {
              console.error("Error reading panda files:", error);
              interaction.reply("An error occurred while fetching pandas.");
          }
      } else if (interaction.options.getString('animal') === "bird") {
          // Update the path to birds directory
          const dir = path.join(__dirname, '../../assets/birds');
      
          try {
              // Read files asynchronously to avoid blocking the event loop
              const files = await fs.promises.readdir(dir);
              
              // Ensure there are files in the directory
              if (files.length === 0) {
                  return interaction.reply("No birds found!");
              }
      
              // Select a random file from the list
              const randomFile = files[Math.floor(Math.random() * files.length)];
      
              // Create the bird embed
              const birdEmbed = new Discord.EmbedBuilder()
                  .setTitle("Here's a bird!")
                  .setImage(`attachment://${randomFile}`)
                  .setColor("#008000");
      
              // Send the embed with the file attached
              interaction.reply({
                  embeds: [birdEmbed],
                  files: [`${dir}/${randomFile}`]
              });
          } catch (error) {
              console.error("Error reading bird files:", error);
              interaction.reply("An error occurred while fetching birds.");
          }} else if (interaction.options.getString('animal') === "raccoon") {
           // Update the path to birds directory
          const dir = path.join(__dirname, '../../assets/raccoons');
      
          try {
              // Read files asynchronously to avoid blocking the event loop
              const files = await fs.promises.readdir(dir);
              
              // Ensure there are files in the directory
              if (files.length === 0) {
                  return interaction.reply("No raccoons found!");
              }
      
              // Select a random file from the list
              const randomFile = files[Math.floor(Math.random() * files.length)];

              // Create the bird embed
              const raccoonEmbed = new Discord.EmbedBuilder()
                  .setTitle("Here's a raccoon!")
                  .setImage(`attachment://${randomFile}`)
                  .setColor("#808080");
              
              // Send the embed wwith the file in it
              interaction.reply({
                  embeds: [raccoonEmbed],
                  files: [`${dir}/${randomFile}`]
              });
          } catch (error) {
              console.error("Error reading bird files:", error);
              interaction.reply("An error occurred while fetching raccoons.");
          }
        } else if (interaction.options.getString('animal') === "llama") {
          // Update the path to birds directory
          const dir = path.join(__dirname, '../../assets/llamas');
      
          try {
              // Read files asynchronously to avoid blocking the event loop
              const files = await fs.promises.readdir(dir);
              
              // Ensure there are files in the directory
              if (files.length === 0) {
                  return interaction.reply("No llamas found!");
              }
      
              // Select a random file from the list
              const randomFile = files[Math.floor(Math.random() * files.length)];

              // Create the bird embed
              const llamaEmbed = new Discord.EmbedBuilder()
                  .setTitle("Here's a llama!")
                  .setImage(`attachment://${randomFile}`)
                  .setColor("#FF00FF");
              
              // Send the embed wwith the file in it
              interaction.reply({
                  embeds: [llamaEmbed],
                  files: [`${dir}/${randomFile}`]
              });
          } catch (error) {
              console.error("Error reading bird files:", error);
              interaction.reply("An error occurred while fetching llamas.");
          }
        } else {
            interaction.reply("Invalid animal selected");
        }

      }
       catch (error) {
            console.error("Error:", error);
        }
    }};