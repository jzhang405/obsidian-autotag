/**
 * Test script for Obsidian AutoTag
 */

const ObsidianAutoTag = require('./index');

async function runTests() {
  console.log('🧪 Running Obsidian AutoTag Tests...\n');

  const autoTag = new ObsidianAutoTag();

  // Test 1: System Information
  console.log('📋 Test 1: System Information');
  const systemInfo = autoTag.getSystemInfo();
  console.log('   Modules:', Object.values(systemInfo.modules).join(', '));
  console.log('   Capabilities:', JSON.stringify(systemInfo.capabilities, null, 2));
  console.log('   ✅ System information test passed\n');

  // Test 2: Create test file
  console.log('📄 Test 2: Single File Processing');
  const fs = require('fs');
  const testContent = `---
title: Test Document
author: Test Author
---

# Test Document

This is a test document for the Obsidian AutoTag system. It contains some content about AI and programming.

## Mentioned People

- Elon Musk - AI researcher
- Jeff Bezos - Tech entrepreneur

## Content

This document discusses artificial intelligence and its applications in modern technology.`;

  const testFile = 'test_document.md';
  fs.writeFileSync(testFile, testContent);

  try {
    const result = await autoTag.tagFile(testFile);

    if (result.success) {
      console.log('   File:', result.file);
      console.log('   Authors:', result.authors?.join(', ') || 'None');
      console.log('   Characters:', result.characters?.join(', ') || 'None');
      console.log('   Tags:', result.tags?.join(', ') || 'None');
      console.log('   ✅ Single file processing test passed\n');
    } else {
      console.log('   ❌ Single file processing test failed:', result.error);
    }
  } catch (error) {
    console.log('   ❌ Single file processing test failed:', error.message);
  } finally {
    // Clean up test file
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
  }

  // Test 3: Directory validation
  console.log('📁 Test 3: Directory Validation');
  const validation = autoTag._validateDirectory('.');
  if (validation.valid) {
    console.log('   Directory validation passed for current directory');
    console.log('   ✅ Directory validation test passed\n');
  } else {
    console.log('   ❌ Directory validation test failed:', validation.error);
  }

  // Test 4: Invalid path validation
  console.log('❌ Test 4: Invalid Path Validation');
  const invalidValidation = autoTag._validateDirectory('/nonexistent/path');
  if (!invalidValidation.valid) {
    console.log('   Invalid path correctly rejected');
    console.log('   ✅ Invalid path validation test passed\n');
  } else {
    console.log('   ❌ Invalid path validation test failed');
  }

  console.log('🎉 All tests completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(error => {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = { runTests };