const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, Events } = require("discord.js");
const axios = require("axios");
const fs = require("fs").promises;
const path = require("path");
const { response } = require("express");
const { api_key } = require("../../config.json")
module.exports = {
  data: new SlashCommandBuilder()
    .setName("daily-r")
    .setDescription("daily r, Enforcers only")
    //.addIntegerOption((option) => option.setName("gexp").setDescription("the r limit").setRequired(true)),
  ,async execute(interaction) {
    try {
      const gxpLimitDaily = 150000//interaction.options.getInteger("gexp");
      const numberWithCommas = (number) => number.toLocaleString();
      interaction.reply("Processing your request");

      const guildIds = {
      // guild id's hidden for security puposes
      /* Exmaple of guild id's:
      Guild 1: "543291784509270": "Puffy Guild" */
      };
      const channelFilePath = path.join(__dirname, "../../config.json");
      const deniedFilePath = path.join(__dirname, "../../logs/denied.log");
      const poachLogFilePath = path.join(__dirname, "../../logs/poach.log");
      const poachLogFilePathOveride = path.join(__dirname, "../../public/poach.txt");
      const channelId = JSON.parse(await fs.readFile(channelFilePath)).poachChannel;

      // Functions
      const getPlayerDiscord = async (uuid) => {
        try {
          const response = await axios.get(`https://api.hypixel.net/player?key=${api_key}&uuid=${uuid}`);
          if (response.data.success) {
            return response.data.player.socialMedia.links.DISCORD;
          } else {
            console.error("Error fetching player data:", response.data.cause);
            return null;
          }
        } catch (error) {
          console.error("Error fetching player data:", error.message);
          return null;
        }
      };

      const getPlayerOnlineStatus = async (uuid) => {
        try {
          const response = await axios.get(`https://api.hypixel.net/status?key=${api_key}&uuid=${uuid}`);
          const statsResponse = await axios.get(`https://api.hypixel.net/player?key=${api_key}&uuid=${uuid}`);
          try{
            console.log(`Player stats for ${uuid} were fetched`);
          }catch{console.log("Error fetching player stats:", error.message);}
            if (response.data.success && statsResponse.data.success) {
              const player = statsResponse.data.player;
              const bedwarsStats = player.stats.Bedwars || {}; // Handling case where Bedwars stats may be missing
              const fkdr = bedwarsStats.final_kills_bedwars / bedwarsStats.final_deaths_bedwars || 0; // Avoid division by zero
              const bedwarsLevel = player.achievements.bedwars_level || null;
              const skyblockLevel = player.achievements.skyblock_sb_levels || null;
              
              return {
                online: response.data.session !== null,
                fkdr,
                bedwarsLevel,
                skyblockLevel
              };
            } else {
              console.error("Error fetching player status or stats:", response.data.cause || statsResponse.data.cause);
              return {
                online: false,
                fkdr: null,
                bedwarsLevel: null,
                skyblockLevel: null
              };
            }
          } catch (error) {
            console.error("Error fetching player status:", error.message);
            return {
              online: false,
              fkdr: null,
              bedwarsLevel: null,
              skyblockLevel: null
            };
          }
        }

      const getPlayerUsername = async (uuid) => {
        try {
          const response = await axios.get(`https://sessionserver.mojang.com/session/minecraft/profile/${uuid}`);
          if (response.status === 200) {
            return response.data.name;
          } else {
            console.error("Error fetching player username:", response.statusText);
            return "ERROR";
          }
        } catch (error) {
          console.error("Error fetching player username:", error.message);
          return "ERROR";
        }
      };

      const getDeniedUsers = async () => {
        try {
          const deniedData = await fs.readFile(deniedFilePath, 'utf8');
          const deniedUsers = deniedData.split('\n').filter(Boolean); // Filter out empty lines
          console.log(deniedUsers)
          return deniedUsers;
        } catch (error) {
          console.error("Error reading denied file:", error.message);
          return [];
        }
      };      

      const getGuildMembers = async (guildId) => {
        try {
          const response = await axios.get(`https://api.hypixel.net/guild?key=${api_key}&id=${guildId}`);
          if (response.data.success) {
            return response.data.guild.members;
          } else {
            console.error("Error fetching guild members:", response.data.cause);
            return [];
          }
        } catch (error) {
          console.error("Error fetching guild members:", error.message);
          return [];
        }
      };

      const removeUserFromPoachList = async (username) => {
        try {
          await fs.appendFile(deniedFilePath, `${username}\n`);
        } catch (error) {
          console.error("Error removing user from poach list:", error.message);
        }
      };

      // Fetch guild members, filter and process data
      const gexpList = [];
      for (const guildId of Object.values(guildIds)) {
        const members = await getGuildMembers(guildId);
        for (const { uuid, expHistory } of members) {
            const dailyGexp = expHistory[Object.keys(expHistory)[0]]; // Get the daily GEXP, which is the first value in expHistory
            console.log(dailyGexp)
            if (dailyGexp > gxpLimitDaily) { // Assuming you want to filter based on daily GEXP
                const playerStatus = await getPlayerOnlineStatus(uuid);
                if (playerStatus.online) {
                    const username = await getPlayerUsername(uuid);
                    if (username !== "ERROR") {
                        const fkdr = playerStatus.fkdr ? playerStatus.fkdr.toFixed(2) : "N/A";
                        const bedwarsLevel = playerStatus.bedwarsLevel ? playerStatus.bedwarsLevel : "N/A";
                        const skyblockLevel = playerStatus.skyblockLevel ? playerStatus.skyblockLevel : "N/A";
                        gexpList.push({ username, gexp: dailyGexp, fkdr, bedwarsLevel, skyblockLevel });
                        console.log(gexpList)
                    }
                }
            }
        }
    }
    
      const deniedUsers = await getDeniedUsers();
      gexpList.filter(({ username }) => !deniedUsers.includes(username));
      gexpList.sort((a, b) => b.gexp - a.gexp);
      console.log(gexpList[0] + "has the most gexp")
      // Write poach log file
      await fs.writeFile(poachLogFilePath, "");
      for (const { username, gexp } of gexpList) {
        await fs.appendFile(poachLogFilePath, `${new Date().toISOString()} - ${username} - ${gexp}\n`);
      }
      await fs.writeFile(poachLogFilePathOveride, gexpList.map(({ username, gexp }) => `${username} - ${gexp}`).join("\n"));

      // Send embed message
      const channel = interaction.guild.channels.cache.get(channelId);

      // Splitting players into pages of 3
      const playerPages = [];
      for (let i = 0; i < gexpList.length; i += 3) {
        playerPages.push(gexpList.slice(i, i + 3));
      }

      let currentPage = 0;

      const renderPage = async () => {
        if (playerPages.length === 0) {
            // Handle case when no players meet the criteria
            await interaction.editReply("No players found with daily GEXP above the limit.");
            return;
        }
    
        const embed = new EmbedBuilder()
            .setColor("#A020F0")
            .setTitle("Poaching")
            .setAuthor({ name: "Poach" })
            .setTimestamp();
    
        const components = [];
        const page = playerPages[currentPage];
        for (let i = 0; i < page.length; i++) {
            const { username, gexp, fkdr, bedwarsLevel, skyblockLevel } = page[i];
            embed.addFields(
                { name: `${currentPage * 3 + i + 1}# ${username}`, value: `GEXP: ${numberWithCommas(gexp)}; FKDR: ${fkdr}; Bedwars Level: ${bedwarsLevel}; Skyblock Level: ${skyblockLevel}` }
            );
            components.push(
                new ButtonBuilder()
                    .setCustomId(`removeU${currentPage * 3 + i + 1}`)
                    .setLabel(`Remove - ${username}`)
                    .setStyle(ButtonStyle.Primary)
            );
        }
    
        const actionRow = new ActionRowBuilder();
    
        if (currentPage > 0) {
            actionRow.addComponents(
                new ButtonBuilder()
                    .setCustomId("prevPage")
                    .setLabel("Previous Page")
                    .setStyle(ButtonStyle.Primary)
            );
        } else {
            actionRow.addComponents(
                new ButtonBuilder()
                    .setCustomId("prevPage")
                    .setLabel("Previous Page")
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled()
            );
        }
    
        if (currentPage < playerPages.length - 1) {
            actionRow.addComponents(
                new ButtonBuilder()
                    .setCustomId("nextPage")
                    .setLabel("Next Page")
                    .setStyle(ButtonStyle.Primary)
            );
        } else {
            actionRow.addComponents(
                new ButtonBuilder()
                    .setCustomId("nextPage")
                    .setLabel("Next Page")
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled()
            );
        }
    
        let interactReply = await interaction.editReply({ embeds: [embed], components: [actionRow] });
        return interactReply;
    };
    

      const interactReply = await renderPage();
      console.log("Poach command executed successfully");
      // Button interaction handler
const collectorFilter = (interaction) => interaction.user.id === interaction.user.id;

const collector = interaction.channel.createMessageComponentCollector({ filter: collectorFilter, time: 3_600_000 });

collector.on('collect', async (interaction) => {
  interaction.deferUpdate();
  console.log(`Collected ${interaction.customId}`);
  const customId = interaction.customId;
  console.log(`Button interaction: ${customId}`);
  if (customId === "prevPage" && currentPage > 0) {
    currentPage--;
    await renderPage();
  } else if (customId === "nextPage" && currentPage < playerPages.length - 1) {
    currentPage++;
    await renderPage();
  } else {
    const index = parseInt(customId.match(/\d+/)[0]) - 1;
    if (index >= 0 && index < gexpList.length) {
      await removeUserFromPoachList(gexpList[index].username);
      interaction.update({ content: `Removing ${gexpList[index].username}`, components: [] });
    }
  }
});

collector.on("end", () => {
  console.log("Collector ended");
});


            } catch (error) {
                console.error("Error executing the Recruit command:", error);
                interaction.channel.send("There was an error while processing your request.");
            }
        }
    };
