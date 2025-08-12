/**
 * This software is protected under the H2GG RLA (Restricted Access License Agreement).
 * Unauthorized use, modification, distribution, or any other activity not explicitly
 * permitted by the owner, H2GGdev, is strictly prohibited.
 * Please refer to the LICENSE file for full terms and conditions.
 */
const path = require("path");
const { Client, Collection, Events, GatewayIntentBits, EmbedBuilder, AuditLogEvent, ButtonBuilder, ButtonStyle, ActionRowBuilder, ChannelType} = require("discord.js");
// const { token, overseer_role, command_authorized_role_id, giveawayForum, guestRoleID, goonRoleID } = require("./config.json");
const { rescheduleLoaRemovals } = require("./utils/loaScheduler.js");
const { rescheduleBreakRemovals } = require("./utils/scheduler");
const { refreshDailyGEXP } = require("./utils/gexpRefresher.js");
const fs = require("fs");
// const { poachChannel } = require("./config.json")
const { WebhookClient } = require('discord.js');
const schedule = require('node-schedule');
const express = require("express");
const axios = require("axios");
const LOG_CHANNEL_ID = '';
const invitesCache = new Map();
// Initialize the client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});
const app = express();

const port = 8082;
// Create a collection for commands
client.commands = new Collection();

client.on('guildMemberAdd', async (member) => {
    const roleId = '988340458927317012';
    try {
        const role = member.guild.roles.cache.get(roleId);
        if (role) {
            await member.roles.add(role);
            console.log(`Role ${role.name} added to ${member.user.tag}`);
        } else {
            console.warn('Role not found');
        }
    } catch (err) {
        console.error('Failed to add role:', err);
    }
});

// Load commands from the commands folder
const foldersPath = path.join(__dirname, "commands");
const commandFolders = fs.readdirSync(foldersPath);

// Creates a map to store scheduled jobs for each user/channel
client.reminderJobs = new Map();


for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        try {
            const command = require(filePath);
            if (typeof command.data === "object" && typeof command.execute === "function") {
                client.commands.set(command.data.name, command);
            } else {
                console.warn(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
            }
        } catch (error) {
            console.error(`Error loading command from ${filePath}:`, error);
        }
    }
}
async function sendMessage(messageContent) {
    try {
        channelId = "1313271087185788971"; 
        const channel = await client.channels.fetch(channelId);
        if (!channel.isTextBased()) {
            console.error('The channel is not a text-based channel.');
            return;
        }
        const altChannel = await client.channels.fetch("1376250100120162397");
            if (altChannel && altChannel.isTextBased()) {
                await altChannel.send(messageContent);
            }
        await channel.send(messageContent);
    } catch (error) {
        console.error('Error sending message:', error);
    }
}

async function fetchAndSendInvites() {
    try {
        for (const guild of client.guilds.cache.values()) {
            const invites = await guild.invites.fetch();
            invitesCache.set(guild.id, invites);
        }
        console.log("Invites fetched and cached successfully.");
    } catch (error) {
        console.error("Error fetching invites:", error);
    }
}

function getLogChannel(guild) {
    return guild.channels.cache.get(LOG_CHANNEL_ID);
}

// Log bot readiness
let announced = false;
client.once(Events.ClientReady, async readyClient => {
    client.user.setActivity("Puffy Guild");
    console.log(`Logged in as ${client.user.tag}`);
    if (!announced) {
    sendMessage("Guild Link Started.");
    announced = true;
    }
    
    
app.get('/', (req, res) => {
    const message = req.query.message; // Get 'message' from the query parameter
  
    if (message) {
      //console.log(bots)
      sendMessage(message)
      res.send(`Message received: ${message}`);
    } else {
      res.status(400).send('No message provided. Use ?message=yourMessage');
    }
  });
  
  
  // Reschedule any pending LOA removals based on the saved LOA log.
  rescheduleLoaRemovals(client);

  rescheduleBreakRemovals(client);
  await fetchAndSendInvites();

  // Start the server
  app.listen(port, () => {
    console.log(`Server listening on port ${port}...`);
  });
});

