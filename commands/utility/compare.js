const axios = require("axios");
const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require("discord.js");
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const api_key = "92a4b06e-9b54-4e6e-9fa7-fcc0b64af068";

// Predefined guilds
const predefinedGuilds = [
  // guild id's hidden for security puposes
  /* Exmaple of guild id's:
  Guild 1: "543291784509270": "Puffy Guild" */
];

// Function to get color based on guild name
function getGuildColor(guildName) {
  switch (guildName) {
    // Names all hidden for security purposes
    case "Hidden":
      return "#BF40BF"; // Bright Purple
    case "Hidden":
      return "#FFFF00"; // Yellow
    case "Hidden":
      return "#0000FF"; // Blue
    case "Hidden":
      return "#587246"; // Olive Green
    case "Hidden":
      return "#6699CC"; // Bluegrey
    case "Hidden":
      return "#808080"; // Grey
    case "Hidden":
      return "#123456"; // 
    case "Hidden":
      return "#FFA500"; // Orange
    case "Hidden":
      return "#FF2301"; // Red-Orange
    default:
      console.log(guildName);
      return "#447b40"; // Default color
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("compare")
    .setDescription("Compare two guilds or a set of predefined guilds if none specified")
    .addStringOption(option =>
      option.setName('guild1')
        .setDescription('First guild name')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('guild2')
        .setDescription('Second guild name')
        .setRequired(false)),

        async execute(interaction) {
          try {
            const guild1 = interaction.options.getString('guild1');
            const guild2 = interaction.options.getString('guild2');
        
            // Default to predefined guilds if no options are provided
            let guildsToCompare;
            if (guild1 && guild2) {
              guildsToCompare = [guild1, guild2];
            } else {
              guildsToCompare = predefinedGuilds.map(guild => guild.guildName);
            }
        
            async function getGexpStats(gname) {
              const response = await axios.get(`https://api.hypixel.net/guild?key=${api_key}&name=${gname}`);
              const members = response.data.guild.members;
        
              let totalGexpByDay = {
                monday: 0,
                tuesday: 0,
                wednesday: 0,
                thursday: 0,
                friday: 0,
                saturday: 0,
                sunday: 0
              };
        
              let topContributor = { username: "", totalXp: 0 };
              const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
        
              for (const member of members) {
                let memberTotalXp = 0;
        
                Object.keys(member.expHistory).forEach((key, index) => {
                  const day = daysOfWeek[index];
                  const dayGexp = member.expHistory[key];
                  totalGexpByDay[day] += dayGexp;
                  memberTotalXp += dayGexp;
                });
        
                if (memberTotalXp > topContributor.totalXp) {
                  const username = (await axios.get(`https://sessionserver.mojang.com/session/minecraft/profile/${member.uuid}`)).data.name;
                  topContributor = { username, totalXp: memberTotalXp };
                }
              }
        
              totalGexpByDay.topContributor = topContributor;
              return totalGexpByDay;
            }
        
            // Fetch data for the guilds to compare
            const gexpStats = await Promise.all(guildsToCompare.map(guild => getGexpStats(guild)));
        
            // Create comparison embed
            const comparisonEmbed = new EmbedBuilder()
              .setTitle(`GEXP Comparison: ${guildsToCompare.join(', ')}`)
              .setDescription('Comparison of GEXP earned by each guild and their top contributors.')
              .setColor(0x00AE86);
        
            // Add GEXP for each day
            const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
            daysOfWeek.forEach(day => {
              const dayValues = gexpStats.map(stats => stats[day] || 0);
              const valueText = guildsToCompare.map((guild, index) => `${guild}: ${dayValues[index].toLocaleString()} GEXP`).join('\n');
              comparisonEmbed.addFields(
                { name: `${day.charAt(0).toUpperCase() + day.slice(1)}`, value: valueText, inline: true }
              );
            });
        
            // Add top contributors side by side
            guildsToCompare.forEach((guild, index) => {
              const topContributor = gexpStats[index].topContributor;
              comparisonEmbed.addFields(
                { name: `Top Contributor for ${guild}`, value: `${topContributor.username} (${topContributor.totalXp.toLocaleString()} GEXP)`, inline: false }
              );
            });
        
            // Generate chart
            const width = 800;
            const height = 600;
            const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });
        
            // Generate dates for the last 7 days
            const labels = [];
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
              const date = new Date(today);
              date.setDate(today.getDate() - i);
              labels.push(`${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`);
            }
        
            const chartData = {
              labels: labels.reverse(), // Reverse to have the oldest date first
              datasets: guildsToCompare.map((guild, index) => ({
                label: guild,
                backgroundColor: getGuildColor(guild), // Use custom color
                borderColor: getGuildColor(guild), // Use custom color
                borderWidth: 1,
                data: daysOfWeek.map(day => gexpStats[index][day] || 0)
              }))
            };
        
            const chartConfig = {
              type: 'line', // Line chart
              data: chartData,
              options: {
                scales: {
                  x: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Date'
                    },
                    ticks: {
                      autoSkip: true,
                      maxTicksLimit: 7 // Adjust based on how many dates you want to show
                    }
                  },
                  y: {
                    title: {
                      display: true,
                      text: 'GEXP'
                    },
                    ticks: {
                      callback: function(value) {
                        return value.toString();
                      }
                    }
                  }
                }
              }
            };
        
            const imageBuffer = await chartJSNodeCanvas.renderToBuffer(chartConfig);
        
            // Create an attachment for the image
            const chartAttachment = new AttachmentBuilder(imageBuffer, { name: 'gexp_comparison.png' });
        
            // Add image to embed
            comparisonEmbed.setImage('attachment://gexp_comparison.png');
        
            // Send the embed and image
            await interaction.reply({
              embeds: [comparisonEmbed],
              files: [chartAttachment]
            });
        
          } catch (error) {
            console.error("Error:", error);
            await interaction.reply({ content: 'An error occurred while processing your request.', ephemeral: true });
          }
        },
        
};









