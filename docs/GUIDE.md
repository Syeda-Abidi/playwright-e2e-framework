# Step-by-step guide: publishing this project on GitHub

Total time: about 2–4 hours spread over a few sessions.

## Step 1: Install the tools (one time)

1. **Node.js 22 LTS**: https://nodejs.org. Check: `node -v`
2. **Git**: https://git-scm.com. Check: `git -v`
3. **VS Code** with the extensions *Playwright Test for VS Code* and *ESLint*.
4. Configure git with your GitHub identity:
   ```bash
   git config --global user.name "Syeda Abidi"
   git config --global user.email "your-github-email@example.com"
   ```

## Step 2: Create the repository on GitHub

1. Go to https://github.com/new
2. Name: `playwright-e2e-framework`
3. Description: *Production-style E2E test framework with Playwright & TypeScript: POM, fixtures, CI sharding, HTML reports*
4. Public, **no** README / .gitignore / license (the project already has them)
5. Click **Create repository**

## Step 3: Run the project locally

Unzip the project, open the folder in VS Code and run in the terminal:

```bash
npm ci
npx playwright install --with-deps
cp .env.example .env        # Windows: copy .env.example .env
npm run test:smoke          # fast check, then:
npm test
npm run report              # opens the HTML report
```

If a test fails, open the report, click the test and look at the trace and screenshot. Fix the locator in `src/pages/`. Debugging failures like this is real QA work, so describe it in your README or commit messages.

## Step 4: Make it your own (important!)

Recruiters notice copied projects. Before pushing, change at least:

- [ ] Your LinkedIn URL at the bottom of `README.md`
- [ ] Add **2–3 tests of your own**. Ideas:
  - `problem_user` shows wrong product images. Write a test that detects this.
  - Cart contents survive a page reload
  - Product detail page shows the same price as the list
- [ ] Rename anything you'd name differently. You must be able to explain every line in an interview.

## Step 5: Push to GitHub

```bash
git init
git add .
git commit -m "feat: Playwright + TypeScript E2E framework with POM, fixtures and CI"
git branch -M main
git remote add origin https://github.com/Syeda-Abidi/playwright-e2e-framework.git
git push -u origin main
```

GitHub asks for a login. Use the browser sign-in or a Personal Access Token, not your password.

**Tip:** Commit in small, meaningful steps (`feat: add checkout tests`, `ci: add sharding`) rather than one big commit. A clean history shows how you work.

## Step 6: Enable the test report on GitHub Pages

1. Repository → **Settings** → **Pages**
2. Under *Build and deployment* → *Source*, choose **GitHub Actions**
3. Go to the **Actions** tab. The workflow runs on every push. When it is green, the report is live at
   `https://syeda-abidi.github.io/playwright-e2e-framework/`

## Step 7: Polish the repository page

- Click the ⚙️ next to *About* (right side of the repo page):
  - Website: the GitHub Pages link above
  - Topics: `playwright` `typescript` `test-automation` `e2e-testing` `qa` `page-object-model` `github-actions`
- **Pin** the repo on your profile (Profile → *Customize your pins*)

## Step 8: Use it in your job search

- In your CV under *Projects*: "Playwright/TypeScript E2E framework: POM, fixtures, 3-way CI sharding, published reports · github.com/Syeda-Abidi/playwright-e2e-framework"
- Add it to the *Featured* section on LinkedIn, with a short post about one design decision
- Prepare to explain in interviews: why `storageState`, why no hard waits, how sharding works, how you would scale it to 1,000 tests

## Step 9: Keep it alive (one item per week)

Work through the *Roadmap* in the README. Each finished item is a commit, a green build and something new to talk about:

1. Visual tests (`toHaveScreenshot`)
2. Accessibility with `@axe-core/playwright` (relevant for the BFSG in Germany)
3. API setup with Playwright's `request` fixture
4. Allure report
