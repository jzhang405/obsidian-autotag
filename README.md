# Obsidian AutoTag

🤖 An intelligent auto-tagging system for Obsidian markdown files using Claude code

[![npm version](https://img.shields.io/npm/v/obsidian-autotag.svg)](https://www.npmjs.com/package/obsidian-autotag)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)](https://nodejs.org/)

## ✨ Features

- **🤖 AI-Powered Tagging**: Uses Claude AI to intelligently analyze content and generate relevant tags
- **👤 Author & Character Extraction**: Automatically extracts author names and mentioned characters from content
- **🏷️ Smart Tag Management**: Intelligent tag merging, deduplication, and count optimization
- **📊 Progress Tracking**: Real-time progress reporting with detailed statistics
- **💾 Automatic Backups**: Creates backups before modifying files
- **🌐 Multi-Language Support**: Handles both Chinese and English content seamlessly
- **⚡ Fast Processing**: Optimized for large directories with thousands of files

## 🚀 Quick Start

### Installation

**As CLI Tool:**
```bash
npm install -g obsidian-autotag
```

**As Claude Code Slash Command:**
```bash
# Install globally
npm install -g obsidian-autotag

# Install as Claude Code slash command
cd /path/to/your/obsidian/vault
npm run install-claude
```

### Usage

**CLI Usage:**
```bash
# Tag a directory
obsidian-autotag ./my-notes

# Tag a single file
obsidian-autotag my-note.md

# Tag current directory
obsidian-autotag .
```

**Claude Code Slash Command:**
```bash
/autotag [directory-path]

# Examples
/autotag 0.Capture
/autotag 1.Project/TradingAgentsCN
/autotag .  # Current directory
```

## 📖 Detailed Usage

### Command Line Interface

```bash
# Show help
obsidian-autotag --help

# Show version
obsidian-autotag --version

# Tag specific directory
obsidian-autotag /path/to/your/obsidian/vault

# Tag specific file
obsidian-autotag /path/to/your/note.md
```

### Claude Code Slash Command

After installing as a Claude Code slash command, you can use it directly within Claude Code:

```bash
# Basic usage
/autotag [directory-path]

# Examples
/autotag 0.Capture
/autotag 1.Project/TradingAgentsCN
/autotag .  # Current directory

# With specific paths
/autotag /absolute/path/to/vault
/autotag relative/path/to/notes
```

**Installation Scripts:**
```bash
# Install slash command
npm run install-claude

# Uninstall slash command
npm run uninstall-claude
```

**Features of Claude Code Version:**
- Seamless integration with Claude Code
- Real-time progress tracking
- Interactive error handling
- Direct access to Claude AI for tag generation
- Automatic file backups
- Smart tag comparison and merging

### Programmatic Usage

```javascript
const ObsidianAutoTag = require('obsidian-autotag');

// Initialize
const autoTag = new ObsidianAutoTag();

// Tag a directory
const result = await autoTag.tagDirectory('./my-notes');

// Tag a single file
const result = await autoTag.tagFile('./my-note.md');

// Get system information
const systemInfo = autoTag.getSystemInfo();
```

## 🎯 How It Works

### 1. **Content Analysis**
- Extracts and cleans markdown content
- Parses YAML frontmatter
- Identifies authors and mentioned characters
- Prepares content for AI analysis

### 2. **AI Tag Generation**
- Uses Claude AI to analyze content
- Generates 3-12 relevant tags based on content
- Considers themes, technologies, applications, and people
- Optimizes Chinese-English tag ratio

### 3. **Smart Tag Merging**
- Merges existing tags with new tags
- Intelligent tag count comparison
- Preserves existing tags when appropriate
- Limits total tags to reasonable numbers

### 4. **File Updates**
- Updates YAML frontmatter with new tags
- Creates automatic backups
- Maintains file structure and formatting

## 🏷️ Tag Generation Principles

### Tag Types
- **Theme Tags**: Core content themes (AI, Programming, Learning)
- **Technical Tags**: Specific technologies (JavaScript, React, Docker)
- **Application Tags**: Use cases (Web Development, Data Analysis)
- **Type Tags**: Content format (Tutorial, Case Study, Best Practices)
- **People Tags**: Authors and mentioned individuals

### Tag Count Optimization
- **Short content** (<100 words): 3-5 tags
- **Medium content** (100-500 words): 5-8 tags
- **Long content** (500-1000 words): 7-10 tags
- **Very long content** (>1000 words): 9-12 tags

## 🔧 Configuration

### Options

```javascript
const autoTag = new ObsidianAutoTag({
  maxContentLength: 8000,      // Maximum content length for analysis
  supportedExtensions: ['.md', '.markdown'], // File extensions to process
  tagRange: '3-12个标签',       // Tag range description
  backupSupport: true          // Enable automatic backups
});
```

### Supported File Types
- `.md` - Markdown files
- `.markdown` - Markdown files

## 📊 Output Example

```
🚀 Starting Obsidian AutoTag...
📋 System Information:
   Module Status: ✓ Loaded, ✓ Loaded, ✓ Loaded, ✓ Loaded, ✓ Loaded
   Supported Formats: .md, .markdown
   Tag Range: 3-12个标签
   Content Limit: 8000 characters
   Backup Support: Yes

📁 Processing directory: ./my-notes
📊 Processing 15 files...

👤 Extracted authors: John_Smith
🎭 Extracted characters: Elon_Musk, Jeff_Bezos
🏷️ Generated tags: AI, 人工智能, 机器学习, 教程, 技术

🎉 Processing Complete!
==================================================
📊 Summary:
   Total Files: 15
   Successful: 14
   Failed: 1
   Success Rate: 93%
   Elapsed Time: 45s
   Processing Speed: 0.3 files/s
==================================================
```

## 🔍 Advanced Features

### Author Extraction
- Extracts from frontmatter (`author`, `authors`, `creator`, `writer`, `by`)
- Identifies author patterns in content
- Supports both Chinese and English names

### Character Recognition
- Identifies mentioned people in content
- Supports Chinese (2-3 characters) and English (full names) formats
- Smart filtering of non-person names

### Smart Tag Comparison
- Compares existing vs. generated tag counts
- Preserves existing tags when they outnumber generated tags
- Intelligent merging when appropriate

## 🛠️ Development

### Setup

```bash
# Clone repository
git clone https://github.com/yourusername/obsidian-autotag.git
cd obsidian-autotag

# Install dependencies
npm install

# Run tests
npm test

# Build (if needed)
npm run build

# Test Claude Code slash command
npm run install-claude
node src/test_claude_command.js
```

### Project Structure

```
obsidian-autotag/
├── src/
│   ├── index.js          # Main module
│   ├── cli.js            # Command-line interface
│   ├── file_scanner.js   # File scanning
│   ├── content_analyzer.js # Content analysis
│   ├── tag_generator.js  # AI tag generation
│   ├── file_updater.js   # File updates
│   ├── progress_manager.js # Progress tracking
│   ├── main_controller.js # Main controller
│   ├── autotag_executor.js # Claude Code executor
│   └── claude-installer.js # Claude Code installer
├── package.json          # Package configuration
├── README.md            # Documentation
└── LICENSE              # License file
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with ❤️ for the Obsidian community
- Powered by Claude AI for intelligent tag generation
- Inspired by modern knowledge management practices
- Integrated with Claude Code for seamless slash command experience

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/obsidian-autotag/issues)
- **Documentation**: [GitHub Wiki](https://github.com/yourusername/obsidian-autotag/wiki)
- **Email**: your.email@example.com

---

**Made with ❤️ for the Obsidian community**

If you find this project helpful, please consider giving it a ⭐ on GitHub!