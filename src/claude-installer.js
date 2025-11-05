/**
 * Claude Code 斜杠命令安装器
 * 将 obsidian-autotag 安装为 Claude Code 斜杠命令
 */

const fs = require('fs');
const path = require('path');

class ClaudeInstaller {
  constructor() {
    this.claudeDir = '.claude';
    this.commandsDir = path.join(this.claudeDir, 'commands');
    this.autotagDir = path.join(this.claudeDir, 'autotag');
  }

  /**
   * 安装斜杠命令
   */
  install() {
    try {
      console.log('🚀 开始安装 Claude Code 斜杠命令...');

      // 创建必要的目录
      this._createDirectories();

      // 创建斜杠命令定义
      this._createSlashCommand();

      // 复制模块文件
      this._copyModules();

      console.log('✅ Claude Code 斜杠命令安装完成！');
      console.log('📖 使用方法:');
      console.log('   /autotag [目录路径]');
      console.log('   /autotag 0.Capture');
      console.log('   /autotag .');

    } catch (error) {
      console.error('❌ 安装失败:', error.message);
      process.exit(1);
    }
  }

  /**
   * 创建必要的目录
   */
  _createDirectories() {
    const directories = [
      this.claudeDir,
      this.commandsDir,
      this.autotagDir
    ];

    for (const dir of directories) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 创建目录: ${dir}`);
      }
    }
  }

  /**
   * 创建斜杠命令定义
   */
  _createSlashCommand() {
    const commandFile = path.join(this.commandsDir, 'autotag.md');
    const commandContent = `---
allowed-tools: Read, Write, Edit, Bash, TodoWrite
argument-hint: [directory-path]
description: 自动为指定目录中的Markdown文件生成标签
---

# AutoTag Command

自动为指定目录中的Markdown文件生成标签

## 使用方法

\`\`\`bash
/autotag [目录路径]
\`\`\`

## 功能说明

- 扫描指定目录中的所有Markdown文件
- 使用Claude模型分析文件内容
- 生成3-12个相关标签
- 更新文件的YAML frontmatter中的tags字段
- 提供进度反馈和错误处理

## 处理流程

1. 验证目录路径是否存在
2. 扫描目录中的Markdown文件
3. 逐个分析文件内容
4. 使用Claude模型生成标签
5. 更新文件的YAML frontmatter
6. 提供处理进度和结果报告

## 示例

\`\`\`bash
/autotag 0.Capture
/autotag 1.Project/TradingAgentsCN
\`\`\`

## 技术规格

- 标签格式：YAML frontmatter \`tags: [tag1, tag2, tag3]\`
- 标签数量：3-12个（根据内容复杂度智能调整）
- 标签分类：动态生成 + 预定义分类
- 错误处理：完善的错误捕获和用户反馈

## 执行命令

现在执行自动标签处理：

\`\`\`javascript
const AutoTagExecutor = require('./.claude/autotag/autotag_executor');
const executor = new AutoTagExecutor();

// 执行自动标签处理
const result = await executor.execute('$ARGUMENTS');

if (result.success) {
  console.log('✅ 处理完成:', result.message);
  console.log('📊 摘要:', result.summary);
} else {
  console.log('❌ 处理失败:', result.error);
}
\`\`\``;

    fs.writeFileSync(commandFile, commandContent);
    console.log(`📝 创建斜杠命令: ${commandFile}`);
  }

  /**
   * 复制模块文件
   */
  _copyModules() {
    const modules = [
      'file_scanner.js',
      'content_analyzer.js',
      'tag_generator.js',
      'file_updater.js',
      'progress_manager.js',
      'main_controller.js',
      'autotag_executor.js'
    ];

    for (const module of modules) {
      const sourcePath = path.join('src', module);
      const targetPath = path.join(this.autotagDir, module);

      if (fs.existsSync(sourcePath)) {
        const content = fs.readFileSync(sourcePath, 'utf8');
        fs.writeFileSync(targetPath, content);
        console.log(`📄 复制模块: ${module}`);
      } else {
        console.warn(`⚠️  模块不存在: ${sourcePath}`);
      }
    }
  }

  /**
   * 卸载斜杠命令
   */
  uninstall() {
    try {
      console.log('🗑️  开始卸载 Claude Code 斜杠命令...');

      // 删除斜杠命令定义
      const commandFile = path.join(this.commandsDir, 'autotag.md');
      if (fs.existsSync(commandFile)) {
        fs.unlinkSync(commandFile);
        console.log(`📝 删除斜杠命令: ${commandFile}`);
      }

      // 删除模块目录
      if (fs.existsSync(this.autotagDir)) {
        fs.rmSync(this.autotagDir, { recursive: true, force: true });
        console.log(`📁 删除模块目录: ${this.autotagDir}`);
      }

      console.log('✅ Claude Code 斜杠命令卸载完成！');

    } catch (error) {
      console.error('❌ 卸载失败:', error.message);
      process.exit(1);
    }
  }
}

// 如果直接运行此文件
if (require.main === module) {
  const installer = new ClaudeInstaller();

  const command = process.argv[2];
  if (command === 'uninstall') {
    installer.uninstall();
  } else {
    installer.install();
  }
}

module.exports = ClaudeInstaller;