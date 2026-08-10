# Bieji Codex Skills

[![GitHub stars](https://img.shields.io/github/stars/benabcben/bieji-codex-skills?style=social)](https://github.com/benabcben/bieji-codex-skills/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Two reusable Codex skills for turning knowledge into durable memory and connecting Codex to WeRead reading data.

两个可复用的 Codex Skill：把知识转化为长期记忆，并让 Codex 读取微信读书数据。

## Skills

| Skill | Purpose | External dependency |
|---|---|---|
| `knowledge-card-maker` | Create reviewable, atomic, transferable Anki or SuperMemo card drafts from books, articles, courses, and notes | None |
| `weread-skills` | Search books and read shelf, notes, highlights, reviews, recommendations, progress, and reading statistics | A valid `WEREAD_API_KEY` |

## Why these skills

### Knowledge Card Maker

1. Uses the complete SuperMemo 20 rules as a quality baseline.
2. Optimizes for retrieval, discrimination, transfer, and long term review cost.
3. Produces a reviewable draft first.
4. Never writes to Anki unless the user explicitly authorizes it.

### WeRead Skills

1. Uses the WeRead Agent API Gateway contract.
2. Keeps business parameters flat and reports `skill_version` on every request.
3. Reads book search, shelf, notes, highlights, reviews, recommendations, progress, and statistics.
4. Uses returned deep links and documented field meanings instead of guessing.
5. This public release is read only and contains no API key or personal reading data.

## Install

### Repository use

Clone the repository, open Codex from inside it, and Codex will discover the skills under `.agents/skills`.

```bash
git clone https://github.com/benabcben/bieji-codex-skills.git
cd bieji-codex-skills
```

Invoke either skill explicitly:

```text
$knowledge-card-maker 将这段材料做成适合长期复习的卡片草稿
$weread-skills 查看我这个月的阅读统计
```

### User level install

```bash
mkdir -p "$HOME/.agents/skills"
cp -R .agents/skills/knowledge-card-maker "$HOME/.agents/skills/"
cp -R .agents/skills/weread-skills "$HOME/.agents/skills/"
```

Restart Codex after installing or updating a skill.

## WeRead setup and privacy

Set your key locally. Never commit it to a repository or paste a real key into an issue.

```bash
export WEREAD_API_KEY="<your-key>"
```

Requests made by `weread-skills` are sent to `https://i.weread.qq.com/api/agent/gateway`. The key is bound to the user's WeRead identity, so anyone who receives it may be able to read data available to that identity. Users are responsible for obtaining a valid key and complying with WeRead terms and applicable law.

The names and trademarks of WeRead, Anki, SuperMemo, OpenAI, and Codex belong to their respective owners. This repository is an independent community project.

## Project structure

```text
.agents/skills/
├── knowledge-card-maker/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/
└── weread-skills/
    ├── SKILL.md
    ├── agents/openai.yaml
    └── references/
```

## Contributing

Open an issue for reproducible bugs, unclear field semantics, or a concrete card quality failure. Do not include credentials, private notes, book highlights, or personal identifiers.

If this repository helps your learning workflow, use the GitHub Star button to bookmark it and help more people discover it.

## License

MIT. See [LICENSE](LICENSE).
