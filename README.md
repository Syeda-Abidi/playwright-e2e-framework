# Playwright E2E Test Automation Framework

![Playwright Tests](https://github.com/Syeda-Abidi/playwright-e2e-framework/actions/workflows/playwright.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.x-2EAD33?logo=playwright&logoColor=white)

A production-style end-to-end test framework built with **Playwright** and **TypeScript**, testing the public demo shop [Sauce Demo](https://www.saucedemo.com).

It shows how I structure UI automation for real teams: maintainable page objects, reusable fixtures, data-driven tests, cross-browser runs and a parallel CI pipeline with published reports.

📊 **Latest test report:** https://syeda-abidi.github.io/playwright-e2e-framework/

---

## Highlights

| Area | What's implemented |
|---|---|
| Architecture | Page Object Model with a shared `BasePage`, custom fixtures that inject page objects |
| Speed | Login once via a setup project + `storageState`, fully parallel tests, CI sharding (3 shards) |
| Coverage | Login, inventory sorting, cart, checkout (happy path, totals calculation, form validation), product detail page |
| Data-driven | Negative login and checkout cases generated from data tables |
| Known defects | Findings on the demo app documented as expected-failure tests (`test.fail`), so CI stays green until the bug is fixed |
| Visual data checks | Image colour analysis in the browser (canvas pixel sampling) to verify a product photo matches its title |
| Cross-browser | Cross-browser | Chromium, Firefox and mobile (Pixel 7) projects |
| Test selection | Tags `@smoke` and `@regression`, run with `--grep` |
| Debugging | Trace on first retry, screenshot and video on failure |
| CI/CD | GitHub Actions: lint → typecheck → sharded tests → merged HTML report → GitHub Pages; nightly schedule |
| Code quality | Strict TypeScript, ESLint with `eslint-plugin-playwright` (blocks `waitForTimeout` and `test.only`) |

## Project structure

```
├── .github/workflows/playwright.yml   # CI pipeline
├── src/
│   ├── pages/            # Page objects (BasePage, LoginPage, InventoryPage, CartPage, CheckoutPage, ProductDetailPage)
│   ├── fixtures/         # Custom Playwright fixtures
│   ├── utils/            # Helpers (image colour analysis)
│   └── data/             # Test users and test data
├── tests/
│   ├── setup/            # Authentication setup (runs before browser projects)
│   └── e2e/              # Test specs
├── playwright.config.ts
└── eslint.config.mjs
```

## Getting started

```bash
git clone https://github.com/Syeda-Abidi/playwright-e2e-framework.git
cd playwright-e2e-framework
npm ci
npx playwright install --with-deps
cp .env.example .env
```

## Running tests

```bash
npm test                    # all tests, all browsers
npm run test:smoke          # only @smoke tests
npm run test:regression     # only @regression tests
npm run test:headed         # watch tests run in Chromium
npm run test:ui             # Playwright UI mode
npm run report              # open the last HTML report
```

## Design decisions

- **Locators:** `getByTestId` with `testIdAttribute: 'data-test'` and role-based locators. They are stable and independent of CSS changes. No XPath.
- **No hard waits:** only web-first assertions (`toHaveText`, `toHaveURL`). ESLint fails the build on `waitForTimeout`.
- **Authentication via setup project:** the UI login runs once, then the session is reused. Login is still covered by dedicated tests that start logged out.
- **Fixtures instead of `new Page()` in every test:** tests declare what they need, which keeps them short and readable.
- **Assertions stay in tests, not in page objects:** page objects describe *how* to interact, tests describe *what* is expected.
- **Secrets from environment:** the password is read from `.env` / CI secrets, not hard-coded in tests.
- **Firefox runs in CI only:** Playwright's Firefox build does not start on my local macOS version, so locally the suite runs on Chromium and mobile Chrome. The Linux CI runner executes all browsers, so cross-browser coverage is kept.
- **Known defects as expected failures:** a test that describes the *correct* behaviour is marked with `test.fail()`. The pipeline stays green while the bug exists and turns red when it is fixed, which is the signal to remove the marker.

## Findings on the demo app

While writing the product detail tests I reviewed `inventory-item.html?id=3` ("Test.allTheThings() T-Shirt (Red)") and noted three observations. Sauce Demo is a practice app, and the first one is probably an intentional joke by Sauce Labs, so I treat these as findings, not as proven defects.

| # | Finding | Automated check |
|---|---|---|
| 1 | The product title reads like code (`Test.allTheThings()`) and is not human readable | `product title is human readable` (expected failure) |
| 2 | The title says "Red", but the photo shows a red-orange shirt (measured hue ≈ 12°, where 0° is red and 30° is orange) | `product photo colour matches the colour in the title` (expected failure) |
| 3 | The photo shows a long-sleeve sweatshirt, but the title and description say T-shirt | Not automated (garment type is hard to verify reliably); reported manually |

How check 2 works: the test draws the product photo onto a small canvas in the browser, reads its pixels, ignores grey and dark pixels, and takes the median hue of the coloured ones. The photo passes if that hue is within ±8° of red. The tolerance is a documented threshold (`RED_TOLERANCE` in the spec) and would be agreed with design in a real team.

### Findings per user type

The same 7 checks run for every Sauce Demo user. `standard_user` is the control (all checks pass), so a failure for another user is a finding. Findings are recorded in `src/data/known-defects.ts` as expected failures.

| User | Finding |
|---|---|
| `problem_user` | All products show the same placeholder image; sorting does nothing; only 3 of 6 products can be added to the cart and one cannot be removed; in checkout the last name is typed into the first-name field |
| `error_user` | Sorting shows a "Sorting is broken!" alert; only 3 of 6 products can be added and one cannot be removed; the last-name field stays empty and the order is not confirmed |
| `performance_glitch_user` | Products appear about 5.2 s after login (normal: under 1 s) and sorting takes about 6 s more than for a normal user |
| `visual_user` | All prices are wrong and change on every page load; the sort order is therefore wrong |

## Troubleshooting

**Firefox does not start on macOS** (`browserType.launch: Failed to launch the browser process`, or Firefox shows "Profile Missing"):
Firefox could not access its temporary profile folder. On macOS 27 this was fixed by giving the terminal app
access to files in System Settings → Privacy & Security → Full Disk Access → switch on your terminal app (Terminal, iTerm or VS Code). Restart the terminal and run the tests again.

## How this was built

I designed the test strategy and reviewed, ran and debugged every test myself, including the triage
of the demo-app findings. I used Claude (Anthropic) as a pair-programming assistant for scaffolding
code, CI configuration and documentation.

## Roadmap

- [ ] Visual regression tests with `toHaveScreenshot()`
- [ ] Accessibility checks with `@axe-core/playwright`
- [ ] API-level setup (seed data through API instead of UI)
- [ ] Allure reporting

## Author

**Syeda Abidi**, Senior QA & Test Automation Lead · [LinkedIn](https://www.linkedin.com/in/syeda-abidi/)
