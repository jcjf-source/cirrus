// Keep the game capture and the two portable editions on the same graphics settings.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

function launch(software = false) {
  return chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: [
      '--mute-audio',
      '--disable-dev-shm-usage',
      ...(software
        ? [
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu-rasterization',
          ]
        : []),
    ],
  });
}

// Exercise a single document either as a download or on an isolated
// origin. Reject any resource the user would have to fetch separately.
async function offline(file, options, verify) {
  const browser = await launch(options.software);
  try {
    const page = await browser.newPage({
      hasTouch: !!options.phone,
      isMobile: !!options.phone,
      viewport: options.phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(900000);
    const errors = [];
    const url = options.local ? pathToFileURL(file).href : 'https://ivory.invalid/index.html';
    const report = message => {
      const problem = message.slice(0, 300);
      console.error(problem);
      errors.push(problem);
    };
    page.on('pageerror', error => report(error.message));
    page.on('console', msg => {
      if (msg.type() === 'error') report(msg.text());
    });
    await page.route('**/*', request => {
      const dest = request.request().url();
      if (dest === url && request.request().isNavigationRequest()) {
        if (options.local) return request.continue();
        return request.fulfill({ body: fs.readFileSync(file), contentType: 'text/html; charset=utf-8' });
      }
      report('Unpackaged resource ' + dest.slice(0, 150));
      return request.abort();
    });
    await page.addInitScript(() => {
      // Simulate a local tab with no permission to access saved campaigns.
      for (const name of ['localStorage', 'sessionStorage'])
        Object.defineProperty(window, name, {
          configurable: true,
          get() {
            throw new DOMException('No persistent storage', 'SecurityError');
          },
        });
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await verify(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
module.exports = { launch, offline };
