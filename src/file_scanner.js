/**
 * File Scanner Module
 * Scans directories for markdown files
 */

const fs = require('fs');
const path = require('path');

class FileScanner {
  constructor() {
    this.supportedExtensions = ['.md', '.markdown'];
  }

  /**
   * Scan directory for markdown files
   * @param {string} directoryPath - Directory path
   * @returns {Array} Array of file objects
   */
  scanDirectory(directoryPath) {
    try {
      const files = [];
      this._scanDirectoryRecursive(directoryPath, files);

      console.log(`📁 Found ${files.length} markdown files in ${directoryPath}`);
      return files;
    } catch (error) {
      throw new Error(`Directory scanning failed: ${error.message}`);
    }
  }

  /**
   * Recursively scan directory
   * @param {string} currentPath - Current directory path
   * @param {Array} files - Files array to populate
   */
  _scanDirectoryRecursive(currentPath, files) {
    const items = fs.readdirSync(currentPath);

    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stats = fs.statSync(fullPath);

      if (stats.isDirectory()) {
        // Skip common directories that shouldn't be processed
        if (!this._shouldSkipDirectory(item)) {
          this._scanDirectoryRecursive(fullPath, files);
        }
      } else if (stats.isFile()) {
        if (this._isMarkdownFile(item)) {
          files.push({
            name: item,
            path: fullPath,
            size: stats.size,
            modified: stats.mtime
          });
        }
      }
    }
  }

  /**
   * Check if file is markdown
   * @param {string} filename - File name
   * @returns {boolean} Is markdown file
   */
  _isMarkdownFile(filename) {
    const ext = path.extname(filename).toLowerCase();
    return this.supportedExtensions.includes(ext);
  }

  /**
   * Check if directory should be skipped
   * @param {string} dirname - Directory name
   * @returns {boolean} Should skip
   */
  _shouldSkipDirectory(dirname) {
    const skipDirs = [
      'node_modules',
      '.git',
      '.obsidian',
      '.claude',
      '.iflow',
      '.specify',
      'dist',
      'build',
      'temp',
      'tmp'
    ];

    return skipDirs.includes(dirname) || dirname.startsWith('.');
  }

  /**
   * Validate directory
   * @param {string} directoryPath - Directory path
   * @returns {Object} Validation result
   */
  validateDirectory(directoryPath) {
    try {
      const stats = fs.statSync(directoryPath);

      if (!stats.isDirectory()) {
        return {
          valid: false,
          error: '路径不是目录'
        };
      }

      // Check if directory is readable
      fs.accessSync(directoryPath, fs.constants.R_OK);

      return {
        valid: true,
        path: directoryPath,
        exists: true
      };

    } catch (error) {
      if (error.code === 'ENOENT') {
        return {
          valid: false,
          error: '目录不存在'
        };
      } else if (error.code === 'EACCES') {
        return {
          valid: false,
          error: '没有目录读取权限'
        };
      } else {
        return {
          valid: false,
          error: `目录验证失败: ${error.message}`
        };
      }
    }
  }

  /**
   * Get file information
   * @param {string} filePath - File path
   * @returns {Object} File info
   */
  getFileInfo(filePath) {
    try {
      const stats = fs.statSync(filePath);
      return {
        name: path.basename(filePath),
        path: filePath,
        size: stats.size,
        modified: stats.mtime,
        isMarkdown: this._isMarkdownFile(filePath)
      };
    } catch (error) {
      throw new Error(`File info retrieval failed: ${error.message}`);
    }
  }
}

module.exports = FileScanner;