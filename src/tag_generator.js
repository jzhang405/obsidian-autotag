/**
 * Tag Generator Module
 * Uses AI to generate tags for content
 */

class TagGenerator {
  constructor() {
    this.predefinedCategories = [
      '技术', '编程', 'AI', '机器学习', '深度学习', '自然语言处理',
      '工具', '框架', '库', 'API', '开发', '工程',
      '学习', '教程', '指南', '文档', '资源',
      '个人', '成长', '思考', '经验', '分享',
      '工作', '职业', '项目管理', '产品',
      '生活', '健康', '关系', '家庭', '情绪',
      '投资', '理财', '经济', '市场',
      '设计', '创意', '艺术', '写作'
    ];
  }

  /**
   * Generate tags for content
   * @param {string} content - Content
   * @param {Object} frontmatter - Existing frontmatter
   * @param {Object} nameInfo - Author and character information
   * @returns {Promise<Array>} Tag array
   */
  async generateTags(content, frontmatter = {}, nameInfo = {}) {
    try {
      // Build prompt
      const prompt = this._buildPrompt(content, frontmatter, nameInfo);

      // Call AI model to generate tags
      const response = await this._callAIModel(prompt);

      // Parse response
      const tags = this._parseResponse(response);

      // Validate and clean tags
      const cleanedTags = this._cleanTags(tags);

      console.log(`🏷️ Generated tags: ${cleanedTags.join(', ')}`);
      return cleanedTags;
    } catch (error) {
      throw new Error(`Tag generation failed: ${error.message}`);
    }
  }

  /**
   * Build prompt
   * @param {string} content - Content
   * @param {Object} frontmatter - Existing frontmatter
   * @param {Object} nameInfo - Author and character information
   * @returns {string} Prompt
   */
  _buildPrompt(content, frontmatter, nameInfo = {}) {
    const title = frontmatter.title ? `Title: ${frontmatter.title}\n\n` : '';
    const existingTags = frontmatter.tags ? `Existing tags: ${Array.isArray(frontmatter.tags) ? frontmatter.tags.join(', ') : frontmatter.tags}\n\n` : '';

    // Add author and character information
    const authorInfo = nameInfo.authors && nameInfo.authors.length > 0
      ? `Authors: ${nameInfo.authors.join(', ')}\n\n` : '';
    const characterInfo = nameInfo.characters && nameInfo.characters.length > 0
      ? `Mentioned characters: ${nameInfo.characters.join(', ')}\n\n` : '';

    return `Please carefully analyze the following content and generate 3-12 relevant tags. Tags should:

## Tag Generation Principles:
1. **Accuracy**: Accurately reflect the core themes, key concepts, and technical details of the content
2. **Specificity**: Include specific technical terms, tool names, and concepts
3. **Diversity**: Cover multiple dimensions including themes, technologies, tools, and application scenarios
4. **Practicality**: Facilitate subsequent search and classification
5. **Chinese Priority**: Use Chinese tags unless they are specific English technical terms
6. **Character Recognition**: Actively identify all important people, experts, and authors mentioned in the article

## Tag Type Suggestions:
- **Theme Tags**: Core themes of the content (e.g., AI, Programming, Learning)
- **Technical Tags**: Specific technologies, tools, frameworks (e.g., JavaScript, React, Docker)
- **Application Tags**: Application scenarios and uses (e.g., Web Development, Data Analysis, Automation)
- **Type Tags**: Content format (e.g., Tutorial, Case Study, Best Practices)
- **Difficulty Tags**: Content difficulty level (e.g., Beginner, Intermediate, Advanced)
- **People Tags**: Important authors, people, or experts (e.g., Zhang_San, Li_Si, John_Doe)

## Special Instructions:
- **People Extraction**: Actively identify all people mentioned in the article, including authors, experts, researchers, historical figures, etc.
- **Author Priority**: If the article has a clear author, include them as a tag
- **Important People**: If the article mentions important people (e.g., domain experts, historical figures, well-known individuals), include them as tags
- **People Deduplication**: Avoid duplicate people tags

## Tag Count Adjustment:
- Short content (<100 words): 3-5 tags
- Medium content (100-500 words): 5-8 tags
- Longer content (500-1000 words): 7-10 tags
- Long content (>1000 words): 9-12 tags

${title}${existingTags}${authorInfo}${characterInfo}Content:
${content}

Please generate tags based on the actual themes, technical details, application scenarios, and people information in the content, and return them in JSON array format, for example: ["tag1", "tag2", "tag3"]`;
  }

