# Deploy Formwise using your own GitHub account

These steps keep GitHub authentication entirely under your control. The application is configured for a repository named exactly `fitness-planner` and will be published at:

`https://rsingh1996.github.io/fitness-planner/`

## 1. Create the empty repository

While signed in to GitHub as `Rsingh1996`, create a new repository named `fitness-planner`.

- Choose **Public** if you want the website to be publicly accessible using standard GitHub Pages.
- Do not initialize it with a README, `.gitignore`, or license because those files already exist locally.

## 2. Push the local project yourself

Open PowerShell and run:

```powershell
Set-Location 'C:\Users\singhr22\My Learning\fitness-planner'
git init -b main
git add .
git commit -m "Deploy Formwise fitness planner"
git remote add origin https://github.com/Rsingh1996/fitness-planner.git
git push -u origin main
```

Git will ask you to authenticate using your own GitHub sign-in. Codex does not need your password or token.

If Git asks for commit identity, set it first using the email associated with your GitHub account:

```powershell
git config user.name "Rsingh1996"
git config user.email "YOUR_GITHUB_EMAIL"
```

Then repeat the `git commit` and `git push` commands.

## 3. Enable GitHub Pages

In the new repository:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Open the repository's **Actions** tab and wait for **Deploy to GitHub Pages** to finish.
4. Visit `https://rsingh1996.github.io/fitness-planner/`.

## Future updates

After making changes locally:

```powershell
git add .
git commit -m "Update fitness planner"
git push
```

Every push to `main` automatically runs the tests/build workflow and deploys the new `dist` artifact.

## Important repository-name rule

The current Vite base path is `/fitness-planner/`. If you choose a different repository name, update `base` in `vite.config.ts` to match that exact name before building or pushing.

## Exercise-media note

The application visibly attributes ExerciseGymGifsDB. Its upstream repository says individual GIF rights belong to their respective authors, so review those rights before treating this prototype as a commercial production service.
