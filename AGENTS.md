# Repository workflow

- Before each requested code or configuration change, create a fresh branch from the latest `main` using `codex/<short-task-name>`.
- Keep changes off `main`. Push the completed branch to `origin` when GitHub authentication and the remote are configured.
- Do not merge branches unless the user asks.
- Do not deploy after ordinary changes. Deploy only when the user types `/deploy` in this chat.
- `/deploy` means deploy the current branch to a Vercel Preview deployment and report its URL. Promote to Production only when the user explicitly asks for production.
