# ⚡ MiMo DevTools

AI-powered developer toolkit built on **Xiaomi MiMo-V2.5-Pro** model. A comprehensive suite of AI coding tools accessible from your browser.

🔗 **Live Demo:** [https://kofkdk.github.io/mimo-devtools/](https://kofkdk.github.io/mimo-devtools/)

![Powered by Xiaomi MiMo](https://img.shields.io/badge/Powered%20by-Xiaomi%20MiMo--V2.5--Pro-6c5ce7)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

| Tool | Description |
|------|-------------|
| 💬 **Dev Chat** | Conversational AI coding assistant with context memory |
| 🧠 **Code Explainer** | Paste code, get clear step-by-step explanations |
| 🐛 **Bug Finder** | Detect bugs, security issues, and edge cases |
| 📝 **Docs Generator** | Auto-generate documentation (JSDoc, docstrings) |
| 🔄 **Code Converter** | Convert between 12 programming languages |
| 🚀 **Code Optimizer** | Performance analysis and optimization suggestions |
| ✨ **Code Generator** | Describe what you need → get production-ready code |
| 🧪 **Test Generator** | Generate comprehensive unit tests automatically |

## Tech Stack

- **Frontend:** React 18 + Vite 8
- **AI Model:** Xiaomi MiMo-V2.5-Pro (1T params, 42B active, 1M context)
- **API:** OpenAI-compatible endpoint via MiMo Platform
- **Deployment:** GitHub Pages (static SPA)
- **Styling:** Custom CSS with dark theme

## How It Works

```
User Input → MiMo-V2.5-Pro API → Structured AI Response → Rendered Output
```

The app calls the Xiaomi MiMo API directly from the browser using the user's API key (stored locally in localStorage). No backend server needed — fully client-side.

## Quick Start

```bash
git clone https://github.com/kofkdk/mimo-devtools.git
cd mimo-devtools
npm install
npm run dev
```

Then enter your MiMo API key from [platform.xiaomimimo.com](https://platform.xiaomimimo.com).

## Deployment

```bash
npm run build
npm run deploy  # deploys to GitHub Pages
```

## Supported Languages (Code Converter)

Python, JavaScript, TypeScript, Java, Go, Rust, C++, C#, Ruby, PHP, Swift, Kotlin

## API Usage

This project uses the MiMo-V2.5-Pro model which offers:
- **1T total parameters** with 42B active per inference
- **1M extended context window** for large codebases
- **Agent-level performance** matching Claude Opus 4.6
- **OpenAI-compatible API** — drop-in replacement

## Use Cases

- **Learning** — Understand unfamiliar code instantly
- **Code Review** — Automated bug detection before PR
- **Documentation** — Never write docs manually again
- **Migration** — Convert legacy code to modern languages
- **Testing** — Generate test suites in seconds
- **Prototyping** — Go from idea to code instantly

## License

MIT

## Acknowledgments

Built with [Xiaomi MiMo API Platform](https://platform.xiaomimimo.com) as part of the **MiMo Orbit 100T Token Creator Incentive Program**.
