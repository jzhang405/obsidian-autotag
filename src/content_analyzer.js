/**
 * Content Analyzer Module
 * Extracts file content and prepares for analysis
 */

const fs = require('fs');

class ContentAnalyzer {
  constructor() {
    this.maxContentLength = 8000; // Limit analysis content length
  }

  /**
   * Analyze file content
   * @param {string} filePath - File path
   * @returns {Object} Analysis results
   */
  analyzeFile(filePath) {
    try {
      // Read file content
      const content = fs.readFileSync(filePath, 'utf8');

      // Parse YAML frontmatter
      const { frontmatter, body } = this._parseFrontmatter(content);

      // Clean and prepare analysis content
      const cleanContent = this._prepareContent(body, frontmatter);

      // Extract authors and character names
      const { authors, characters } = this._extractAuthorsAndCharacters(cleanContent, frontmatter);

      return {
        filePath,
        frontmatter,
        body,
        cleanContent,
        contentLength: cleanContent.length,
        authors,
        characters
      };
    } catch (error) {
      throw new Error(`File content analysis failed: ${error.message}`);
    }
  }

  /**
   * Parse YAML frontmatter
   * @param {string} content - File content
   * @returns {Object} Frontmatter and body
   */
  _parseFrontmatter(content) {
    const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (match) {
      try {
        const frontmatterText = match[1];
        const body = match[2];

        // Simple YAML frontmatter parsing
        const frontmatter = this._parseYaml(frontmatterText);

        return { frontmatter, body };
      } catch (error) {
        // If frontmatter parsing fails, return empty frontmatter and full content
        return { frontmatter: {}, body: content };
      }
    } else {
      // No frontmatter case
      return { frontmatter: {}, body: content };
    }
  }

  /**
   * Simple YAML parser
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
   * Prepare analysis content
   * @param {string} body - Body content
   * @param {Object} frontmatter - Frontmatter object
   * @returns {string} Cleaned content
   */
  _prepareContent(body, frontmatter) {
    let content = body;

    // Add title to content if available
    if (frontmatter.title) {
      content = `Title: ${frontmatter.title}\n\n${content}`;
    }

    // Clean content
    content = this._cleanContent(content);

    // Limit content length
    if (content.length > this.maxContentLength) {
      content = content.substring(0, this.maxContentLength) + '...';
    }

    return content;
  }

