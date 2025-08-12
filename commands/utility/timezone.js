const { SlashCommandBuilder, EmbedBuilder, Embed } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
  .setName("timezone")
  .setDescription("Convert from one timezone to another")
  .addStringOption((option) => option.setName("to").setDescription("The timezone to convert to").setRequired(true).addChoices
  (
    {
      "name": "Samoa Standard Time",
      "value": "Pacific/Samoa"
    },
    {
      "name": "Hawaii-Aleutian Standard Time",
      "value": "Pacific/Honolulu"
    },
    {
      "name": "Alaska Standard Time",
      "value": "America/Anchorage"
    },
    {
      "name": "Pacific Standard Time",
      "value": "America/Los_Angeles"
    },
    {
      "name": "Mountain Standard Time",
      "value": "America/Denver"
    },
    {
      "name": "Central Standard Time",
      "value": "America/Chicago"
    },
    {
      "name": "Eastern Standard Time",
      "value": "America/New_York"
    },
    {
      "name": "Atlantic Standard Time",
      "value": "America/Halifax"
    },
    {
      "name": "Newfoundland Standard Time",
      "value": "America/St_Johns"
    },
    {
      "name": "Greenwich Mean Time",
      "value": "GMT"
    },
    {
      "name": "Central European Time",
      "value": "CET"
    },
    {
      "name": "Eastern European Time",
      "value": "EET"
    },
    {
      "name": "Moscow Standard Time",
      "value": "Europe/Moscow"
    },
    {
      "name": "Indian Standard Time",
      "value": "Asia/Kolkata"
    },
    {
      "name": "China Standard Time",
      "value": "Asia/Shanghai"
    },
    {
      "name": "Japan Standard Time",
      "value": "Asia/Tokyo"
    },
    {
      "name": "Australian Eastern Standard Time",
      "value": "Australia/Sydney"
    }
  )),
  async execute (interaction) {
    await interaction.deferReply({ephemeral: true});

    const { options } = interaction;
    const timezone = options.getString("to");

    const utcDate = new Date();
    const locale = "en-US";

    const localDate = utcDate.toLocaleString(locale, { timeZone: timezone });

    const response = new EmbedBuilder()
    .setColor('Blurple')
    .setDescription(`The current time in ${timezone} is ${localDate}`)
    await interaction.editReply({embeds: [response]});
  }
}