# GitHub and Vercel setup

The GitHub account connected to Vercel is `dev-pickme`. No repository with this project name was found. This workspace has a local Git repository with `main` and the setup branch `codex/github-vercel-setup`.

The current environment has no `gh` executable and no GitHub credential in Git Credential Manager, so it cannot create or push the remote repository yet. Once GitHub CLI is installed and authenticated on the local machine, run:

```powershell
gh auth login
.\setup-github.ps1
```

The script creates `dev-pickme/story-of-phipiw` as a private repository and pushes both branches. It refuses to replace an unrelated `origin` remote.

After the repository exists, `/deploy` in this chat deploys the active branch to Vercel Preview. The Vercel account is connected to GitHub, but the Vercel project should be linked after the repository has been created.