  /**
   * Clean content
   * @param {string} content - Original content
   * @returns {string} Cleaned content
   */
  _cleanContent(content) {
    // Remove excessive empty lines
    content = content.replace(/\n{3,}/g, '\n\n');

    // Remove markdown link syntax
    content = content.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

    // Remove code block markers
    content = content.replace(/```[\s\S]*?```/g, '');

    // Remove inline code markers
    content = content.replace(/`([^`]+)`/g, '$1');

    return content.trim();
  }

  /**
   * Extract authors and character names
   * @param {string} content - Content
   * @param {Object} frontmatter - Frontmatter object
   * @returns {Object} Authors and character names
   */
  _extractAuthorsAndCharacters(content, frontmatter) {
    const authors = new Set();
    const characters = new Set();

    // Extract authors from frontmatter
    this._extractAuthorsFromFrontmatter(frontmatter, authors);

    // Extract names from content
    this._extractNamesFromContent(content, authors, characters);

    // Filter and clean names
    const cleanedAuthors = this._cleanNames(Array.from(authors));
    const cleanedCharacters = this._cleanNames(Array.from(characters));

    console.log(`👤 Extracted authors: ${cleanedAuthors.join(', ') || 'None'}`);
    console.log(`🎭 Extracted characters: ${cleanedCharacters.join(', ') || 'None'}`);

    return {
      authors: cleanedAuthors,
      characters: cleanedCharacters
    };
  }

  /**
   * Extract authors from frontmatter
   * @param {Object} frontmatter - Frontmatter object
   * @param {Set} authors - Authors set
   */
  _extractAuthorsFromFrontmatter(frontmatter, authors) {
    // Extract from common author fields
    const authorFields = ['author', 'authors', 'creator', 'writer', 'by'];

    for (const field of authorFields) {
      if (frontmatter[field]) {
        const authorValue = frontmatter[field];
        if (Array.isArray(authorValue)) {
          authorValue.forEach(author => this._addAuthor(author, authors));
        } else if (typeof authorValue === 'string') {
          this._addAuthor(authorValue, authors);
        }
      }
    }
  }

  /**
   * Add author to set
   * @param {string} author - Author name
   * @param {Set} authors - Authors set
   */
  _addAuthor(author, authors) {
    const cleanedAuthor = author.trim();
    if (cleanedAuthor && cleanedAuthor.length >= 2) {
      authors.add(cleanedAuthor);
    }
  }

  /**
   * Extract names from content
   * @param {string} content - Content
   * @param {Set} authors - Authors set
   * @param {Set} characters - Characters set
   */
  _extractNamesFromContent(content, authors, characters) {
    // Extract authors from patterns
    this._extractAuthorsFromPatterns(content, authors);

    // Extract characters from context
    this._extractCharactersFromContext(content, characters);
  }

  /**
   * Extract authors from patterns
   * @param {string} content - Content
   * @param {Set} authors - Authors set
   */
  _extractAuthorsFromPatterns(content, authors) {
    // Author-related patterns
    const authorPatterns = [
      /作者[：:]\s*([^\n]+)/g,
      /作者[：:]\s*([\u4e00-\u9fa5]{2,3})/g,
      /by\s+([A-Z][a-z]+\s[A-Z][a-z]+)/gi,
      /written by\s+([A-Z][a-z]+\s[A-Z][a-z]+)/gi,
      /author[：:]\s*([^\n]+)/gi
    ];

    for (const pattern of authorPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        const author = match[1].trim();
        if (author && this._isLikelyPersonName(author)) {
          authors.add(author);
        }
      }
    }
  }

  /**
   * Extract characters from context
   * @param {string} content - Content
   * @param {Set} characters - Characters set
   */
  _extractCharactersFromContext(content, characters) {
    // Extract from list items
    const listPattern = /[-*]\s*([\u4e00-\u9fa5]{2,3})\s*-\s*([\u4e00-\u9fa5]+)/g;
    const listMatches = content.matchAll(listPattern);
    for (const match of listMatches) {
      const name = match[1].trim();
      if (this._isLikelyPersonName(name)) {
        characters.add(name);
      }
    }

    // Extract English names from context
    const englishContextPattern = /([A-Z][a-z]+\s[A-Z][a-z]+)(?=\s*-\s*[\u4e00-\u9fa5]+|\s*—\s*[\u4e00-\u9fa5]+)/g;
    const englishMatches = content.matchAll(englishContextPattern);
    for (const match of englishMatches) {
      const name = match[1].trim();
      if (this._isLikelyPersonName(name)) {
        characters.add(name);
      }
    }

    // Extract Chinese names from context
    const chineseContextPattern = /([\u4e00-\u9fa5]{2,3})(?=\s*-\s*[\u4e00-\u9fa5]+|\s*—\s*[\u4e00-\u9fa5]+|\s*专家|\s*研究员)/g;
    const chineseMatches = content.matchAll(chineseContextPattern);
    for (const match of chineseMatches) {
      const name = match[1].trim();
      if (this._isLikelyPersonName(name)) {
        characters.add(name);
      }
    }
  }

  /**
   * Check if likely person name
   * @param {string} name - Name
   * @returns {boolean} Is likely person name
   */
  _isLikelyPersonName(name) {
    // Common non-person words
    const nonPersonWords = [
      '中国', '美国', '日本', '英国', '法国', '德国', '俄罗斯', '印度', '巴西',
      '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京',
      '公司', '企业', '组织', '机构', '部门', '团队', '小组', '项目', '产品',
      '系统', '平台', '服务', '应用', '软件', '硬件', '网络', '数据', '信息',
      '技术', '科学', '艺术', '文化', '教育', '医疗', '健康', '金融', '经济',
      '政治', '法律', '历史', '地理', '自然', '环境', '社会', '人类', '世界'
    ];

    const cleanName = name.trim();

    // Filter out non-person words
    if (nonPersonWords.includes(cleanName)) {
      return false;
    }

    // Filter out too short names
    if (cleanName.length < 2) {
      return false;
    }

    // Filter out pure numbers
    if (/^\d+$/.test(cleanName)) {
      return false;
    }

    // Filter out common generic terms
    if (['先生', '女士', '老师', '教授', '博士', '医生'].includes(cleanName)) {
      return false;
    }

    return true;
  }

  /**
   * Clean names
   * @param {Array} names - Names array
   * @returns {Array} Cleaned names
   */
  _cleanNames(names) {
    return names
      .filter(name => {
        const cleanName = name.trim();
        return cleanName && cleanName.length >= 2 && cleanName.length <= 20;
      })
      .map(name => {
        // Replace spaces with underscores to ensure proper tag format
        const cleanedName = name.trim();
        return cleanedName.replace(/\s+/g, '_');
      })
      .slice(0, 10); // Limit maximum number
  }

  /**
   * Get content summary
   * @param {string} content - Content
   * @param {number} maxLength - Maximum length
   * @returns {string} Content summary
   */
  getContentSummary(content, maxLength = 200) {
    if (content.length <= maxLength) {
      return content;
    }

    return content.substring(0, maxLength) + '...';
  }
}

module.exports = ContentAnalyzer;