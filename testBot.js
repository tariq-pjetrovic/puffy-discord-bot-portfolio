const path = require("path");
const { Client, Collection, Events, GatewayIntentBits, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require("discord.js");
const { testToken, overseer_role, giveawayForum } = require("./config.json");
const fs = require("fs");

// Initialize the client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// Create a collection for commands
client.commands = new Collection();

// Load commands from the commands folder
const foldersPath = path.join(__dirname, "commands");
const commandFolders = fs.readdirSync(foldersPath);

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

// Log bot readiness
client.once(Events.ClientReady, readyClient => {
    client.user.setActivity("Puffy Guild");
    console.log(`Logged in as ${client.user.tag}`);
});

// Message logging and command handling
client.on(Events.MessageCreate, message => {
    try {
        const logFilePath = path.join(__dirname, `ChatLogs/${message.channel.name}.txt`);
        if (!fs.existsSync(logFilePath)) {
            fs.writeFileSync(logFilePath, '');
        }
        const logFile = fs.createWriteStream(logFilePath, { flags: "a" });
        logFile.write(`${new Date().toLocaleString()} - ${message.author.tag} - ${message.content}\n`);

        if (message.content.includes("everyone") || message.content.includes("@")) {
            return;
        }

        // Uncomment this block if you want to enable the custom "I am" response feature
        /*
        const words = message.content.split(" ");
        const indexI = words.indexOf("I");
        const indexAm = words.indexOf("am");
        if (indexI < indexAm && indexI !== -1 && indexAm !== -1) {
            const wordAfterAm = words[indexAm + 1];
            if (wordAfterAm !== undefined) {
                message.reply(`Hi ${wordAfterAm}, I am Puffy Guild Bot!`);
            }
        }
        */
    } catch (error) {
        console.error("A message was not saved:", error);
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
client.login(testToken);
