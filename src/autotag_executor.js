/**
 * 斜杠命令执行器
 * 处理 /autotag 命令
 */

const MainController = require('./main_controller');

class AutoTagExecutor {
  constructor() {
    this.mainController = new MainController();
  }

  /**
   * 执行自动标签命令
   * @param {string} directoryPath - 目录路径
   * @returns {Promise<Object>} 执行结果
   */
  async execute(directoryPath) {
    try {
      console.log('🚀 启动自动标签处理...');

      // 验证目录
      const validation = this.mainController.validateDirectory(directoryPath);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // 显示系统信息
      const systemInfo = this.mainController.getSystemInfo();
      console.log('📋 系统信息:');
      console.log(`  模块状态: ${Object.values(systemInfo.modules).join(', ')}`);
      console.log(`  支持格式: ${systemInfo.capabilities.supportedExtensions.join(', ')}`);
      console.log(`  标签范围: ${systemInfo.capabilities.tagRange}`);
      console.log(`  内容限制: ${systemInfo.capabilities.maxContentLength} 字符`);

      // 执行处理
      const result = await this.mainController.processDirectory(directoryPath);

      // 清理资源
      this.mainController.cleanup();

      return result;

    } catch (error) {
      console.error(`❌ 执行失败: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 测试功能
   * @param {string} testFilePath - 测试文件路径
   * @returns {Promise<Object>} 测试结果
   */
  async test(testFilePath) {
    try {
      console.log('🧪 执行功能测试...');

      const result = await this.mainController.testSingleFile(testFilePath);

      if (result.success) {
        console.log('✅ 测试成功');
        console.log(`   文件: ${result.file}`);
        console.log(`   内容长度: ${result.contentLength} 字符`);
        console.log(`   现有标签: ${result.existingTags.join(', ') || '无'}`);
        console.log(`   生成标签: ${result.generatedTags.join(', ')}`);
        console.log(`   合并标签: ${result.mergedTags.join(', ')}`);
      } else {
        console.log('❌ 测试失败');
        console.log(`   文件: ${result.file}`);
        console.log(`   错误: ${result.error}`);
      }

      return result;

    } catch (error) {
      console.error(`❌ 测试失败: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 获取帮助信息
   * @returns {Object} 帮助信息
   */
  getHelp() {
    return {
      usage: '/autotag [目录路径]',
      description: '自动为指定目录中的Markdown文件生成标签',
      examples: [
        '/autotag 0.Capture',
        '/autotag 1.Project/TradingAgentsCN',
        '/autotag .'  // 当前目录
      ],
      features: [
        '扫描目录中的所有Markdown文件',
        '使用Claude模型分析内容生成标签',
        '智能合并现有标签和新标签',
        '提供详细的进度反馈',
        '自动创建文件备份',
        '支持3-12个标签的动态生成'
      ],
      notes: [
        '标签格式: YAML frontmatter tags字段',
        '支持的文件格式: .md, .markdown',
        '最大内容分析长度: 8000字符',
        '自动跳过无法处理的文件'
      ]
    };
  }
}

module.exports = AutoTagExecutor;