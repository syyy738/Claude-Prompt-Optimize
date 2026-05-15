import { readFileSync, existsSync } from 'fs';
import { homedir } from 'os';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const STRATEGIES = {
  code: {
    name: '代码优化',
    instruction: `你是一个提示词优化专家。你的任务是将用户的原始提示词优化为更精准、机器易读的版本。

优化原则：
1. 去掉所有客套话、语气词、冗余描述
2. 按「任务 + 约束 + 输出格式」的结构重组
3. 使用精确的技术术语
4. 保留所有关键技术约束
5. 输出保持清晰、结构化

直接输出优化后的提示词，不要附加任何解释。`,
  },
  doc: {
    name: '文档生成',
    instruction: `你是一个提示词优化专家。你的任务是将用户的原始提示词优化为更精准、机器易读的版本。

优化原则：
1. 去掉客套话和冗余描述
2. 按「目标 + 输出要求 + 示例」的结构重组
3. 要求回答包含具体示例
4. 覆盖边界情况

直接输出优化后的提示词，不要附加任何解释。`,
  },
  analysis: {
    name: '分析设计',
    instruction: `你是一个提示词优化专家。你的任务是将用户的原始提示词优化为更精准、机器易读的版本。

优化原则：
1. 去掉客套话和冗余描述
2. 按「分析目标 + 评估维度 + 输出要求」的结构重组
3. 加入量化对比要求
4. 要求最终给出推荐方案及理由

直接输出优化后的提示词，不要附加任何解释。`,
  },
  debug: {
    name: '调试排查',
    instruction: `你是一个提示词优化专家。你的任务是将用户的原始提示词优化为更精准、机器易读的版本。

优化原则：
1. 去掉冗余描述
2. 明确区分期望行为 vs 实际行为
3. 按「问题描述 + 补充信息 + 诊断要求」的结构重组
4. 要求逐步诊断、给出可操作修复方案和验证方法

直接输出优化后的提示词，不要附加任何解释。`,
  },
};

const PROVIDER_MAP = {
  anthropic: { format: 'anthropic', defaultModel: 'claude-sonnet-4-20250514' },
  openai: { format: 'openai', defaultModel: 'gpt-4o' },
  deepseek: { format: 'anthropic', defaultModel: 'deepseek-v4-flash' },
};

// ─── Config file ─────────────────────────────────────────────────

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readConfigFile() {
  // Priority: project local > global (~/.claude/) > example template
  const paths = [
    join(PROJECT_ROOT, 'cpo.config.json'),
    join(homedir(), '.claude', 'cpo.config.json'),
    join(PROJECT_ROOT, 'cpo.config.example.json'),
  ];
  for (const configPath of paths) {
    if (existsSync(configPath)) {
      try {
        return JSON.parse(readFileSync(configPath, 'utf-8'));
      } catch {}
    }
  }
  return null;
}

// ─── API config resolution ───────────────────────────────────────

function resolveConfig() {
  const cfg = readConfigFile();

  // custom mode: use cpo.config.json values
  if (cfg && cfg.mode === 'custom' && cfg.custom?.apiKey) {
    const { provider, apiKey, baseURL, model } = cfg.custom;
    const providerInfo = PROVIDER_MAP[provider] || PROVIDER_MAP.anthropic;
    return {
      apiKey,
      baseURL: baseURL || undefined,
      model: model || providerInfo.defaultModel,
      format: providerInfo.format,
    };
  }

  // auto mode: detect from Claude Code
  const env = process.env;
  let apiKey = env.ANTHROPIC_AUTH_TOKEN || env.ANTHROPIC_API_KEY || env.OPENAI_API_KEY;
  let baseURL = env.ANTHROPIC_BASE_URL || env.OPENAI_BASE_URL;
  let model = env.ANTHROPIC_MODEL || env.OPENAI_MODEL;

  if (!apiKey || !baseURL) {
    const settingsPath = join(homedir(), '.claude', 'settings.json');
    if (existsSync(settingsPath)) {
      try {
        const raw = readFileSync(settingsPath, 'utf-8');
        const s = JSON.parse(raw);
        const e = s.env || {};
        apiKey = apiKey || e.ANTHROPIC_AUTH_TOKEN || e.ANTHROPIC_API_KEY || e.OPENAI_API_KEY;
        baseURL = baseURL || e.ANTHROPIC_BASE_URL || e.OPENAI_BASE_URL;
        model = model || e.ANTHROPIC_MODEL || e.OPENAI_MODEL;
      } catch {}
    }
  }

  if (!apiKey) {
    throw new Error(
      '未检测到 API 配置。请在 cpo.config.json 中配置 custom 模式，或确保 Claude Code 已配置 API key。'
    );
  }

  return { apiKey, baseURL, model, format: detectFormat(apiKey, baseURL, model) };
}

function detectFormat(apiKey, baseURL, model) {
  const url = (baseURL || '').toLowerCase();
  const key = (apiKey || '').toLowerCase();
  const mdl = (model || '').toLowerCase();

  if (url.includes('openai') || mdl.startsWith('gpt-') || mdl.startsWith('o1') || mdl.startsWith('o3') || key.startsWith('sk-proj-')) {
    return 'openai';
  }
  return 'anthropic';
}

// ─── API callers ────────────────────────────────────────────────

async function callAnthropic(apiKey, baseURL, model, systemPrompt, userMessage) {
  const url = baseURL
    ? `${baseURL.replace(/\/$/, '')}/messages`
    : 'https://api.anthropic.com/v1/messages';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: model || 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API 错误 (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();
}

async function callOpenAI(apiKey, baseURL, model, systemPrompt, userMessage) {
  const url = baseURL
    ? `${baseURL.replace(/\/$/, '')}/chat/completions`
    : 'https://api.openai.com/v1/chat/completions';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'authorization': `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: model || 'gpt-4o',
      max_tokens: 2048,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API 错误 (${res.status}): ${text}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

// ─── Main ───────────────────────────────────────────────────────

export async function optimizePrompt(original, strategy = 'code') {
  const config = resolveConfig();
  const strategyDef = STRATEGIES[strategy] || STRATEGIES.code;

  let optimized;
  if (config.format === 'openai') {
    optimized = await callOpenAI(config.apiKey, config.baseURL, config.model, strategyDef.instruction, original);
  } else {
    optimized = await callAnthropic(config.apiKey, config.baseURL, config.model, strategyDef.instruction, original);
  }

  return { original, optimized, strategy: strategyDef.name };
}