const cooldowns = new Map();

function containsLink(text) {
  const urlRegex = /(?:https?:\/\/)?(?:www\.)?(?:[\w-]+\.)+[a-z]{2,}(\/\S*)?/i;
  return urlRegex.test(text);
}

client.on('guildMemberAdd', async (member) => {
    const welcomeChannel = member.guild.channels.cache.get('988337488424755200');
    if (welcomeChannel) {
        const welcomeEmbed = new EmbedBuilder()
            .setDescription(`<@${member.user.id}>, Welcome to the server, enjoy your stay!`)
            .setColor('#A020F0')
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }));
        welcomeChannel.send({ embeds: [welcomeEmbed] });
    }
});

client.on('guildMemberRemove', (member) => {
    const leaveChannel = member.guild.channels.cache.get('988508090670395443');
    if (leaveChannel) {
        const leaveEmbed = new EmbedBuilder()
            .setDescription(`<@${member.user.id}> / ${member.user.username} has left`)
            .setColor('#A020F0');
        leaveChannel.send({ embeds: [leaveEmbed] });
    }
});

client.on('guildMemberUpdate', (oldMember, newMember) => {
    if (!oldMember.premiumSince && newMember.premiumSince) {
        const boostEmbed = new EmbedBuilder()
            .setTitle('🎉 Thank you for boosting! 🎉')
            .setDescription(
                `${newMember} just boosted the server!\n\n` +
                `As a booster, you now have access to special perks:`
            )
            .addFields(
                { name: 'Custom Role Color', value: 'Choose your own name color by getting a custom role!', inline: true },
                { name: 'Private Voice Channel', value: 'You can have your very own vc!', inline: true }
            )
            .setColor('#FBD75B')
            .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }));

        const boostChannel = newMember.guild.channels.cache.get('988337488424755200');
        if (boostChannel) {
            boostChannel.send({ embeds: [boostEmbed] });
        }
    }
});

client.on(Events.MessageCreate, message => {
    try {
        //beep boop
        if (message.content.toLowerCase() === "beep" && !message.author.bot) {
            message.channel.send("Boop!");
            return;
        }
        //boop beep
        if (message.content.toLowerCase() === "boop" && !message.author.bot) {
            message.channel.send("Beep!");
            return;
        }

        const logFilePath = path.join(__dirname, `ChatLogs/${message.channel.name}.txt`);
        if (!fs.existsSync(logFilePath)) {
            fs.writeFileSync(logFilePath, '');
        }
        const logFile = fs.createWriteStream(logFilePath, { flags: "a" });
        logFile.write(`${new Date().toLocaleString()} - ${message.author.tag} - ${message.content}\n`);

        for (const word of message.content.split(" ")) { // check if the user has the muscle role 988342729887060028
            if (containsLink(word) && !message.author.bot && message.author.id !== "1235910094961639447" && message.author.id !== "434499473310351370" && message.author.id !== "541017278792073219" && !message.member.roles.cache.has("988342729887060028")) {
                message.delete().catch(console.error);
                message.channel.send(`${message.author}, links are not allowed in this channel.`);
                break;
            }
        }
        //pings puffy, unless staffrole 988342813882196010
        if (message.content.includes("<@434499473310351370>") && !message.author.bot != "1235910094961639447" && message.author.id !== "434499473310351370" && !message.member.roles.cache.has("988342813882196010")) {
            message.channel.send("Please do not ping Puffy, he is busy with other things. If you need help, please contact a staff member.");
            return;
        }
        //pings finny, no case 698301954685927485
        if (message.content.includes("<@698301954685927485>")) {
            message.channel.send("Please do not ping Finny, he is busy with other things. If you need help, please contact a staff member.");
            return;
        }
        if (message.content.includes("apply") && !message.author.bot) {
            const member = message.guild.members.cache.get(message.author.id);
            if (member.roles.cache.has(guestRoleID) && !member.roles.cache.has(goonRoleID)) {
            const now = Date.now();
            const cooldownAmount = 10 * 60 * 1000; // 10 minutes in milliseconds

            if (cooldowns.has(message.author.id)) {
                const expirationTime = cooldowns.get(message.author.id) + cooldownAmount;

                if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000;
                console.log(`Cooldown active for ${message.author.tag}. Time left: ${timeLeft.toFixed(1)} seconds.`);
                return;
                }
            }

            cooldowns.set(message.author.id, now);
            setTimeout(() => cooldowns.delete(message.author.id), cooldownAmount);

            message.channel.send("You can apply by using the /apply command in the commands channel! Or contacting one of our staff! <@1235910094961639447>");
            }
        }



        if (message.content.includes("everyone")) {
            return;
        }
        
        if (message.channel.id === "1313271087185788971" && !message.author.bot) {
            let contentToSend;

            if (message.content.startsWith("/")) {
                contentToSend = message.content;
            } else {
                contentToSend = `/gc [Staff]: ${message.content}`;
            }

            axios.get(`http://`, { // URL hidden for security
                params: { message: contentToSend }
            }).catch(error => {
                console.error("Failed to send the message:", error);
            });
        }
        
        //link for guildMembers in channel 1376250100120162397 as above
        if (message.channel.id === "1376250100120162397" && !message.author.bot) {
            let contentToSend;

            if (message.content.startsWith("/")) {
                message.channel.send("You do not have the permission to use in-game commands.");
            } else {
                contentToSend = `/gc ${message.author.displayName}: ${message.content}`;
            }

            axios.get(`http://`, { // URL hidden for security
                params: { message: contentToSend }
            }).catch(error => {
                console.error("Failed to send the message:", error);
            });
        }


        
    } catch (error) {
        console.error("A message was not saved:", error);
    }
});