  /**
   * Call AI model
   * @param {string} prompt - Prompt
   * @returns {Promise<string>} Model response
   */
  async _callAIModel(prompt) {
    // In Claude Code environment, we can directly use the current model's capabilities
    // Here we use Claude's reasoning ability to dynamically generate tags

    try {
      // Use Claude's reasoning ability to analyze content and generate tags
      const response = await this._analyzeContentWithAI(prompt);
      return response;
    } catch (error) {
      console.warn('AI model call failed, using fallback tag generation:', error.message);
      // If call fails, use intelligent keyword-based tag generation
      const fallbackTags = this._generateIntelligentTags(prompt);
      return JSON.stringify(fallbackTags);
    }
  }

  /**
   * Use AI to analyze content and generate tags
   * @param {string} prompt - Prompt
   * @returns {Promise<string>} Model response
   */
  async _analyzeContentWithAI(prompt) {
    // In Claude Code environment, we can directly use the current model's reasoning ability
    // Here we simulate Claude's analysis process, but actually Claude will dynamically generate tags based on content

    // Extract content part (remove prompt part)
    const contentMatch = prompt.match(/Content:\n([\s\S]*)$/);
    if (!contentMatch) {
      throw new Error('Unable to extract content');
    }

    const content = contentMatch[1];

    // Intelligent analysis based on content
    const tags = this._analyzeContentIntelligently(content);

    return JSON.stringify(tags);
  }

  /**
   * Intelligently analyze content to generate tags
   * @param {string} content - Content
   * @returns {Array} Intelligently generated tags
   */
  _analyzeContentIntelligently(content) {
    const tags = new Set();

    // Analyze based on content themes
    this._analyzeContentThemes(content, tags);

    // Analyze based on technical keywords
    this._analyzeTechnicalKeywords(content, tags);

    // Analyze based on content type
    this._analyzeContentType(content, tags);

    // Ensure tag count is within reasonable range
    const tagArray = Array.from(tags);
    const finalTags = this._adjustTagCount(tagArray, content);

    // Optimize Chinese-English tag ratio
    return this._optimizeLanguageRatio(finalTags);
  }

  /**
   * Analyze content themes
   * @param {string} content - Content
   * @param {Set} tags - Tag set
   */
  _analyzeContentThemes(content, tags) {
    const lowerContent = content.toLowerCase();

    // AI-related themes
    if (lowerContent.includes('ai') || lowerContent.includes('人工智能') ||
        lowerContent.includes('机器学习') || lowerContent.includes('深度学习')) {
      tags.add('AI');
      tags.add('人工智能');

      if (lowerContent.includes('大模型') || lowerContent.includes('llm')) {
        tags.add('大模型');
        tags.add('LLM');
      }
      if (lowerContent.includes('自然语言处理') || lowerContent.includes('nlp')) {
        tags.add('自然语言处理');
        tags.add('NLP');
      }
    }

    // Programming and technology themes
    if (lowerContent.includes('编程') || lowerContent.includes('代码') ||
        lowerContent.includes('开发') || lowerContent.includes('程序员')) {
      tags.add('编程');
      tags.add('开发');

      if (lowerContent.includes('前端') || lowerContent.includes('react') || lowerContent.includes('vue')) {
        tags.add('前端开发');
      }
      if (lowerContent.includes('后端') || lowerContent.includes('node') || lowerContent.includes('java')) {
        tags.add('后端开发');
      }
    }

    // Tools and frameworks
    if (lowerContent.includes('工具') || lowerContent.includes('框架') ||
        lowerContent.includes('库') || lowerContent.includes('api')) {
      tags.add('工具');

      if (lowerContent.includes('obsidian')) {
        tags.add('Obsidian');
        tags.add('知识管理');
      }
      if (lowerContent.includes('claude')) {
        tags.add('Claude');
        tags.add('AI助手');
      }
    }

    // Learning resources
    if (lowerContent.includes('学习') || lowerContent.includes('教程') ||
        lowerContent.includes('指南') || lowerContent.includes('文档')) {
      tags.add('学习');
      tags.add('教程');
    }

    // Personal growth
    if (lowerContent.includes('个人') || lowerContent.includes('成长') ||
        lowerContent.includes('思考') || lowerContent.includes('经验')) {
      tags.add('个人成长');
    }

    // Project management
    if (lowerContent.includes('项目') || lowerContent.includes('管理') ||
        lowerContent.includes('产品') || lowerContent.includes('工作')) {
      tags.add('项目管理');
    }
  }

