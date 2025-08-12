const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const puppeteer = require('puppeteer');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('25check')
    .setDescription('Try it and see!')
    .addStringOption(option =>
      option
        .setName('ign')
        .setDescription('The player IGN')
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const name = interaction.options.getString('ign');
      await interaction.reply({ content: 'Taking screenshot...', ephemeral: true });

      const browser = await puppeteer.launch({
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    
      const page = await browser.newPage();
      await page.goto(`https://25karma.xyz/player/${name}`, {
        waitUntil: 'networkidle2', // Ensures the page is fully loaded
      });

      // Wait for 2 seconds before taking the screenshot
      await new Promise(resolve => setTimeout(resolve, 2000));

      const screenshot = await page.screenshot();
      await browser.close();

      const attachment = new AttachmentBuilder(screenshot, { name: 'screenshot.png' });
      await interaction.followUp({ files: [attachment], ephemeral: false });
    } catch (error) {
      console.error('Error:', error);
      await interaction.followUp({ content: 'There was an error trying to take a screenshot.', ephemeral: true });
    }
  },
};
