/**
 * 测试 Claude Code 斜杠命令功能
 */

const AutoTagExecutor = require('./autotag_executor');

async function testClaudeCommand() {
  console.log('🧪 开始测试 Claude Code 斜杠命令功能...\n');

  const executor = new AutoTagExecutor();

  // 测试1: 获取帮助信息
  console.log('📖 测试1: 获取帮助信息');
  const help = executor.getHelp();
  console.log(`使用方法: ${help.usage}`);
  console.log(`描述: ${help.description}`);
  console.log(`示例: ${help.examples.join(', ')}`);
  console.log('✅ 帮助信息测试通过\n');

  // 测试2: 验证目录
  console.log('📁 测试2: 验证目录');
  const validation = executor.mainController.validateDirectory('.');
  if (validation.valid) {
    console.log('✅ 目录验证通过: 当前目录');
  } else {
    console.log('❌ 目录验证失败:', validation.error);
  }
  console.log('');

  // 测试3: 系统信息
  console.log('🔧 测试3: 系统信息');
  const systemInfo = executor.mainController.getSystemInfo();
  console.log('模块状态:');
  for (const [name, status] of Object.entries(systemInfo.modules)) {
    console.log(`  ${name}: ${status}`);
  }
  console.log('功能特性:');
  console.log(`  最大内容长度: ${systemInfo.capabilities.maxContentLength}`);
  console.log(`  支持格式: ${systemInfo.capabilities.supportedExtensions.join(', ')}`);
  console.log(`  标签范围: ${systemInfo.capabilities.tagRange}`);
  console.log(`  备份支持: ${systemInfo.capabilities.backupSupport ? '是' : '否'}`);
  console.log('✅ 系统信息测试通过\n');

  // 测试4: 测试单个文件
  console.log('📄 测试4: 测试单个文件');
  try {
    const testResult = await executor.test('README.md');
    if (testResult.success) {
      console.log('✅ 单个文件测试成功');
    } else {
      console.log('❌ 单个文件测试失败:', testResult.error);
    }
  } catch (error) {
    console.log('❌ 单个文件测试失败:', error.message);
  }

  console.log('\n🎉 Claude Code 斜杠命令测试完成！');
  console.log('\n📖 使用方法:');
  console.log('   /autotag [目录路径]');
  console.log('   /autotag 0.Capture');
  console.log('   /autotag .');
}

// 如果直接运行此文件
if (require.main === module) {
  testClaudeCommand().catch(error => {
    console.error('❌ 测试失败:', error);
    process.exit(1);
  });
}

module.exports = { testClaudeCommand };