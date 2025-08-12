const { SlashCommandBuilder } = require('@discordjs/builders');
const { api_key, goonRoleID, muscleRoleID, swagRoleID } = require('../../config.json');
const fetch = require('node-fetch');
const fs = require('fs');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('link')
        .setDescription('Gives you your in game roles, and daily GEXP')
        .addStringOption(option => 
            option.setName('ign')
                .setDescription('In-Game Name')
                .setRequired(true)),
    async execute(interaction) {
        const ign = interaction.options.getString('ign');
        let respose = await fetch(`https://api.mojang.com/users/profiles/minecraft/${ign}`);
        if(!respose.ok) return interaction.reply({ content: 'Invalid IGN', ephemeral: true });
        const ignData = await respose.json();
        const ignUUID = ignData.id;
        
        const playerResponse = await fetch(`https://api.hypixel.net/player?key=${api_key}&uuid=${ignUUID}`);
        const playerData = await playerResponse.json();
        console.log(playerData);
        const discordUsername = playerData.player.socialMedia.links.DISCORD;
        console.log(discordUsername);
        
        if(!discordUsername) return interaction.reply({ content: 'Your Discord is not linked', ephemeral: true });
        
        const member = interaction.guild.members.cache.find(member => member.user.username.toLowerCase() === discordUsername.toLowerCase());
        if(!member) return interaction.reply({ content: 'Your linked Discord is not the same as your current one', ephemeral: true });
        

        const guildResponse = await fetch(`https://api.hypixel.net/guild?key=${api_key}&name=Puffy`);
        const guildData = await guildResponse.json();
        const guild = guildData.guild.members.find(member => member.uuid === ignUUID);
        
        if(!guild) return interaction.reply({ content: 'You are not in the guild', ephemeral: true });

        if(guild.rank === "Muscle"){
            member.roles.add(muscleRoleID);
        }else if(guild.rank === "SWAG"){
            member.roles.add(swagRoleID);
        }else if(guild.rank === "Goon"){
            member.roles.add(goonRoleID);
        }
        console.log(guild)
        const dailyGEXP = guild.expHistory[Object.keys(guild.expHistory)[0]];

        member.setNickname(`${ign}`);

        const linkedUsers = require('../../logs/linkedUsers.json');
        linkedUsers[member.user.id] = {
            ign: ign,
            ignUUID: ignUUID,
            discordID: member.user.id,
            discordUsername: discordUsername
        }
        return interaction.reply({ content: 'Successfully Linked!', ephemeral: true });
    },
};