/*const axios = require("axios");
const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require("discord.js");
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const api_key = "92a4b06e-9b54-4e6e-9fa7-fcc0b64af068";

// Predefined guilds
const predefinedGuilds = [
  { guildID: "5363aa4eed50df539dca00ad", guildName: "Dominance" },
  { guildID: "53bd67d7ed503e868873eceb", guildName: "Rebel" },
  { guildID: "56ece7c40cf2e4f9ffcc284e", guildName: "Theater" },
  { guildID: "5ba94ed50cf2cc24cf043706", guildName: "The Dawns Awakening" },
  { guildID: "5bb8828e0cf2d46f5a5c5bbc", guildName: "Lucid" },
  { guildID: "5ac8a3780cf2d841f8a664ad", guildName: "The Abyss" },
  { guildID: "56646c420cf24f7aae40744b", guildName: "Leman" },
  { guildID: "5b6df02d0cf249511f04836c", guildName: "Puffy" },
  { guildID: "53c81676ed50878f4ccc75be", guildName: "The Blood Lust" },
  { guildID: "53bd1b3aed503e868873e8f1", guildName: "Miscellaneous" }
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("compare")
    .setDescription("Compare two guilds or a set of predefined guilds if none specified")
    .addStringOption(option =>
      option.setName('guild1')
        .setDescription('First guild name')
        .setRequired(false))
        
    .addStringOption(option =>
      option.setName('guild2')
        .setDescription('Second guild name')
        .setRequired(false)),

  async execute(interaction) {
    try {
      const guild1 = interaction.options.getString('guild1');
      const guild2 = interaction.options.getString('guild2');

      // Default to predefined guilds if no options are provided
      let guildsToCompare;
      if (guild1 && guild2) {
        guildsToCompare = [guild1, guild2];
      } else {
        guildsToCompare = predefinedGuilds.map(guild => guild.guildName);
      }

      async function getGexpStats(gname) {
        const response = await axios.get(`https://api.hypixel.net/guild?key=${api_key}&name=${gname}`);
        const members = response.data.guild.members;

        let totalGexpByDay = {
          monday: 0,
          tuesday: 0,
          wednesday: 0,
          thursday: 0,
          friday: 0,
          saturday: 0,
          sunday: 0
        };

        let topContributor = { username: "", totalXp: 0 };
        const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

        for (const member of members) {
          let memberTotalXp = 0;

          Object.keys(member.expHistory).forEach((key, index) => {
            const day = daysOfWeek[index];
            const dayGexp = member.expHistory[key];
            totalGexpByDay[day] += dayGexp;
            memberTotalXp += dayGexp;
          });

          if (memberTotalXp > topContributor.totalXp) {
            const username = (await axios.get(`https://sessionserver.mojang.com/session/minecraft/profile/${member.uuid}`)).data.name;
            topContributor = { username, totalXp: memberTotalXp };
          }
        }

        totalGexpByDay.topContributor = topContributor;
        return totalGexpByDay;
      }

      // Fetch data for the guilds to compare
      const gexpStats = await Promise.all(guildsToCompare.map(guild => getGexpStats(guild)));

      // Create comparison embed
      const comparisonEmbed = new EmbedBuilder()
        .setTitle(`GEXP Comparison: ${guildsToCompare.join(', ')}`)
        .setDescription('Comparison of GEXP earned by each guild and their top contributors.')
        .setColor(0x00AE86);

      // Add GEXP for each day
      const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      daysOfWeek.forEach(day => {
        const dayValues = gexpStats.map(stats => stats[day] || 0);
        const valueText = guildsToCompare.map((guild, index) => `${guild}: ${dayValues[index].toLocaleString()} GEXP`).join('\n');
        comparisonEmbed.addFields(
          { name: `${day.charAt(0).toUpperCase() + day.slice(1)}`, value: valueText, inline: true }
        );
      });

      // Add top contributors side by side
      guildsToCompare.forEach((guild, index) => {
        const topContributor = gexpStats[index].topContributor;
        comparisonEmbed.addFields(
          { name: `Top Contributor for ${guild}`, value: `${topContributor.username} (${topContributor.totalXp.toLocaleString()} GEXP)`, inline: false }
        );
      });

      // Generate chart
      const width = 800;
      const height = 600;
      const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });

      const chartData = {
        labels: ["Sunday", "Saturday", "Friday", "Thursday", "Wednesday", "Tuesday", "Monday"],
        datasets: guildsToCompare.map((guild, index) => ({
          label: guild,
          backgroundColor: `rgba(${index * 20 % 255}, ${index * 40 % 255}, ${index * 60 % 255}, 0.2)`,
          borderColor: `rgba(${index * 20 % 255}, ${index * 40 % 255}, ${index * 60 % 255}, 1)`,
          borderWidth: 1,
          data: daysOfWeek.map(day => gexpStats[index][day] || 0)
        }))
      };

      const chartConfig = {
        type: 'line', // Line chart
        data: chartData,
        options: {
          scales: {
            x: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return value.toLocaleString(); // Format x-axis labels with commas
                }
              }
            },
            y: {
              ticks: {
                callback: function(value) {
                  // Ensure the value is treated as a string for formatting
                  return value.toString();
                }
              }
            }
          }
        }
      };

      const imageBuffer = await chartJSNodeCanvas.renderToBuffer(chartConfig);

      // Create an attachment for the image
      const chartAttachment = new AttachmentBuilder(imageBuffer, { name: 'gexp_comparison.png' });

      // Add image to embed
      comparisonEmbed.setImage('attachment://gexp_comparison.png');

      // Send the embed and image
      await interaction.reply({
        embeds: [comparisonEmbed],
        files: [chartAttachment]
      });

    } catch (error) {
      console.error("Error:", error);
      await interaction.reply({ content: 'An error occurred while processing your request.', ephemeral: true });
    }
  },
};

/*const axios = require("axios");
const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require("discord.js");
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const api_key = "92a4b06e-9b54-4e6e-9fa7-fcc0b64af068";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("compare")
    .setDescription("Compare two guilds")
    .addStringOption(option =>
      option.setName('guild1')
        .setDescription('First guild name')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('guild2')
        .setDescription('Second guild name')
        .setRequired(true)),

  async execute(interaction) {
    try {
      const guild1 = interaction.options.getString('guild1');
      const guild2 = interaction.options.getString('guild2');

      async function getGexpStats(gname) {
        const response = await axios.get(`https://api.hypixel.net/guild?key=${api_key}&name=${gname}`);
        const members = response.data.guild.members;

        let totalGexpByDay = {
          monday: 0,
          tuesday: 0,
          wednesday: 0,
          thursday: 0,
          friday: 0,
          saturday: 0,
          sunday: 0
        };

        let topContributor = { username: "", totalXp: 0 };
        const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

        for (const member of members) {
          let memberTotalXp = 0;

          Object.keys(member.expHistory).forEach((key, index) => {
            const day = daysOfWeek[index];
            const dayGexp = member.expHistory[key];
            totalGexpByDay[day] += dayGexp;
            memberTotalXp += dayGexp;
          });

          if (memberTotalXp > topContributor.totalXp) {
            const username = (await axios.get(`https://sessionserver.mojang.com/session/minecraft/profile/${member.uuid}`)).data.name;
            topContributor = { username, totalXp: memberTotalXp };
          }
        }

        totalGexpByDay.topContributor = topContributor;
        return totalGexpByDay;
      }

      // Fetch data for both guilds
      const gexpStatsGuild1 = await getGexpStats(guild1);
      const gexpStatsGuild2 = await getGexpStats(guild2);

      // Create comparison embed
      const comparisonEmbed = new EmbedBuilder()
        .setTitle(`GEXP Comparison: ${guild1} vs ${guild2}`)
        .setDescription('Comparison of GEXP earned by each guild and their top contributors.')
        .setColor(0x00AE86);

      // Add GEXP for each day
      Object.keys(gexpStatsGuild1).forEach(day => {
        if (day !== 'topContributor') {
          comparisonEmbed.addFields(
            { name: `${day.charAt(0).toUpperCase() + day.slice(1)}`, value: `${guild1}: ${gexpStatsGuild1[day].toLocaleString()} GEXP\n${guild2}: ${gexpStatsGuild2[day].toLocaleString()} GEXP`, inline: true }
          );
        }
      });

      // Add top contributors side by side
      comparisonEmbed.addFields(
        { name: `Top Contributors`, value: `${guild1}: ${gexpStatsGuild1.topContributor.username} (${gexpStatsGuild1.topContributor.totalXp.toLocaleString()} GEXP) | ${guild2}: ${gexpStatsGuild2.topContributor.username} (${gexpStatsGuild2.topContributor.totalXp.toLocaleString()} GEXP)`, inline: false }
      );

      // Generate chart
      const width = 600;
      const height = 400;
      const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });

      const chartData = {
        labels: ["Sunday", "Saturday", "Friday", "Thursday", "Wednesday", "Tuesday", "Monday"],
        datasets: [
          {
            label: guild1,
            backgroundColor: "rgba(255, 99, 132, 0.2)",
            borderColor: "rgba(255, 99, 132, 1)",
            borderWidth: 1,
            data: Object.values(gexpStatsGuild1).slice(0, 7)
          },
          {
            label: guild2,
            backgroundColor: "rgba(54, 162, 235, 0.2)",
            borderColor: "rgba(54, 162, 235, 1)",
            borderWidth: 1,
            data: Object.values(gexpStatsGuild2).slice(0, 7)
          }
        ]
      };

      const chartConfig = {
        type: 'line', // Line chart
        data: chartData,
        options: {
          scales: {
            x: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return value.toLocaleString(); // Format x-axis labels with commas
                }
              }
            },
            y: {
              ticks: {
                callback: function(value) {
                  // Ensure the value is treated as a string for formatting
                  return value.toString();
                }
              }
            }
          }
        }
      };

      const imageBuffer = await chartJSNodeCanvas.renderToBuffer(chartConfig);

      // Create an attachment for the image
      const chartAttachment = new AttachmentBuilder(imageBuffer, { name: 'gexp_comparison.png' });

      // Add image to embed
      comparisonEmbed.setImage('attachment://gexp_comparison.png');

      // Send the embed and image
      await interaction.reply({
        embeds: [comparisonEmbed],
        files: [chartAttachment]
      });

    } catch (error) {
      console.error("Error:", error);
      await interaction.reply({ content: 'An error occurred while processing your request.', ephemeral: true });
    }
  },
};
*/