// Audit Log Events
client.on('messageDelete', async message => {
    if (message.partial || !message.guild || message.author.bot) return;
    const ch = getLogChannel(message.guild);
    if (!ch) return;
    ch.send(`**Message deleted** | ${message.author.tag} in ${message.channel}\n> ${message.content || '[no content]'}`);
});

client.on('messageUpdate', (oldMsg, newMsg) => {
    if (
        oldMsg.partial || newMsg.partial ||
        oldMsg.author?.bot ||
        oldMsg.content === newMsg.content ||
        !oldMsg.guild
    ) return;
    const ch = getLogChannel(oldMsg.guild);
    if (!ch) return;
    ch.send(`**Message edited** | ${oldMsg.author.tag} in ${oldMsg.channel}
**Before:** ${oldMsg.content}
**After:**  ${newMsg.content}`);
});

client.on('guildMemberAdd', member => {
    const ch = getLogChannel(member.guild);
    if (ch) ch.send(`**${member.user.tag}** joined the server.`);
});

client.on('guildMemberRemove', async member => {
    const ch = getLogChannel(member.guild);
    if (!ch) return;

    const logs = await member.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.MemberKick
    });
    const entry = logs.entries.first();
    if (
        entry &&
        entry.target.id === member.id &&
        Date.now() - entry.createdTimestamp < 5000
    ) {
        ch.send(`**${member.user.tag}** was kicked by **${entry.executor.tag}**${entry.reason ? ` for: ${entry.reason}` : ''}`);
    } else {
        ch.send(`**${member.user.tag}** left the server.`);
    }
});

client.on('guildBanAdd', ban => {
    const ch = getLogChannel(ban.guild);
    if (ch) ch.send(`**${ban.user.tag}** was banned.`);
});
client.on('guildBanRemove', ban => {
    const ch = getLogChannel(ban.guild);
    if (ch) ch.send(`**${ban.user.tag}** was unbanned.`);
});