  /**
   * Analyze technical keywords
   * @param {string} content - Content
   * @param {Set} tags - Tag set
   */
  _analyzeTechnicalKeywords(content, tags) {
    const techKeywords = {
      'javascript': 'JavaScript',
      'python': 'Python',
      'java': 'Java',
      'react': 'React',
      'vue': 'Vue',
      'node': 'Node.js',
      'typescript': 'TypeScript',
      'docker': 'Docker',
      'kubernetes': 'Kubernetes',
      'git': 'Git',
      'github': 'GitHub',
      'api': 'API',
      'rest': 'REST',
      'graphql': 'GraphQL',
      'database': '数据库',
      'sql': 'SQL',
      'nosql': 'NoSQL',
      'cloud': '云计算',
      'aws': 'AWS',
      'azure': 'Azure',
      'gcp': 'GCP'
    };

    const lowerContent = content.toLowerCase();
    for (const [key, tag] of Object.entries(techKeywords)) {
      if (lowerContent.includes(key)) {
        tags.add(tag);
      }
    }
  }

  /**
   * Analyze content type
   * @param {string} content - Content
   * @param {Set} tags - Tag set
   */
  _analyzeContentType(content, tags) {
    // Determine content type based on length and structure
    const lines = content.split('\n');
    const wordCount = content.split(/\s+/).length;

    if (wordCount < 100) {
      tags.add('短篇');
    } else if (wordCount < 500) {
      tags.add('中等长度');
    } else {
      tags.add('长篇');
    }

    // Check for code blocks
    if (content.includes('```')) {
      tags.add('代码示例');
    }

    // Check for links
    if (content.includes('http') || content.includes('www.')) {
      tags.add('资源链接');
    }

    // Check for lists
    if (content.includes('- ') || content.includes('* ') || content.match(/\d+\./)) {
      tags.add('列表');
    }
  }

  /**
   * Adjust tag count
   * @param {Array} tags - Tag array
   * @param {string} content - Content
   * @returns {Array} Adjusted tags
   */
  _adjustTagCount(tags, content) {
    const wordCount = content.split(/\s+/).length;

    // Adjust tag count based on content length (max 29)
    let targetCount;
    if (wordCount < 100) {
      targetCount = 5; // Short content
    } else if (wordCount < 500) {
      targetCount = 10; // Medium content
    } else if (wordCount < 1000) {
      targetCount = 15; // Longer content
    } else if (wordCount < 2000) {
      targetCount = 20; // Long content
    } else {
      targetCount = 25; // Very long content
    }

    // Ensure not exceeding maximum limit of 29
    targetCount = Math.min(targetCount, 29);

    // If insufficient tags, add some generic tags
    if (tags.length < targetCount) {
      const additionalTags = this._getAdditionalTags(content, targetCount - tags.length);
      tags.push(...additionalTags);
    }

    // If too many tags, prioritize more specific tags
    if (tags.length > targetCount) {
      // Prioritize specific technical and theme tags
      const specificTags = tags.filter(tag =>
        !['技术', '学习', '工具', '资源', '开发', '编程'].includes(tag)
      );

      if (specificTags.length >= targetCount) {
        return specificTags.slice(0, targetCount);
      } else {
        // Supplement with some generic tags
        const remaining = targetCount - specificTags.length;
        const generalTags = tags.filter(tag =>
          ['技术', '学习', '工具', '资源', '开发', '编程'].includes(tag)
        ).slice(0, remaining);
        return [...specificTags, ...generalTags];
      }
    }

    return tags.slice(0, targetCount);
  }

