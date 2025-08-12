const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ComponentType,
    Events,
} = require("discord.js");
const fs = require("fs").promises;
const path = require("path");
const { api_key, poachChannel } = require("../../config.json");

const dailyExceptionsPath = path.resolve(__dirname, "../../logs/dailyExceptions.json");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("daily-message-remove")
        .setDescription("Remove a user from the daily reminders list.")
        .addStringOption(option =>
            option
                .setName("user")
                .setDescription("The user to remove from the daily reminders list.")
                .setRequired(true)
        ),
        async execute(interaction) {
            try {
                console.log("Executing daily-message-remove command");
        
                // Load the existing list from the JSON file
                const data = await fs.readFile(dailyExceptionsPath, "utf-8");
                console.log("Read dailyExceptions.json:", data);
        
                const dailyExceptions = JSON.parse(data);
                console.log("Parsed dailyExceptions:", dailyExceptions);
        
                // Get the user to remove from the command's options
                const userToRemove = interaction.options.getString("user");
                console.log("User to remove:", userToRemove);
        
                // Check if the user is in the list
                if (!dailyExceptions.includes(userToRemove)) {
                    console.log(`User "${userToRemove}" not found in the list.`);
                    return interaction.reply({ content: `User "${userToRemove}" is not on the daily reminders list.`, ephemeral: true });
                }
        
                // Remove the user from the list
                const updatedExceptions = dailyExceptions.filter(id => id !== userToRemove);
                console.log("Updated exceptions list:", updatedExceptions);
        
                // Save the updated list back to the JSON file
                await fs.writeFile(dailyExceptionsPath, JSON.stringify(updatedExceptions, null, 2), "utf-8");
                console.log("Updated dailyExceptions.json");
        
                // Notify the user
                await interaction.reply({ content: `User "${userToRemove}" has been removed from the daily reminders list.`, ephemeral: true });
            } catch (error) {
                console.error("Error in daily-message-remove command:", error);
                await interaction.reply({ content: "There was an error while processing your request.", ephemeral: true });
            }
        }
        
};
