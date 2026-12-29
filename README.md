# Chat to Poll for Telegram Web A

A group has already suggested three places for lunch. Select the suggestions to use them as editable options in the existing poll editor.

[Watch the 18-second video](media/demo.mp4) · [Integration patch](changes.patch) · [UI source](Sources/src/components/middle/MessageSelectToolbar.tsx) · [Tests](Sources/src/global/helpers/pollSelection.test.ts)

<a href="media/demo.mp4"><img src="media/preview.png" width="310" alt="An editable lunch poll prefilled with three suggestions"></a>

Recorded in the modified Telegram Web A interface with a fictional group and an offline test fixture. The video stops before sending. A separate browser test clicks Send and checks the intercepted client action. No live account or delivery was involved.

## Try it

Turn suggestions into an editable group poll. In Studio Club, right-click Juniper Café, choose Select and select The Greenhouse and Harbor Kitchen. Press the poll icon in the selection bar. Type a question, change one option and review the settings. Send is explicit.

### Behavior and boundaries

The selection must contain 2–5 eligible plain-text messages in a writable group thread. The selector checks the client’s poll, forwarding and content-protection rules again on activation. It rejects media, rich entities, temporary or protected content and options longer than 100 UTF-16 units. It folds whitespace, keeps message order, removes duplicates and requires at least two distinct answers within the current app limit. This shortcut excludes private conversations, secret chats, broadcasts and channel direct messages. The existing poll editor handles validation and sending. Only the option text is carried over.

Check that Escape and Discard leave the ordinary Attach → Poll dialog empty. The permission test evaluates the actual selector on copies of a group selection. See https://core.telegram.org/tdlib/docs/classtd_1_1td__api_1_1input_message_poll.html.

## Apply to Web A

Apply changes.patch to the pinned upstream below. Sources/ contains the full modified files from the standalone change for inspection. WEB_A_REVISION records the tested standalone Web A commit in the development workspace. Only the patch belongs in the client. The verification directory is for offline review.

### Linux or macOS

From a clean clone of this repository with Git, Node.js and npm installed, run the following in Bash. The public upstream checkout is pinned to the revision used for this contribution.

```bash
set -e
git init web-a
cd web-a
git remote add origin https://github.com/Ajaxy/telegram-tt.git
git fetch --depth 1 origin 5ccf8da8192c3013ef64609d4624dc94b33a3c6a
git checkout --detach FETCH_HEAD
git apply --check ../changes.patch
git apply ../changes.patch
npm ci --no-audit --no-fund
mkdir -p tests
test -f tests/init.ts || cp ../verification/init.ts tests/init.ts
APP_ENV=test npm run build:dev -- --outDir ../client-build
npm test
```

To run the optional offline UI check, continue in the same directory. It requires Python 3.12 and a Chromium build capable of decoding H.264 for video tests.

```bash
python3 -m venv ../review-env
source ../review-env/bin/activate
python -m pip install playwright==1.62.0
python -m playwright install chromium
python ../verification/builder.py
python ../verification/test_ui.py
python ../verification/negatives.py
```

### Windows

Run the following in PowerShell 7 from the directory containing this README. Use a short local path and a new checkout. Git, Node.js and npm are required. The upstream package requests Node ^24.15 or ^26 and npm ^12. This review used Linux, Node 24.24.0 and npm 11.21.3, which emitted an engine warning. The lockfile and production dependencies are unchanged. The first fetch, npm install and Playwright setup need network access.

```powershell
git init web-a
Set-Location web-a
git remote add origin https://github.com/Ajaxy/telegram-tt.git
git fetch --depth 1 origin 5ccf8da8192c3013ef64609d4624dc94b33a3c6a
git checkout --detach FETCH_HEAD
npm ci --no-audit --no-fund
if (!(Test-Path tests/init.ts)) {
  New-Item -ItemType Directory -Force tests | Out-Null
  Copy-Item ../verification/init.ts tests/init.ts
}
npm test
git apply --check ../changes.patch
git apply ../changes.patch
$env:APP_ENV = "test"
npm run build:dev -- --outDir ../client-build
npm test
```

The pinned public checkout references a missing, ignored tests/init.ts. The one-line setup file imports the installed jest-dom matchers for Vitest. It stays outside the change. Expect 167 tests at baseline and 170 after patching. The client build runs in development mode with APP_ENV=test. It does not require a Telegram account. A normal live dev server has separate prerequisites in the upstream README.

### Exercise the UI locally

Use an empty checkout with no Telegram environment variables or account data. Continue from web-a with Python 3.12 and an H.264-capable Chromium build. These optional review tools stay outside the client change.

```powershell
python -m venv ../review-env
$py = "../review-env/Scripts/python.exe"
& $py -m pip install playwright==1.62.0
& $py -m playwright install chromium
$env:PYTHONUTF8 = "1"
& $py ../verification/builder.py
& $py ../verification/test_ui.py
& $py ../verification/negatives.py
& $py ../verification/review.py poll
```

The Vite review build uses the patched MiddleColumn, Composer, dialogs and actual UI events. It mounts a fictional group, injects a fixed clock in Europe/Moscow and replaces the backend with an in-memory action recorder. The test server listens on 127.0.0.1 port 1235. The Playwright context blocks external HTTP, WebSockets and service workers. Run only one review command at a time. Press Enter in the terminal to close an interactive preview. Add --dark for dark mode. Keep verification outside the app and never deploy its output. The builder temporarily stages three files at the checkout root, refusing to overwrite them.

Headless UI checks used Playwright Python 1.62.0 with a separate Chromium binary from @sparticuz/chromium 158.0.1. Set CHROMIUM_PATH to a local compatible executable if your Playwright browser lacks H.264. The PowerShell instructions and headed mode have not been tested on Windows. The recorded work was verified on Chromium in Linux. No live delivery, iOS Safari, physical iPhone or production deployment was tested.

### Attribution

Independent contribution for Telegram Web A 13.0.9. Based on [Ajaxy/telegram-tt](https://github.com/Ajaxy/telegram-tt/tree/5ccf8da8192c3013ef64609d4624dc94b33a3c6a) by Alexander Zinchuk and contributors. Changes dated 2026-12-29. Source, modifications and review code are provided under GPL-3.0-or-later. See LICENSE. Upstream copyright and third-party notices remain applicable. This work is unaffiliated with Telegram.