client.on('guildMemberUpdate', (oldM, newM) => {
    const ch = getLogChannel(oldM.guild);
    if (!ch) return;

    const oldRoles = oldM.roles.cache;
    const newRoles = newM.roles.cache;
    const added   = newRoles.filter(r => !oldRoles.has(r.id));
    const removed = oldRoles.filter(r => !newRoles.has(r.id));
    if (added.size) {
        ch.send(`**Role added** | ${newM.user.tag}: ${added.map(r => r.name).join(', ')}`);
    }
    if (removed.size) {
        ch.send(`**Role removed** | ${newM.user.tag}: ${removed.map(r => r.name).join(', ')}`);
    }

    if (oldM.nickname !== newM.nickname) {
        const before = oldM.nickname || oldM.user.username;
        const after  = newM.nickname || newM.user.username;
        ch.send(`**Nickname changed** | ${newM.user.tag}: ${before} → ${after}`);
    }
});

client.on('userUpdate', (oldU, newU) => {
    if (oldU.username !== newU.username) {
        client.guilds.cache.forEach(guild => {
            if (!guild.members.cache.has(newU.id)) return;
            const ch = getLogChannel(guild);
            if (ch) ch.send(`**Username changed** | <@${newU.id}>: ${oldU.username} → ${newU.username}`);
        });
    }

    if (oldU.avatar !== newU.avatar) {
        client.guilds.cache.forEach(guild => {
            if (!guild.members.cache.has(newU.id)) return;
            const ch = getLogChannel(guild);
            if (ch) ch.send({
                content: `**Avatar changed** | <@${newU.id}>`,
                files: [newU.displayAvatarURL({ dynamic: true, size: 512 })]
            });
        });
    }
});

client.on('guildMemberUpdate', (oldM, newM) => {
    const ch = getLogChannel(oldM.guild);
    if (!ch) return;

    const oldTimeout = oldM.communicationDisabledUntilTimestamp;
    const newTimeout = newM.communicationDisabledUntilTimestamp;
    if (!oldTimeout && newTimeout) {
        ch.send(`**${newM.user.tag}** was text-muted until <t:${Math.floor(newTimeout/1000)}:F>`);
    } else if (oldTimeout && !newTimeout) {
        ch.send(`**${newM.user.tag}** was text-unmuted`);
    }
});

client.on('voiceStateUpdate', (oldState, newState) => {
    const ch = getLogChannel(newState.guild);
    if (!ch) return;

    if (oldState.serverMute !== newState.serverMute) {
        if (newState.serverMute) {
            ch.send(`**${newState.member.user.tag}** was voice-muted${newState.channel ? ` in ${newState.channel.name}` : ''}`);
        } else {
            ch.send(`**${newState.member.user.tag}** was voice-unmuted`);
        }
    }

    const oldTimeout = oldState.communicationDisabledUntilTimestamp;
    const newTimeout = newState.communicationDisabledUntilTimestamp;
    if (!oldTimeout && newTimeout) {
        ch.send(`**${newState.member.user.tag}** was text-muted until <t:${Math.floor(newTimeout/1000)}:F>`);
    } else if (oldTimeout && !newTimeout) {
        ch.send(`**${newState.member.user.tag}** was text-unmuted`);
    }

    const oldChannel = oldState.channel;
    const newChannel = newState.channel;
    if (!oldChannel && newChannel) {
        ch.send(`**${newState.member.user.tag}** joined voice channel **${newChannel.name}**`);
    } else if (oldChannel && !newChannel) {
        ch.send(`**${newState.member.user.tag}** left voice channel **${oldChannel.name}**`);
    } else if (oldChannel && newChannel && oldChannel.id !== newChannel.id) {
        ch.send(`**${newState.member.user.tag}** moved from **${oldChannel.name}** to **${newChannel.name}**`);
    }
});

client.on('channelCreate', async channel => {
    if (!channel.guild) return;
    const ch = getLogChannel(channel.guild);
    if (!ch) return;

    const entry = (await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.ChannelCreate
    })).entries.first();

    ch.send(`**Channel created** | ${channel.name} (Type: ${channel.type}) by **${entry?.executor.tag || 'Unknown'}**`);
});

client.on('channelDelete', async channel => {
    if (!channel.guild) return;
    const ch = getLogChannel(channel.guild);
    if (!ch) return;

    const entry = (await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.ChannelDelete
    })).entries.first();

    ch.send(`**Channel deleted** | ${channel.name} (Type: ${channel.type}) by **${entry?.executor.tag || 'Unknown'}**`);
});

