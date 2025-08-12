const fs = require('fs');
const fetch = require('node-fetch');
const { api_key, guildId } = require('../config.json');


async function refreshDailyGEXP(client, guildName = 'Puffy') {
    try {
        const guildResponse = await fetch(`https://api.hypixel.net/guild?key=${api_key}&name=${guildName}`);
        const guildData = await guildResponse.json();
        if (!guildData.guild) {
            console.log('Guild data not found.');
            return;
        }

        const latestExpKey = Object.keys(guildData.guild.expHistory)[0];

        const linkedUsers = JSON.parse(fs.readFileSync('./logs/linkedUsers.json', 'utf8'));

        const discordGuild = client.guilds.cache.get(guildId);
        if (!discordGuild) {
            console.log('Discord guild not found.');
            return;
        }

        for (const discordId in linkedUsers) {
            const userData = linkedUsers[discordId];

            const member = discordGuild.members.cache.get(discordId);
            if (!member) continue;

            const hypixelMember = guildData.guild.members.find(m => m.uuid === userData.ignUUID);
            if (!hypixelMember) continue;

            const dailyGEXP = hypixelMember.expHistory[latestExpKey];

            member.setNickname(`${userData.ign}`)
                .catch(console.error);
        }
        console.log('4 hour GEXP refresh complete.');
    } catch (error) {
        console.error('Error refreshing daily GEXP:', error);
    }
}

module.exports = {
    refreshDailyGEXP,
};