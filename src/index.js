/**
 * Obsidian AutoTag - Main Module
 * An intelligent auto-tagging system for Obsidian markdown files
 */

const FileScanner = require('./file_scanner');
const ContentAnalyzer = require('./content_analyzer');
const TagGenerator = require('./tag_generator');
const FileUpdater = require('./file_updater');
const ProgressManager = require('./progress_manager');

class ObsidianAutoTag {
  constructor(options = {}) {
    this.fileScanner = new FileScanner();
    this.contentAnalyzer = new ContentAnalyzer();
    this.tagGenerator = new TagGenerator();
    this.fileUpdater = new FileUpdater();
    this.progressManager = new ProgressManager();

    this.options = {
      maxContentLength: options.maxContentLength || 8000,
      supportedExtensions: options.supportedExtensions || ['.md', '.markdown'],
      tagRange: options.tagRange || '3-12个标签',
      backupSupport: options.backupSupport !== false
    };
  }

  /**
   * Auto-tag a directory of markdown files
   * @param {string} directoryPath - Path to directory
   * @returns {Promise<Object>} Processing results
   */
  async tagDirectory(directoryPath) {
    try {
      console.log(`🚀 Starting auto-tagging for directory: ${directoryPath}`);

      // Validate directory
      const validation = this._validateDirectory(directoryPath);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // Scan for files
      const files = this.fileScanner.scanDirectory(directoryPath);

      if (files.length === 0) {
        return {
          success: true,
          message: 'No markdown files found in directory',
          summary: {
            totalFiles: 0,
            processedFiles: 0,
            successfulFiles: 0,
            failedFiles: 0,
            successRate: '100%',
            elapsedTime: '0ms'
          }
        };
      }

      // Initialize progress tracking
      this.progressManager.start(files.length);

      // Process files
      const results = [];

      for (const file of files) {
        try {
          this.progressManager.setCurrentFile(file.path);

          // Analyze file content
          const analysis = this.contentAnalyzer.analyzeFile(file.path);

          // Generate tags
          const tags = await this.tagGenerator.generateTags(
            analysis.cleanContent,
            analysis.frontmatter,
            {
              authors: analysis.authors || [],
              characters: analysis.characters || []
            }
          );

          // Update file
          const updateSuccess = this.fileUpdater.updateFileTags(
            file.path,
            tags,
            analysis.frontmatter
          );

          if (updateSuccess) {
            this.progressManager.markSuccess(file.path, tags);
            results.push({
              file: file.path,
              status: 'success',
              tags: tags,
              contentLength: analysis.contentLength
            });
          } else {
            throw new Error('File update failed');
          }

        } catch (error) {
          this.progressManager.markFailure(file.path, error.message);
          results.push({
            file: file.path,
            status: 'error',
            error: error.message
          });
        }

        // Print detailed progress every 5 files
        if (this.progressManager.processedFiles % 5 === 0) {
          this.progressManager.printDetailedReport();
        }
      }

      // Generate final report
      const summary = this.progressManager.getSummary();
      this.progressManager.printSummary();

      return {
        success: true,
        message: `Processing completed: ${summary.successfulFiles}/${summary.totalFiles} files successful`,
        summary: summary,
        results: results
      };

    } catch (error) {
      console.error(`❌ Processing failed: ${error.message}`);
      return {
        success: false,
        error: error.message,
        summary: this.progressManager.getSummary()
      };
    }
  }

  /**
   * Auto-tag a single file
   * @param {string} filePath - Path to file
   * @returns {Promise<Object>} Processing results
   */
  async tagFile(filePath) {
    try {
      console.log(`📄 Processing single file: ${filePath}`);

      // Analyze file content
      const analysis = this.contentAnalyzer.analyzeFile(filePath);

      // Generate tags
      const tags = await this.tagGenerator.generateTags(
        analysis.cleanContent,
        analysis.frontmatter,
        {
          authors: analysis.authors || [],
          characters: analysis.characters || []
        }
      );

      // Update file
      const updateSuccess = this.fileUpdater.updateFileTags(
        filePath,
        tags,
        analysis.frontmatter
      );

      if (updateSuccess) {
        return {
          success: true,
          file: filePath,
          tags: tags,
          contentLength: analysis.contentLength,
          authors: analysis.authors,
          characters: analysis.characters
        };
      } else {
        throw new Error('File update failed');
      }

    } catch (error) {
      console.error(`❌ File processing failed: ${error.message}`);
      return {
        success: false,
        file: filePath,
        error: error.message
      };
    }
  }

  /**
   * Validate directory
   * @param {string} directoryPath - Directory path
   * @returns {Object} Validation result
   */
  _validateDirectory(directoryPath) {
    try {
      const fs = require('fs');
      const path = require('path');

      // Check if path exists
      if (!fs.existsSync(directoryPath)) {
        return {
          valid: false,
          error: `Directory does not exist: ${directoryPath}`
        };
      }

      // Check if it's a directory
      const stats = fs.statSync(directoryPath);
      if (!stats.isDirectory()) {
        return {
          valid: false,
          error: `Path is not a directory: ${directoryPath}`
        };
      }

      // Check if directory is readable
      try {
        fs.accessSync(directoryPath, fs.constants.R_OK);
      } catch {
        return {
          valid: false,
          error: `Directory is not readable: ${directoryPath}`
        };
      }

      return {
        valid: true,
        path: directoryPath
      };
    } catch (error) {
      return {
        valid: false,
        error: `Directory validation failed: ${error.message}`
      };
    }
  }

  /**
   * Get system information
   * @returns {Object} System info
   */
  getSystemInfo() {
    return {
      modules: {
        fileScanner: '✓ Loaded',
        contentAnalyzer: '✓ Loaded',
        tagGenerator: '✓ Loaded',
        fileUpdater: '✓ Loaded',
        progressManager: '✓ Loaded'
      },
      capabilities: {
        maxContentLength: this.options.maxContentLength,
        supportedExtensions: this.options.supportedExtensions,
        tagRange: this.options.tagRange,
        backupSupport: this.options.backupSupport
      }
    };
  }
}

module.exports = ObsidianAutoTag;