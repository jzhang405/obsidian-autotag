/**
 * Demo script for Obsidian AutoTag
 */

const ObsidianAutoTag = require('./index');

async function runDemo() {
  console.log('🎭 Obsidian AutoTag Demo\n');

  const autoTag = new ObsidianAutoTag();

  // Show system information
  console.log('🚀 System Information:');
  const systemInfo = autoTag.getSystemInfo();
  console.log('   Modules:', Object.values(systemInfo.modules).join(', '));
  console.log('   Supported Formats:', systemInfo.capabilities.supportedExtensions.join(', '));
  console.log('   Tag Range:', systemInfo.capabilities.tagRange);
  console.log('   Content Limit:', systemInfo.capabilities.maxContentLength, 'characters');
  console.log('   Backup Support:', systemInfo.capabilities.backupSupport ? 'Yes' : 'No');

  // Create demo files
  console.log('\n📄 Creating Demo Files...');
  const fs = require('fs');

  const demoFiles = [
    {
      name: 'demo_ai.md',
      content: `---
title: AI and Machine Learning Overview
author: Dr. Zhang Wei
---

# AI and Machine Learning Overview

This document provides an overview of artificial intelligence and machine learning technologies.

## Key Technologies

- **Machine Learning**: Algorithms that learn from data
- **Deep Learning**: Neural networks with multiple layers
- **Natural Language Processing**: Understanding human language

## Influential Figures

- Andrew Ng - Machine learning pioneer
- Yann LeCun - Deep learning researcher
- Fei-Fei Li - Computer vision expert

## Applications

AI is transforming industries through applications in healthcare, finance, and autonomous systems.`
    },
    {
      name: 'demo_programming.md',
      content: `---
title: Modern Web Development
author: Li Ming
---

# Modern Web Development

Exploring the latest trends and technologies in web development.

## Frontend Technologies

- React - Component-based UI library
- Vue.js - Progressive JavaScript framework
- TypeScript - Typed JavaScript superset

## Backend Technologies

- Node.js - JavaScript runtime
- Python - Versatile programming language
- Docker - Containerization platform

## Development Tools

- Git - Version control system
- VS Code - Code editor
- Webpack - Module bundler`
    },
    {
      name: 'demo_personal.md',
      content: `---
title: Personal Knowledge Management
authors: [Wang Fang, Chen Li]
---

# Personal Knowledge Management

Strategies and tools for effective personal knowledge management.

## Core Concepts

- **Second Brain**: Externalizing your thoughts
- **Zettelkasten**: Note-taking methodology
- **PARA Method**: Organizing information by projects, areas, resources, and archives

## Recommended Tools

- Obsidian - Knowledge base software
- Notion - All-in-one workspace
- Roam Research - Networked thought tool

## Best Practices

Regular review, consistent tagging, and linking related concepts are key to effective knowledge management.`
    }
  ];

  // Create demo directory
  const demoDir = 'demo_notes';
  if (!fs.existsSync(demoDir)) {
    fs.mkdirSync(demoDir);
  }

  // Write demo files
  for (const file of demoFiles) {
    const filePath = `${demoDir}/${file.name}`;
    fs.writeFileSync(filePath, file.content);
    console.log(`   Created: ${filePath}`);
  }

  console.log('\n🏷️ Starting Auto-Tagging Demo...');

  // Process the demo directory
  const result = await autoTag.tagDirectory(demoDir);

  if (result.success) {
    console.log('\n✅ Demo Completed Successfully!');
    console.log('📊 Summary:', result.message);

    if (result.results) {
      console.log('\n📋 File Results:');
      result.results.forEach((fileResult, index) => {
        console.log(`\n   ${index + 1}. ${fileResult.file}`);
        console.log(`      Status: ${fileResult.status}`);
        if (fileResult.status === 'success') {
          console.log(`      Tags: ${fileResult.tags?.join(', ') || 'None'}`);
          console.log(`      Content Length: ${fileResult.contentLength} characters`);
        } else {
          console.log(`      Error: ${fileResult.error}`);
        }
      });
    }

    console.log('\n🎯 Demo Files Processed:');
    console.log('   • demo_ai.md - AI and machine learning content');
    console.log('   • demo_programming.md - Web development technologies');
    console.log('   • demo_personal.md - Knowledge management strategies');

    console.log('\n💡 What Happened:');
    console.log('   1. Files were scanned and analyzed');
    console.log('   2. Authors and characters were extracted');
    console.log('   3. AI generated relevant tags for each file');
    console.log('   4. Files were updated with new tags');
    console.log('   5. Backups were created automatically');

    console.log('\n🔍 Check the demo_notes directory to see the updated files!');

  } else {
    console.log('\n❌ Demo Failed:', result.error);
  }

  console.log('\n🎉 Demo Complete!');
  console.log('\n📚 Next Steps:');
  console.log('   • Try it on your own Obsidian vault: obsidian-autotag ./your-vault');
  console.log('   • Read the documentation: https://github.com/yourusername/obsidian-autotag');
  console.log('   • Report issues: https://github.com/yourusername/obsidian-autotag/issues');
}

// Run demo if this file is executed directly
if (require.main === module) {
  runDemo().catch(error => {
    console.error('❌ Demo execution failed:', error);
    process.exit(1);
  });
}

module.exports = { runDemo };