client.on('roleCreate', async role => {
    const ch = getLogChannel(role.guild);
    if (!ch) return;

    const entry = (await role.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.RoleCreate
    })).entries.first();

    ch.send(`**Role created** | ${role.name} by **${entry?.executor.tag || 'Unknown'}**`);
});

client.on('roleDelete', async role => {
    const ch = getLogChannel(role.guild);
    if (!ch) return;

    const entry = (await role.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.RoleDelete
    })).entries.first();

    ch.send(`**Role deleted** | ${role.name} by **${entry?.executor.tag || 'Unknown'}**`);
});

client.on('channelUpdate', (oldC, newC) => {
    if (!oldC.guild) return;
    const ch = getLogChannel(oldC.guild);
    if (!ch) return;

    if (oldC.name !== newC.name) {
        ch.send(`**Channel renamed** | <#${oldC.id}>: ${oldC.name} → ${newC.name}`);
    }

    if ('topic' in oldC && oldC.topic !== newC.topic) {
        ch.send(`**Topic changed** | <#${oldC.id}>
    Before: ${oldC.topic || '[none]'}
    After:  ${newC.topic || '[none]'}`);
    }

});

client.on('channelUpdate', (oldC, newC) => {
    if (!oldC.guild) return;
    const ch = getLogChannel(oldC.guild);
    if (!ch) return;

    const oldOverwrites = oldC.permissionOverwrites.cache;
    const newOverwrites = newC.permissionOverwrites.cache;

    newOverwrites.forEach(over => {
        const old = oldOverwrites.get(over.id);
        if (!old) {
            ch.send(`**Permission overwrite added** in <#${oldC.id}> for ${(over.type === 'role' ? `<@&${over.id}>` : `<@${over.id}>`)}`);
        } else if (old.allow.bitfield !== over.allow.bitfield || old.deny.bitfield !== over.deny.bitfield) {
            ch.send(`**Permission overwrite updated** in <#${oldC.id}> for ${(over.type === 'role' ? `<@&${over.id}>` : `<@${over.id}>`)}`);
        }
    });

    oldOverwrites.forEach(over => {
        if (!newOverwrites.has(over.id)) {
            ch.send(`**Permission overwrite removed** in <#${oldC.id}> for ${(over.type === 'role' ? `<@&${over.id}>` : `<@${over.id}>`)}`);
        }
    });
});

client.on('inviteCreate', invite => {
    const ch = getLogChannel(invite.guild);
    if (ch) ch.send(`**Invite created** | Code: \`${invite.code}\` by **${invite.inviter?.tag || 'Unknown'}** in ${invite.channel}`);
});

client.on('inviteDelete', invite => {
    const ch = getLogChannel(invite.guild);
    if (ch) ch.send(`**Invite deleted** | Code: \`${invite.code}\` in ${invite.channel}`);
});

client.on('webhookUpdate', async channel => {
    const ch = getLogChannel(channel.guild);
    if (!ch) return;

    let entry = (await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.WebhookCreate
    })).entries.first();
    if (entry && Date.now() - entry.createdTimestamp < 5000) {
        ch.send(`**Webhook created** in ${channel.name} by **${entry.executor.tag}**`);
        return;
    }

    entry = (await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.WebhookDelete
    })).entries.first();
    if (entry && Date.now() - entry.createdTimestamp < 5000) {
        ch.send(`**Webhook deleted** in ${channel.name} by **${entry.executor.tag}**`);
        return;
    }

    entry = (await channel.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.WebhookUpdate
    })).entries.first();
    if (entry && Date.now() - entry.createdTimestamp < 5000) {
        ch.send(`**Webhook updated** in ${channel.name} by **${entry.executor.tag}**`);
    }
});

