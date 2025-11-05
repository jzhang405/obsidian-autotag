/**
 * 主控制器模块
 * 协调各个模块的工作流程
 */

const FileScanner = require('./file_scanner');
const ContentAnalyzer = require('./content_analyzer');
const TagGenerator = require('./tag_generator');
const FileUpdater = require('./file_updater');
const ProgressManager = require('./progress_manager');

class MainController {
  constructor() {
    this.fileScanner = new FileScanner();
    this.contentAnalyzer = new ContentAnalyzer();
    this.tagGenerator = new TagGenerator();
    this.fileUpdater = new FileUpdater();
    this.progressManager = new ProgressManager();

    this.modules = {
      fileScanner: this.fileScanner,
      contentAnalyzer: this.contentAnalyzer,
      tagGenerator: this.tagGenerator,
      fileUpdater: this.fileUpdater,
      progressManager: this.progressManager
    };
  }

  /**
   * 验证目录
   * @param {string} directoryPath - 目录路径
   * @returns {Object} 验证结果
   */
  validateDirectory(directoryPath) {
    return this.fileScanner.validateDirectory(directoryPath);
  }

  /**
   * 获取系统信息
   * @returns {Object} 系统信息
   */
  getSystemInfo() {
    const moduleStatus = {};
    for (const [name, module] of Object.entries(this.modules)) {
      moduleStatus[name] = module ? '✓ 已加载' : '✗ 未加载';
    }

    return {
      modules: moduleStatus,
      capabilities: {
        maxContentLength: this.contentAnalyzer.maxContentLength,
        supportedExtensions: this.fileScanner.supportedExtensions,
        tagRange: '3-12个标签',
        backupSupport: true
      }
    };
  }

  /**
   * 处理目录
   * @param {string} directoryPath - 目录路径
   * @returns {Promise<Object>} 处理结果
   */
  async processDirectory(directoryPath) {
    try {
      // 扫描文件
      const files = this.fileScanner.scanDirectory(directoryPath);

      if (files.length === 0) {
        return {
          success: false,
          error: '目录中没有找到可处理的文件'
        };
      }

      console.log(`📊 处理 ${files.length} 个文件...`);

      // 初始化进度管理器
      this.progressManager.initialize(files.length);

      const results = [];
      let successCount = 0;
      let failCount = 0;

      // 处理每个文件
      for (const file of files) {
        try {
          const result = await this.processFile(file);
          results.push(result);

          if (result.status === 'success') {
            successCount++;
          } else {
            failCount++;
          }

          // 更新进度
          this.progressManager.updateProgress();

        } catch (error) {
          console.error(`❌ 处理文件失败: ${file} - ${error.message}`);
          results.push({
            file,
            status: 'error',
            error: error.message
          });
          failCount++;
        }
      }

      // 完成进度
      this.progressManager.complete();

      const successRate = Math.round((successCount / files.length) * 100);

      return {
        success: true,
        message: `处理完成: ${successCount} 成功, ${failCount} 失败`,
        summary: {
          totalFiles: files.length,
          successful: successCount,
          failed: failCount,
          successRate: `${successRate}%`,
          elapsedTime: this.progressManager.getElapsedTime()
        },
        results
      };

    } catch (error) {
      console.error(`❌ 处理目录失败: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 处理单个文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<Object>} 处理结果
   */
  async processFile(filePath) {
    try {
      // 分析文件内容
      const analysisResult = this.contentAnalyzer.analyzeFile(filePath);

      // 生成标签
      const tags = await this.tagGenerator.generateTags(
        analysisResult.cleanContent,
        analysisResult.authors,
        analysisResult.characters
      );

      // 更新文件
      const updateResult = this.fileUpdater.updateFile(
        filePath,
        analysisResult.frontmatter,
        tags
      );

      return {
        file: filePath,
        status: 'success',
        contentLength: analysisResult.contentLength,
        authors: analysisResult.authors,
        characters: analysisResult.characters,
        tags,
        backupPath: updateResult.backupPath
      };

    } catch (error) {
      return {
        file: filePath,
        status: 'error',
        error: error.message
      };
    }
  }

  /**
   * 测试单个文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<Object>} 测试结果
   */
  async testSingleFile(filePath) {
    try {
      console.log(`🧪 测试处理单个文件: ${filePath}`);

      // 分析文件内容
      const analysisResult = this.contentAnalyzer.analyzeFile(filePath);

      // 生成标签
      const generatedTags = await this.tagGenerator.generateTags(
        analysisResult.cleanContent,
        analysisResult.authors,
        analysisResult.characters
      );

      // 获取现有标签
      const existingTags = analysisResult.frontmatter.tags || [];

      // 模拟标签合并
      const mergedTags = this.fileUpdater._mergeTags(existingTags, generatedTags);

      return {
        success: true,
        file: filePath,
        contentLength: analysisResult.contentLength,
        existingTags,
        generatedTags,
        mergedTags
      };

    } catch (error) {
      return {
        success: false,
        file: filePath,
        error: error.message
      };
    }
  }

  /**
   * 清理资源
   */
  cleanup() {
    // 清理各个模块的资源
    for (const module of Object.values(this.modules)) {
      if (module && typeof module.cleanup === 'function') {
        module.cleanup();
      }
    }
  }
}

module.exports = MainController;