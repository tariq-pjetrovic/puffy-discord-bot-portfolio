const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const puppeteer = require('puppeteer');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('daily-reward')
    .setDescription("Checks Qsab's and Puffy's daily reward"),

  async execute(interaction) {
    try {
        async function checkRewards() {
            const apiKey = "92a4b06e-9b54-4e6e-9fa7-fcc0b64af068";
            const puffyResponse = await fetch(`https://api.hypixel.net/player?uuid=35e4229d09cf4a9c8e7ed6dc415ee410&key=${apiKey}`);
            const puffyData = await puffyResponse.json();
            const puffyRewardTimestamp = puffyData.player.lastClaimedReward;
            
            const puffyRewardStatus = isIn6AMTo6AMPeriod(puffyRewardTimestamp);
        
            const adamResponse = await fetch(`https://api.hypixel.net/player?uuid=12b04976ac694d9e9840fcb17c3ae368&key=${apiKey}`);
            const adamData = await adamResponse.json();
            const adamRewardTimestamp = adamData.player.lastClaimedReward;
            const adamRewardStatus = isIn6AMTo6AMPeriod(adamRewardTimestamp);
        

            let tfAdam
            let tfPuffy
            if (puffyRewardStatus === true) {
                console.log("Puffy has claimed his daily reward");
                interaction.channel.send("Puffy has claimed his daily reward")
            } else {
                console.log("Puffy has not claimed his daily reward")
                interaction.channel.send("Puffy has not claimed his daily reward")
            }
        
            if (adamRewardStatus === true) {
                console.log("Adam has claimed his daily reward");
                interaction.channel.send("Adam has claimed his daily reward")
            } else {
                console.log("Adam has not claimed his daily reward")
                interaction.channel.send("Adam has not claimed his daily reward")
            }
        }
    } catch (error) {
      console.error('Error:', error);
    }
  },
};
