#!/usr/bin/env node

/**
 * Obsidian AutoTag CLI
 * Command-line interface for the Obsidian AutoTag system
 */

const ObsidianAutoTag = require('./index');

class CLI {
  constructor() {
    this.autoTag = new ObsidianAutoTag();
  }

  /**
   * Parse command line arguments
   * @returns {Object} Parsed arguments
   */
  parseArguments() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
      this.showHelp();
      process.exit(1);
    }

    const command = args[0];
    const path = args[1];

    return { command, path };
  }

  /**
   * Show help information
   */
  showHelp() {
    console.log(`
🤖 Obsidian AutoTag - Intelligent Auto-Tagging System

Usage:
  obsidian-autotag <directory>    Auto-tag all markdown files in directory
  obsidian-autotag <file>         Auto-tag a single markdown file
  obsidian-autotag --help         Show this help message
  obsidian-autotag --version      Show version information

Examples:
  obsidian-autotag ./notes        Tag all markdown files in ./notes directory
  obsidian-autotag note.md        Tag single file note.md
  obsidian-autotag .              Tag all markdown files in current directory

Features:
  • Intelligent tag generation using AI
  • Author and character name extraction
  • Smart tag merging and deduplication
  • Progress tracking and detailed reporting
  • Automatic backup creation
  • Support for both directories and single files

Supported File Types:
  • .md
  • .markdown

For more information, visit: https://github.com/yourusername/obsidian-autotag
    `);
  }

  /**
   * Show version information
   */
  showVersion() {
    const packageJson = require('../package.json');
    console.log(`Obsidian AutoTag v${packageJson.version}`);
  }

  /**
   * Run CLI
   */
  async run() {
    const { command, path } = this.parseArguments();

    // Handle special commands
    if (command === '--help' || command === '-h') {
      this.showHelp();
      return;
    }

    if (command === '--version' || command === '-v') {
      this.showVersion();
      return;
    }

    // Validate path
    if (!path) {
      console.error('❌ Error: Please provide a directory or file path');
      this.showHelp();
      process.exit(1);
    }

    try {
      // Show system information
      const systemInfo = this.autoTag.getSystemInfo();
      console.log('🚀 Starting Obsidian AutoTag...');
      console.log('📋 System Information:');
      console.log(`   Module Status: ${Object.values(systemInfo.modules).join(', ')}`);
      console.log(`   Supported Formats: ${systemInfo.capabilities.supportedExtensions.join(', ')}`);
      console.log(`   Tag Range: ${systemInfo.capabilities.tagRange}`);
      console.log(`   Content Limit: ${systemInfo.capabilities.maxContentLength} characters`);
      console.log(`   Backup Support: ${systemInfo.capabilities.backupSupport ? 'Yes' : 'No'}`);

      // Determine if path is directory or file
      const fs = require('fs');
      const stats = fs.statSync(path);

      let result;
      if (stats.isDirectory()) {
        console.log(`\n📁 Processing directory: ${path}`);
        result = await this.autoTag.tagDirectory(path);
      } else if (stats.isFile()) {
        console.log(`\n📄 Processing file: ${path}`);
        result = await this.autoTag.tagFile(path);
      } else {
        console.error(`❌ Error: Path is neither a file nor directory: ${path}`);
        process.exit(1);
      }

      // Handle result
      if (result.success) {
        console.log(`\n✅ ${result.message}`);

        if (result.summary) {
          console.log(`📊 Summary: ${result.summary.successfulFiles}/${result.summary.totalFiles} files successful`);
        }

        if (result.tags) {
          console.log(`🏷️ Generated tags: ${result.tags.join(', ')}`);
        }

        process.exit(0);
      } else {
        console.error(`❌ Error: ${result.error}`);
        process.exit(1);
      }

    } catch (error) {
      console.error(`❌ Fatal error: ${error.message}`);
      process.exit(1);
    }
  }
}

// Run CLI if this file is executed directly
if (require.main === module) {
  const cli = new CLI();
  cli.run().catch(error => {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  });
}

module.exports = CLI;