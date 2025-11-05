/**
 * Progress Manager Module
 * Tracks and reports processing progress
 */

class ProgressManager {
  constructor() {
    this.reset();
  }

  /**
   * Reset progress tracking
   */
  reset() {
    this.totalFiles = 0;
    this.processedFiles = 0;
    this.successfulFiles = 0;
    this.failedFiles = 0;
    this.startTime = null;
    this.currentFile = null;
    this.fileResults = [];
  }

  /**
   * Start progress tracking
   * @param {number} totalFiles - Total number of files
   */
  start(totalFiles) {
    this.reset();
    this.totalFiles = totalFiles;
    this.startTime = Date.now();

    console.log(`📊 Processing ${totalFiles} files...`);
  }

  /**
   * Set current processing file
   * @param {string} filePath - File path
   */
  setCurrentFile(filePath) {
    this.currentFile = filePath;
    this.processedFiles++;
  }

  /**
   * Mark file as successfully processed
   * @param {string} filePath - File path
   * @param {Array} tags - Generated tags
   */
  markSuccess(filePath, tags) {
    this.successfulFiles++;
    this.fileResults.push({
      file: filePath,
      status: 'success',
      tags: tags
    });
  }

  /**
   * Mark file as failed
   * @param {string} filePath - File path
   * @param {string} error - Error message
   */
  markFailure(filePath, error) {
    this.failedFiles++;
    this.fileResults.push({
      file: filePath,
      status: 'error',
      error: error
    });
  }

  /**
   * Get progress percentage
   * @returns {number} Progress percentage
   */
  getProgressPercentage() {
    if (this.totalFiles === 0) return 100;
    return Math.round((this.processedFiles / this.totalFiles) * 100);
  }

  /**
   * Get elapsed time
   * @returns {string} Elapsed time
   */
  getElapsedTime() {
    if (!this.startTime) return '0ms';

    const elapsedMs = Date.now() - this.startTime;

    if (elapsedMs < 1000) {
      return `${elapsedMs}ms`;
    } else if (elapsedMs < 60000) {
      return `${Math.round(elapsedMs / 1000)}s`;
    } else {
      const minutes = Math.floor(elapsedMs / 60000);
      const seconds = Math.round((elapsedMs % 60000) / 1000);
      return `${minutes}m ${seconds}s`;
    }
  }

  /**
   * Get processing speed
   * @returns {string} Processing speed
   */
  getProcessingSpeed() {
    if (!this.startTime || this.processedFiles === 0) return '0 files/s';

    const elapsedSeconds = (Date.now() - this.startTime) / 1000;
    const speed = this.processedFiles / elapsedSeconds;

    return `${speed.toFixed(1)} files/s`;
  }

  /**
   * Get summary
   * @returns {Object} Summary
   */
  getSummary() {
    const successRate = this.totalFiles > 0
      ? `${Math.round((this.successfulFiles / this.totalFiles) * 100)}%`
      : '100%';

    return {
      totalFiles: this.totalFiles,
      processedFiles: this.processedFiles,
      successfulFiles: this.successfulFiles,
      failedFiles: this.failedFiles,
      successRate: successRate,
      elapsedTime: this.getElapsedTime(),
      processingSpeed: this.getProcessingSpeed()
    };
  }

  /**
   * Print detailed report
   */
  printDetailedReport() {
    const progress = this.getProgressPercentage();
    const summary = this.getSummary();

    console.log(`\n📈 Progress Report:`);
    console.log(`   Progress: ${progress}% (${this.processedFiles}/${this.totalFiles})`);
    console.log(`   Successful: ${this.successfulFiles} files`);
    console.log(`   Failed: ${this.failedFiles} files`);
    console.log(`   Elapsed: ${summary.elapsedTime}`);
    console.log(`   Speed: ${summary.processingSpeed}`);

    if (this.currentFile) {
      console.log(`   Current: ${this.currentFile}`);
    }
  }

  /**
   * Print final summary
   */
  printSummary() {
    const summary = this.getSummary();

    console.log(`\n🎉 Processing Complete!`);
    console.log(`==================================================`);
    console.log(`📊 Summary:`);
    console.log(`   Total Files: ${summary.totalFiles}`);
    console.log(`   Successful: ${summary.successfulFiles}`);
    console.log(`   Failed: ${summary.failedFiles}`);
    console.log(`   Success Rate: ${summary.successRate}`);
    console.log(`   Elapsed Time: ${summary.elapsedTime}`);
    console.log(`   Processing Speed: ${summary.processingSpeed}`);
    console.log(`==================================================`);

    // Print failed files if any
    if (this.failedFiles > 0) {
      console.log(`\n❌ Failed Files:`);
      this.fileResults
        .filter(result => result.status === 'error')
        .forEach(result => {
          console.log(`   - ${result.file}: ${result.error}`);
        });
    }

    // Print successful files summary
    if (this.successfulFiles > 0) {
      console.log(`\n✅ Successfully processed ${this.successfulFiles} files`);
    }
  }

  /**
   * Get file results
   * @returns {Array} File results
   */
  getFileResults() {
    return this.fileResults;
  }

  /**
   * Check if processing is complete
   * @returns {boolean} Whether complete
   */
  isComplete() {
    return this.processedFiles >= this.totalFiles;
  }

  /**
   * Get estimated time remaining
   * @returns {string} Estimated time remaining
   */
  getEstimatedTimeRemaining() {
    if (!this.startTime || this.processedFiles === 0 || this.processedFiles >= this.totalFiles) {
      return '0s';
    }

    const elapsedMs = Date.now() - this.startTime;
    const filesRemaining = this.totalFiles - this.processedFiles;
    const msPerFile = elapsedMs / this.processedFiles;
    const remainingMs = filesRemaining * msPerFile;

    if (remainingMs < 1000) {
      return `${Math.round(remainingMs)}ms`;
    } else if (remainingMs < 60000) {
      return `${Math.round(remainingMs / 1000)}s`;
    } else {
      const minutes = Math.floor(remainingMs / 60000);
      const seconds = Math.round((remainingMs % 60000) / 1000);
      return `${minutes}m ${seconds}s`;
    }
  }
}

module.exports = ProgressManager;