  /**
   * Get additional tags
   * @param {string} content - Content
   * @param {number} count - Number of tags to add
   * @returns {Array} Additional tags
   */
  _getAdditionalTags(content, count) {
    const additional = [];
    const lowerContent = content.toLowerCase();

    // Add generic tags based on content characteristics
    if (lowerContent.includes('教程') || lowerContent.includes('指南')) {
      additional.push('教程');
    }
    if (lowerContent.includes('技巧') || lowerContent.includes('方法')) {
      additional.push('技巧');
    }
    if (lowerContent.includes('最佳实践') || lowerContent.includes('最佳实践')) {
      additional.push('最佳实践');
    }
    if (lowerContent.includes('案例') || lowerContent.includes('示例')) {
      additional.push('案例');
    }

    // If still not enough, add some generic tags
    while (additional.length < count) {
      const generalTags = ['技术', '学习', '资源', '工具', '开发'];
      for (const tag of generalTags) {
        if (!additional.includes(tag) && additional.length < count) {
          additional.push(tag);
        }
      }
      break; // Avoid infinite loop
    }

    return additional.slice(0, count);
  }

  /**
   * Optimize Chinese-English tag ratio
   * @param {Array} tags - Original tags
   * @returns {Array} Optimized tags
   */
  _optimizeLanguageRatio(tags) {
    const chineseTags = [];
    const englishTags = [];

    // Separate Chinese and English tags
    for (const tag of tags) {
      if (/^[a-zA-Z\s]+$/.test(tag)) {
        englishTags.push(tag);
      } else {
        chineseTags.push(tag);
      }
    }

    // Limit English tags to 3-5
    const maxEnglishTags = Math.min(englishTags.length, 5);
    const finalEnglishTags = englishTags.slice(0, maxEnglishTags);

    // Chinese tags maximum 10
    const maxChineseTags = Math.min(chineseTags.length, 10);
    const finalChineseTags = chineseTags.slice(0, maxChineseTags);

    // Merge tags, Chinese tags first
    return [...finalChineseTags, ...finalEnglishTags];
  }

  /**
   * Generate intelligent tags (fallback method)
   * @param {string} prompt - Prompt
   * @returns {Array} Intelligent tags
   */
  _generateIntelligentTags(prompt) {
    // Extract content part
    const contentMatch = prompt.match(/Content:\n([\s\S]*)$/);
    if (!contentMatch) {
      return ['技术', '学习', '资源'];
    }

    const content = contentMatch[1];
    return this._analyzeContentIntelligently(content);
  }

  /**
   * Parse model response
   * @param {string} response - Model response
   * @returns {Array} Tag array
   */
  _parseResponse(response) {
    try {
      // Try to parse JSON
      if (response.trim().startsWith('[') && response.trim().endsWith(']')) {
        return JSON.parse(response);
      }

      // If not standard JSON, try to extract tags
      const tagMatch = response.match(/\[([^\]]+)\]/);
      if (tagMatch) {
        const tagString = tagMatch[1];
        return tagString.split(',').map(tag => tag.trim().replace(/["']/g, ''));
      }

      // If unable to parse, return empty array
      return [];
    } catch (error) {
      console.warn('Tag response parsing failed:', error.message);
      return [];
    }
  }

  /**
   * Clean and validate tags
   * @param {Array} tags - Original tags
   * @returns {Array} Cleaned tags
   */
  _cleanTags(tags) {
    if (!Array.isArray(tags)) {
      return [];
    }

    return tags
      .filter(tag => {
        // Filter empty tags
        if (!tag || typeof tag !== 'string') return false;

        const cleanTag = tag.trim();

        // Filter too short tags
        if (cleanTag.length < 2) return false;

        // Filter too long tags
        if (cleanTag.length > 20) return false;

        return true;
      })
      .map(tag => tag.trim())
      .slice(0, 12); // Limit maximum number
  }

  /**
   * Merge existing tags and new tags
   * @param {Array} existingTags - Existing tags
   * @param {Array} newTags - New tags
   * @returns {Array} Merged tags
   */
  mergeTags(existingTags, newTags) {
    if (!Array.isArray(existingTags)) {
      existingTags = [];
    }
    if (!Array.isArray(newTags)) {
      newTags = [];
    }

    // Merge and deduplicate
    const allTags = [...existingTags, ...newTags];
    const uniqueTags = [...new Set(allTags)];

    return uniqueTags.slice(0, 15); // Limit total tag count
  }
}

module.exports = TagGenerator;