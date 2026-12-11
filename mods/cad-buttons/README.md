# cad-buttons

Две кнопки над полем ввода Claude Code: «📐 AutoCAD» и «🏠 SketchUp». Нажатие отправляет Claude готовое
задание: для AutoCAD — проверить подключение (MCP), запустить программу при необходимости, показать
открытые чертежи и спросить задачу; для SketchUp — открыть программу и проверить подключение.
То же самое делают команды `/autocad` и `/sketchup`. Текст каждого задания можно поменять:
`/plugin configure cad-buttons@ai-in-mask`.

```bash
claude plugin marketplace add nodirghaffori/ai_in_mask --scope user
claude plugin install cad-buttons@ai-in-mask --scope user
```
