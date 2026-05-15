#!/usr/bin/env node

import { optimizePrompt } from './optimize.js';

function estimateTokens(text) {
  let tokens = 0;
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (code >= 0x4e00 && code <= 0x9fff) {
      tokens += 1.3;
    } else if (code >= 0x20 && code <= 0x7e) {
      tokens += 0.25;
    } else {
      tokens += 0.5;
    }
  }
  return Math.ceil(tokens);
}

function parseArgs(args) {
  const strategies = ['code', 'doc', 'analysis', 'debug'];
  let strategy = 'code';
  let promptArgs = [];

  for (const arg of args) {
    if (arg.startsWith('--')) {
      const opt = arg.replace('--', '');
      if (strategies.includes(opt)) {
        strategy = opt;
      }
    } else {
      promptArgs.push(arg);
    }
  }

  return { strategy, text: promptArgs.join(' ') };
}

function printResult({ original, optimized, strategy }) {
  const origTokens = estimateTokens(original);
  const optTokens = estimateTokens(optimized);
  const diff = optTokens - origTokens;

  console.log('─'.repeat(50));
  console.log('  ✨ Claude Prompt Optimize');
  console.log(`  策略: ${strategy}`);
  console.log('─'.repeat(50));
  console.log('');
  console.log('  原始提示词:');
  console.log(`  ${original}`);
  console.log('');
  console.log(`  Token: ${origTokens}`);
  console.log('');
  console.log('  ↓ 优化后');
  console.log('');
  console.log(`  ${optimized}`);
  console.log('');
  console.log(`  Token: ${optTokens} ${diff > 0 ? `(+${diff})` : diff < 0 ? `(${diff})` : ''}`);
  console.log('');
  console.log('─'.repeat(50));
  console.log('  输入 ✓ 使用优化版本 / 输入 ✗ 保持原文');
  console.log('─'.repeat(50));
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('');
    console.log('  Claude Prompt Optimize - /cpo 指令');
    console.log('');
    console.log('  用法:');
    console.log('    /cpo <原始提示词>');
    console.log('    /cpo --code   <原始提示词>   (代码优化, 默认)');
    console.log('    /cpo --doc    <原始提示词>   (文档生成)');
    console.log('    /cpo --analysis <原始提示词>  (分析设计)');
    console.log('    /cpo --debug  <原始提示词>   (调试排查)');
    console.log('');
    console.log('  说明: 自动复用 Claude Code 的 API 配置，无需额外设置');
    console.log('');
    return;
  }

  const { strategy, text } = parseArgs(args);

  if (!text) {
    console.error('错误: 请输入需要优化的提示词');
    process.exit(1);
  }

  try {
    const result = await optimizePrompt(text, strategy);
    printResult(result);
  } catch (err) {
    console.error(`错误: ${err.message}`);
    process.exit(1);
  }
}

main();