// Handle interactions
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isButton()) return;

    if (interaction.isButton() && interaction.customId === 'enter-giveaway') {
        try {
            await interaction.reply({ content: "You've entered the giveaway!", ephemeral: true });
            console.log(`${interaction.user.tag} has entered the giveaway.`);
        } catch (error) {
            console.error("Error responding to the button interaction:", error);
        }
        return;
    }

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        // Check if the user has the authorized role before executing the command
        if (!interaction.member.roles.cache.has(command_authorized_role_id) && interaction.commandName !== "apply" && interaction.commandName !== "link" && interaction.commandName !== "break" && interaction.commandName !== "dq" && interaction.commandName !== "helps" && interaction.commandName !== "help") {
            await interaction.reply({ content: "You do not have permission to use this command.", ephemeral: true });
            return;
        }

        // Role-based command handling
        if (interaction.commandName === "say" && interaction.member.roles.cache.has(overseer_role)) {
            logCommandUsage(interaction);
            await command.execute(interaction);
        } else {
            logCommandUsage(interaction);
            await command.execute(interaction);
        }
    } catch (error) {
        console.error("Error executing command:", error);
        const errorMessage = "There was an error while executing this command!";
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: errorMessage, ephemeral: true });
        } else {
            await interaction.reply({ content: errorMessage, ephemeral: true });
        }
    }
});

const dailyExceptionsPath = path.resolve(__dirname, './logs/dailyExceptions.json');
const list = {
    'h2gg': "1235910094961639447",
    'tax3s': "730113668997709845",
    '918B': "544193087241584640",
    'zekingsg': "709253708348653568",
    "qsab": "434499473310351370",
    "Finniety": "698301954685927485",
    "gje06": "750410718070702151",
    "lamastefan": "344037004205490178",
    "oiquer": "792734531705634836",
    "EllieThomasMusic": "836205904982310942"
};
async function dailyCheck(username, discordID) {
    try {
        // Load the exceptions list
        const data = await fs.readFile(dailyExceptionsPath, 'utf-8');
        const excludedUsers = JSON.parse(data);

        // Check if the username is in the exceptions list
        if (excludedUsers.includes(username)) {
            console.log(`${username} is in the exclusions list. Skipping.`);
            return;
        }

        // Fetch player data from Hypixel API
        const response = await fetch(`https://api.hypixel.net/player?name=${username}&key=REDACTED_API_KEY`); // Redacted API key
        const playerData = await response.json();

        let latestDayKey = '';
        let totalChallenges = 0;

        // Iterate over the player data to find the latest day key
        for (const key in playerData.player.challenges) {
            if (key.startsWith('day_') && key.length === 5) {
                console.log(`For user ${username}: the value of ${key} is ${JSON.stringify(playerData.player.challenges[key])}`);
                if (latestDayKey === '' || parseInt(key.slice(4)) > parseInt(latestDayKey.slice(4))) {
                    latestDayKey = key;
                }
            }
        }

        console.log(`For user ${username}: latestDayKey is ${latestDayKey}`);

        // Sum up the values of the latest day key
        if (latestDayKey !== '') {
            const latestDayData = playerData.player.challenges[latestDayKey];
            for (const challenge in latestDayData) {
                if (latestDayData.hasOwnProperty(challenge)) {
                    console.log(`For user ${username}: adding ${latestDayData[challenge]} from challenge ${challenge}`);
                    totalChallenges += latestDayData[challenge];
                }
            }
        }

        console.log(`For user ${username}: totalChallenges is ${totalChallenges}`);

        if (totalChallenges > 9) {
            await mainWebhook.send(`${username} has met the daily quest requirement.`);
        } else {
            if (username === "h2gg") {
                await mainWebhook.send(`${username} has not met the daily quest requirement!`);
            } else {
                await mainWebhook.send(`<@${discordID}> ${username} has not met the daily quest requirement!`);
            }
        }
    } catch (error) {
        console.log("dailyCheck procedure failure, send H2GG this: " + error);
    }
}

