# Bieji AI Skills

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

[![GitHub stars](https://img.shields.io/github/stars/benabcben/bieji-codex-skills?style=social)](https://github.com/benabcben/bieji-codex-skills/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

这个仓库发布两项可复用的 AI 资产：

| 资产 | 使用界面 | 用途 |
|---|---|---|
| `knowledge-card-maker` | Codex Skill | 把书籍、文章、课程和笔记转化为可审阅的 Anki 或 SuperMemo 卡片草稿 |
| `weread-web-gpt` | ChatGPT 自定义 GPT 与 GPT Actions | 通过只读网页桥接查询所有者的微信读书书籍、书架、进度、划线、想法、书评、统计和推荐 |

## 微信读书网页版架构

![微信读书网页版架构](./docs/weread-web-architecture.zh-CN.png)

公开包包含自定义 GPT Instructions、OpenAPI Schema 和 Vercel actions bridge 源码。之前误放的本地直连微信读书 Skill 已经移除。

## 中英文切换

1. 使用页面顶部的语言入口切换仓库文档。
2. 部署后的 bridge 首页提供持久化的 `中文` 与 `English` 切换按钮。
3. 自定义 GPT 默认跟随用户当前使用的语言。
4. 输入 `切换中文` 或 `Switch to English` 可以覆盖当前语言。

## 知识制卡 Skill

这个 Skill 以 SuperMemo 完整 20 条知识表述规则为质量基线，强调原子化提取、辨析和迁移，并在任何 Anki 写入前先交付可审阅草稿。

### 在仓库内使用

克隆仓库并从仓库目录启动 Codex，Codex 会发现 `.agents/skills` 中的 Skill。

```bash
git clone https://github.com/benabcben/bieji-codex-skills.git
cd bieji-codex-skills
```

### 安装到个人目录

```bash
mkdir -p "$HOME/.agents/skills"
cp -R .agents/skills/knowledge-card-maker "$HOME/.agents/skills/"
```

调用示例：

```text
$knowledge-card-maker 把这段材料转化为适合长期复习的高质量卡片草稿。
```

## 微信读书网页版 GPT 配置

相关文件位于 [`weread-web-gpt`](./weread-web-gpt)。

### 1. 部署 bridge

把 `weread-web-gpt/actions-bridge` 作为独立 Vercel 项目部署，在服务端配置两个环境变量：

```text
WEREAD_API_KEY=你自己的微信读书Key
ACTION_TOKEN=一段新生成的随机长Token
```

不要把这两个值提交到 Git、Issue、截图或聊天中。

### 2. 配置自定义 GPT

1. 在 ChatGPT 中新建或编辑自定义 GPT。
2. 把 [`GPT-INSTRUCTIONS.md`](./weread-web-gpt/GPT-INSTRUCTIONS.md) 粘贴到 Instructions。
3. 新建 Action 并粘贴 [`openapi.yaml`](./weread-web-gpt/openapi.yaml)。
4. 把 `servers.url` 替换为部署后的 HTTPS 域名。
5. Action Authentication 选择 API Key，鉴权类型选择 Bearer。
6. 填入 `ACTION_TOKEN`，不要在 GPT 编辑器中填写 `WEREAD_API_KEY`。
7. 测试“搜索三体”和“Switch to English”。

## 安全与共享边界

bridge 只允许显式声明的只读接口，由服务端注入 `skill_version`，拒绝模型传入身份与密钥字段，并限制请求体、响应体和调用时长，同时发送 `no-store` 安全响应头。

每位使用者都应部署独立 bridge 并使用自己的微信读书 Key。使用固定所有者 Key 的共享 GPT，可能把所有者的书架、划线、想法、进度和阅读统计暴露给所有获准调用者。没有真正的逐用户认证和 Key 隔离时，应保持 GPT 私有。

## 项目结构

```text
.
├── .agents/skills/knowledge-card-maker/
├── weread-web-gpt/
│   ├── GPT-INSTRUCTIONS.md
│   ├── openapi.yaml
│   └── actions-bridge/
├── docs/
├── README.md
└── README.zh-CN.md
```

## 参与改进

如果遇到可复现的 bridge 故障、字段语义不清或具体制卡质量问题，可以创建 Issue。发布前必须移除密钥、私人笔记、划线和个人身份信息。

如果这个项目对你有帮助，可以点击 GitHub Star，方便以后找到，也帮助更多人发现它。

## 许可

采用 MIT License，详见 [LICENSE](LICENSE)。
