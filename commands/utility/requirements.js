/**
 * This software is protected under the H2GG RLA (Restricted Access License Agreement).
 * Unauthorized use, modification, distribution, or any other activity not explicitly
 * permitted by the owner, H2GGdev, is strictly prohibited.
 * Please refer to the LICENSE file for full terms and conditions.
 */

const fetch = require("node-fetch");
const { SlashCommandBuilder } = require("discord.js");
const { api_key, guildId } = require("../../config.json");
const path = require("path");
const fs = require("fs");
const GEXP_THRESHOLDS = [50000, 75000, 100000];

const logsDir = path.join(__dirname, "../../logs");
const safePeopleLogPath = path.join(logsDir, "safePeople.log");

const safeListPath = path.join(__dirname, "./safeList.json");

function getSafePeople() {
  try {
    const data = fs.readFileSync(safeListPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read safeList.json:", error);
    return [];
  }
}

const safePeople = getSafePeople();
console.log("SAFE PEOPLE: " + safePeople);
const overseersPath = path.join(logsDir, "overseerMessagers.json");

function getOverseers() {
  try {
    const data = fs.readFileSync(overseersPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read overseers.json:", error);
    return [];
  }
}

const overseers = getOverseers();

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ovmsg")
    .setDescription("Check GEXP for guild members"),
  async execute(interaction) {
    await interaction.deferReply();
    interaction.editReply(fs.readFileSync(safePeopleLogPath, "utf8"));
    console.log("SAFE PEOPLE: " + safePeople);
    try {
      const guildResponse = await fetch(
        `https://api.hypixel.net/guild?key=${api_key}&id=${guildId}`
      );
      const guildData = await guildResponse.json();

      if (!guildData.success) {
        return interaction.editReply(
          "Failed to fetch guild data from Hypixel."
        );
      }

      const members = guildData.guild.members;
      let underperformers = [" 1"];

      for (const threshold of GEXP_THRESHOLDS) {
        const filteredMembers = members.filter((member) => {
          const gexpHistory = member.expHistory;
          if (!gexpHistory) return false;

          const totalGEXP = Object.values(gexpHistory).reduce(
            (acc, dailyGEXP) => acc + dailyGEXP,
            0
          );
          member.totalGEXP = totalGEXP;

          return totalGEXP < threshold;
        });

        // Fetch usernames asynchronously
        underperformers = await Promise.all(
          filteredMembers.map(async (member) => {
            try {
              const response = await fetch(
                `https://sessionserver.mojang.com/session/minecraft/profile/${member.uuid}`
              );
              const data = await response.json();
              if (safePeople.includes(data.name)) {
              return { name: null, totalGEXP: member.totalGEXP };
              }
                return {
                name: data.name || member.uuid,
                totalGEXP: member.totalGEXP.toLocaleString(),
                };
            } catch (error) {
              console.error(
                `Failed to fetch username for UUID ${member.uuid}:`,
                error
              );
              return {
                name: member.uuid,
                totalGEXP: member.totalGEXP,
              };
            }
          })
        );

        underperformers = underperformers.filter(u => u.name !== null);
        if (underperformers.length > 0) {
          break;
        }
      }

      if (underperformers.length === 0) {
        interaction.editReply(
          "All guild members have met the 100k GEXP threshold for the past 7 days."
        );
      } else {
        const response = underperformers
          .map((u) => `${u.name}: ${u.totalGEXP} GEXP`)
          .join("\n");

        // Split the underperformers among overseers
        const overseerMessages = overseers.map(() => []);
        underperformers.forEach((u, index) => {
          overseerMessages[index % overseers.length].push(u);
        });

        // Create messages for each overseer
        const overseerResponses = overseerMessages.map((messages, index) => {
          const overseer = overseers[index];
          const message = messages
        .map((u) => `${u.name}: ${u.totalGEXP} GEXP`)
        .join("\n");
          return `Overseer ${overseer}: \n${message}`;
        }).join("\n\n");

        interaction.editReply(
          `The following members have under 100k GEXP in the past 7 days:\n${overseerResponses}`
        );
      }
    } catch (error) {
      console.error(error);
      interaction.editReply("An error occurred while processing the command.");
    }
  },
};
