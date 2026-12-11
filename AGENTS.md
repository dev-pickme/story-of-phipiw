# Repository workflow

- Make requested code and configuration changes directly on `main`.
- Push completed changes to `origin main` when GitHub authentication and the remote are configured.
- Do not deploy after ordinary changes. Deploy only when the user types `/deploy` in this chat.
- `/deploy` means deploy the current `main` branch to Vercel Production and report its URL.
