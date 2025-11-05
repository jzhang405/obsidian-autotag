/**
 * File Updater Module
 * Updates YAML frontmatter of files
 */

const fs = require('fs');

class FileUpdater {
  constructor() {
    this.maxBackupAttempts = 3;
  }

  /**
   * Update file tags
   * @param {string} filePath - File path
   * @param {Array} newTags - New tag array
   * @param {Object} existingFrontmatter - Existing frontmatter
   * @returns {boolean} Whether successful
   */
  updateFileTags(filePath, newTags, existingFrontmatter = {}) {
    try {
      // Read file content
      const content = fs.readFileSync(filePath, 'utf8');

      // Parse existing frontmatter and content
      const { frontmatter, body, hasFrontmatter } = this._parseContent(content);

      // Merge tags
      const mergedTags = this._mergeTags(frontmatter.tags, newTags);

      // Update frontmatter
      const updatedFrontmatter = {
        ...frontmatter,
        tags: mergedTags
      };

      // Generate new file content
      const newContent = this._generateContent(updatedFrontmatter, body, hasFrontmatter);

      // Create backup
      this._createBackup(filePath);

      // Write updated content
      fs.writeFileSync(filePath, newContent, 'utf8');

      console.log(`📝 Updated file: ${filePath} - Tags: ${mergedTags.join(', ')}`);
      return true;
    } catch (error) {
      throw new Error(`File update failed: ${error.message}`);
    }
  }

  /**
   * Parse file content
   * @param {string} content - File content
   * @returns {Object} Parse result
   */
  _parseContent(content) {
    const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (match) {
      try {
        const frontmatterText = match[1];
        const body = match[2];

        // Parse YAML frontmatter
        const frontmatter = this._parseYaml(frontmatterText);

        return {
          frontmatter,
          body,
          hasFrontmatter: true
        };
      } catch (error) {
        // If frontmatter parsing fails, return empty frontmatter and full content
        return {
          frontmatter: {},
          body: content,
          hasFrontmatter: false
        };
      }
    } else {
      // No frontmatter case
      return {
        frontmatter: {},
        body: content,
        hasFrontmatter: false
      };
    }
  }

  /**
   * Parse YAML frontmatter
   * @param {string} yamlText - YAML text
   * @returns {Object} Parsed object
   */
  _parseYaml(yamlText) {
    const lines = yamlText.split('\n');
    const result = {};

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith('#')) continue;

      const colonIndex = trimmedLine.indexOf(':');
      if (colonIndex === -1) continue;

      const key = trimmedLine.slice(0, colonIndex).trim();
      let value = trimmedLine.slice(colonIndex + 1).trim();

      // Handle array values
      if (value.startsWith('[') && value.endsWith(']')) {
        try {
          value = JSON.parse(value);
        } catch {
          // If JSON parsing fails, keep as is
        }
      }
      // Handle string values (remove quotes)
      else if ((value.startsWith('"') && value.endsWith('"')) ||
               (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      result[key] = value;
    }

    return result;
  }

  /**
   * Merge tags
   * @param {Array} existingTags - Existing tags
   * @param {Array} newTags - New tags
   * @returns {Array} Merged tags
   */
  _mergeTags(existingTags, newTags) {
    if (!Array.isArray(existingTags)) {
      existingTags = [];
    }
    if (!Array.isArray(newTags)) {
      newTags = [];
    }

    // Tag count comparison logic: if existing tag count is greater than generated tag count, don't regenerate
    const existingTagCount = existingTags.length;
    const newTagCount = newTags.length;

    if (existingTagCount > newTagCount) {
      console.log(`📊 Tag count comparison: Existing tags(${existingTagCount}) > Generated tags(${newTagCount}), keeping existing tags`);
      return existingTags;
    }

    console.log(`📊 Tag count comparison: Existing tags(${existingTagCount}) <= Generated tags(${newTagCount}), using new tags`);

    // Merge and deduplicate
    const allTags = [...existingTags, ...newTags];
    const uniqueTags = [...new Set(allTags)];

    // Limit tag count
    return uniqueTags.slice(0, 15);
  }

  /**
   * Generate file content
   * @param {Object} frontmatter - Frontmatter object
   * @param {string} body - Body content
   * @param {boolean} hasFrontmatter - Whether already has frontmatter
   * @returns {string} Generated content
   */
  _generateContent(frontmatter, body, hasFrontmatter) {
    // Generate YAML frontmatter
    const frontmatterText = this._generateYaml(frontmatter);

    if (hasFrontmatter) {
      return `---\n${frontmatterText}\n---\n${body}`;
    } else {
      return `---\n${frontmatterText}\n---\n\n${body}`;
    }
  }

  /**
   * Generate YAML frontmatter
   * @param {Object} frontmatter - Frontmatter object
   * @returns {string} YAML text
   */
  _generateYaml(frontmatter) {
    const lines = [];

    for (const [key, value] of Object.entries(frontmatter)) {
      if (Array.isArray(value)) {
        // Array values
        lines.push(`${key}: ${JSON.stringify(value)}`);
      } else if (typeof value === 'string' && value.includes(':')) {
        // String values containing colons
        lines.push(`${key}: "${value}"`);
      } else {
        // Regular values
        lines.push(`${key}: ${value}`);
      }
    }

    return lines.join('\n');
  }

  /**
   * Create file backup
   * @param {string} filePath - File path
   */
  _createBackup(filePath) {
    try {
      const backupPath = `${filePath}.backup`;

      // If backup file already exists, try different backup filenames
      if (fs.existsSync(backupPath)) {
        for (let i = 1; i <= this.maxBackupAttempts; i++) {
          const numberedBackupPath = `${filePath}.backup${i}`;
          if (!fs.existsSync(numberedBackupPath)) {
            fs.copyFileSync(filePath, numberedBackupPath);
            console.log(`💾 Created backup: ${numberedBackupPath}`);
            return;
          }
        }
        console.warn(`⚠️ Unable to create backup, all backup filenames are occupied: ${filePath}`);
      } else {
        fs.copyFileSync(filePath, backupPath);
        console.log(`💾 Created backup: ${backupPath}`);
      }
    } catch (error) {
      console.warn(`⚠️ Backup creation failed: ${error.message}`);
    }
  }

  /**
   * Check if file is writable
   * @param {string} filePath - File path
   * @returns {boolean} Whether writable
   */
  isFileWritable(filePath) {
    try {
      fs.accessSync(filePath, fs.constants.W_OK);
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = FileUpdater;