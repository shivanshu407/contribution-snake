# 🐍 Contribution Snake

Animated SVG snake that eats your GitHub contribution graph — powered by the GitHub GraphQL API.

![Contribution Snake](https://contribution-snake-sigma.vercel.app/api?username=shivanshu407&palette=dark)

---

## ✨ Features

- **Animated snake** traverses your entire contribution grid in a zigzag pattern
- **Cells get eaten** — contribution cells fade away as the snake passes through
- **Private contributions included** — uses GraphQL API with token
- **3 palettes** — dark, light, purple
- **Pure CSS animation** — works everywhere SVGs render (GitHub README, etc.)
- **Serverless** — deploys to Vercel with zero config

---

## 🚀 Quick Start

### Use it directly

```markdown
![Snake](https://contribution-snake-sigma.vercel.app/api?username=YOUR_USERNAME)
```

### Deploy your own

1. **Fork** this repo
2. **Deploy** to [Vercel](https://vercel.com/new)
3. Add `GITHUB_TOKEN` environment variable (needs `read:user` scope)
4. Done!

---

## 📐 Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | **Required.** GitHub username | — |
| `palette` | Color palette: `dark`, `light`, `purple` | `dark` |
| `cache_seconds` | Cache duration (60–86400) | `300` |

### Examples

```markdown
<!-- Dark (default) -->
![Snake](https://contribution-snake-sigma.vercel.app/api?username=shivanshu407)

<!-- Light -->
![Snake](https://contribution-snake-sigma.vercel.app/api?username=shivanshu407&palette=light)

<!-- Purple -->
![Snake](https://contribution-snake-sigma.vercel.app/api?username=shivanshu407&palette=purple)
```

---

## 📄 License

[MIT](LICENSE) — built by [@shivanshu407](https://github.com/shivanshu407)
