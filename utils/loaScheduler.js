const fs = require("fs");
const path = require("path");
const schedule = require("node-schedule");

async function removeLoaPrefix(client, guildId, userId) {
  try {
    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);
    if (member && member.displayName.startsWith("[LOA] ")) {
      const newNick = member.displayName.replace(/^\[LOA\]\s*/, "");
      await member.setNickname(newNick);
      console.log(`Removed [LOA] prefix for user ${userId} in guild ${guildId}`);
    }
  } catch (error) {
    console.error(`Error removing LOA prefix for user ${userId} in guild ${guildId}:`, error);
  }
}

function rescheduleLoaRemovals(client) {
  const loaLogPath = path.join(__dirname, "../logs/loa.json");
  if (!fs.existsSync(loaLogPath)) return;

  let loaData = [];
  try {
    loaData = JSON.parse(fs.readFileSync(loaLogPath, "utf8"));
  } catch (error) {
    console.error("Error parsing LOA log file:", error);
    return;
  }

  const now = Date.now();

  loaData.forEach((entry) => {
    // entry should have userid, guildId, and expiresAt.
    if (entry.expiresAt <= now) {
      // Already expired—remove the prefix immediately.
      removeLoaPrefix(client, entry.guildId, entry.userid);
    } else {
      // Schedule a job for the pending LOA.
      const expirationDate = new Date(entry.expiresAt);
      schedule.scheduleJob(expirationDate, () => {
        removeLoaPrefix(client, entry.guildId, entry.userid);
      });
      console.log(
        `Rescheduled LOA removal for user ${entry.userid} in guild ${entry.guildId} at ${expirationDate}`
      );
    }
  });
}

module.exports = {
  rescheduleLoaRemovals,
  removeLoaPrefix,
};