// Log command usage
function logCommandUsage(interaction) {
    const logFilePath = path.join(__dirname, "logs/usage.log");
    const logFile = fs.createWriteStream(logFilePath, { flags: "a" });
    logFile.write(`${new Date().toLocaleString()} - ${interaction.user.tag} - ${interaction.commandName}\n`);
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

// Log in to Discord with your client's token
// client.login(token); // Redacted for public version

const mainWebhook = new WebhookClient({
    // url: 'REDACTED_WEBHOOK_URL',
});
const guildId = '479625737163243530'
async function readAndInterpretJson(filePath) {
    fs.readFile(filePath, 'utf8', async (err, data) => {
        if (err) {
            console.error(`Error reading file from disk: ${err}`);
        } else {
            try {
                let jsonData = JSON.parse(data);
                const currentUnixTime = Math.floor(Date.now() / 1000);
                const updatedData = [];

                if (typeof jsonData === 'object' && !Array.isArray(jsonData)) {
                    jsonData = Object.values(jsonData);
                }

                if (Array.isArray(jsonData)) {
                    for (const value of jsonData) {
                        const { name, userid, currentDate, time } = value;

                        if (name && userid && currentDate && time) {
                            if (/^\d+d$/.test(time)) {
                                const currentDateUnix = parseInt(currentDate, 10);
                                const timeDays = parseInt(time.replace('d', ''), 10);
                                const timeInSeconds = (timeDays - 1) * 24 * 60 * 60;
                                const isWithinTime = (currentUnixTime - currentDateUnix) <= timeInSeconds;

                                if (isWithinTime) {
                                    updatedData.push({
                                        name,
                                        currentDate,
                                        time: `${timeDays - 1}d`
                                    });
                                    console.log(`${name} is still on LOA`);
                                } else {
                                    console.log(`${name} is not on LOA`);
                                    try {
                                        await mainWebhook.send(`${name}'s LOA has ended.`);
                                        const notification = {
                                            name: "Staff LOA end",
                                            description: `${name}'s LOA has been ended.`
                                        };

                                        const response = await fetch('http://45.136.18.221:3000/api/addNotification', {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json',
                                            },
                                            body: JSON.stringify(notification),
                                        });

                                        if (response.ok) {
                                            console.log(`Notification added successfully for ${name}.`);
                                        } else {
                                            console.error(`Failed to add notification for ${name}. Status: ${response.status}`);
                                        }

                                        // Change user's nickname
                                        const guild = await client.guilds.fetch(guildId);
                                        const member = await guild.members.fetch(userid);

                                        // Remove "[LOA] " from the nickname if it exists
                                        if (member.nickname && member.nickname.startsWith('[LOA] ')) {
                                            const newNickname = member.nickname.replace('[LOA] ', '');
                                            await member.setNickname(newNickname);
                                            console.log(`Nickname changed for ${name} to indicate LOA ended.`);
                                        }
                                    } catch (error) {
                                        console.error(`Failed to process ${name}. Error: ${error}`);
                                    }
                                }
                            } else {
                                console.log(`${name} has an invalid time format and was removed`);
                            }
                        } else {
                            console.log(`An entry is missing required properties and was removed`);
                        }
                    }
                } else {
                    console.log('Unexpected data format');
                }

                fs.writeFile(filePath, JSON.stringify(updatedData, null, 2), (err) => {
                    if (err) {
                        console.error(`Error writing file to disk: ${err}`);
                    } else {
                        console.log('File successfully updated.');
                    }
                });
            } catch (err) {
                console.error(`Error parsing JSON string: ${err}`);
            }
        }
    });
}



console.log("you've successfully done something! The bot was logged in, proceeding to dailyJob awaits (auto LOA removal, dailys checks, .. and other automated jobs)")
//const filePath = path.join(__dirname, './logs/loa.json');
//readAndInterpretJson(filePath);
const dailyJob = schedule.scheduleJob('0 22 * * *', async () => {
    const filePath = path.join(__dirname, './logs/loa.json');
    readAndInterpretJson(filePath);
});
/*const checkDailysJob = schedule.scheduleJob('59 5 * * 1,2,4', async () => {
    for (const [username, discordID] of Object.entries(list)) {
        await dailyCheck(username, discordID);
    }
    console.log('Daily check completed for the specified days!');
});*/
