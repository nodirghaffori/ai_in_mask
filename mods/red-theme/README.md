# red-theme

Красная тема для Claude Code в десктопном и мобильном приложении: тёплые красноватые фоны,
малиновые акценты, свои оттенки для светлого и тёмного режима. Терминал темы не рисует.

```bash
claude plugin marketplace add nodirghaffori/ai_in_mask --scope user
claude plugin install red-theme@ai-in-mask --scope user
```

Цвета задаются в `hooks/colors.ts`. Чтобы вернуть обычный вид: `claude plugin disable red-theme@ai-in-mask`.
