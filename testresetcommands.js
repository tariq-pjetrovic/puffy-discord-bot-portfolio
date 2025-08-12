const { REST, Routes } = require("discord.js");
const { testClientId, testGuildId, testToken } = require("./config.json");
const fs = require("node:fs");
const path = require("node:path");

// Construct and prepare an instance of the REST module
const rest = new REST().setToken(testToken);
rest.put(Routes.applicationCommands(testClientId), { body: [] })
	.then(() => console.log('Successfully deleted all application commands.'))
	.catch(console.error);
