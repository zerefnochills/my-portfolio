/**
 * E2E Test Harness for Portfolio Modernization
 * Provides Headless Chrome CDP controller, static HTTP server,
 * network logger, viewport emulator, and test assertion reporter.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

class AssertionReporter {
  constructor() {
    this.results = [];
    this.tiers = {
      1: { name: 'Layout on every screen size', assertions: 0, passed: 0, failed: 0 },
      2: { name: 'Scenes, Zeref and play', assertions: 0, passed: 0, failed: 0 },
      4: { name: 'Phones, foldables and tablets', assertions: 0, passed: 0, failed: 0 },
      3: { name: 'Other pages, links and files', assertions: 0, passed: 0, failed: 0 }
    };
  }

  record(tier, feature, name, passed, details = {}) {
    const record = {
      tier,
      feature,
      name,
      passed: Boolean(passed),
      details,
      timestamp: new Date().toISOString()
    };
    this.results.push(record);
    if (this.tiers[tier]) {
      this.tiers[tier].assertions++;
      if (passed) {
        this.tiers[tier].passed++;
      } else {
        this.tiers[tier].failed++;
      }
    }
    const icon = passed ? '\x1b[32m✔\x1b[0m' : '\x1b[31m✖\x1b[0m';
    const statusText = passed ? '\x1b[32mPASS\x1b[0m' : '\x1b[31mFAIL\x1b[0m';
    console.log(`  ${icon} [T${tier}][${feature}] ${name} -> ${statusText}`);
    if (!passed && details.error) {
      console.log(`     \x1b[33mReason:\x1b[0m ${details.error}`);
      if (details.expected !== undefined && details.actual !== undefined) {
        console.log(`     \x1b[33mExpected:\x1b[0m ${JSON.stringify(details.expected)}`);
        console.log(`     \x1b[33mActual:\x1b[0m   ${JSON.stringify(details.actual)}`);
      }
    }
  }

  summary() {
    const totalAssertions = this.results.length;
    const totalPassed = this.results.filter(r => r.passed).length;
    const totalFailed = totalAssertions - totalPassed;

    return {
      totalAssertions,
      totalPassed,
      totalFailed,
      successRate: totalAssertions > 0 ? ((totalPassed / totalAssertions) * 100).toFixed(1) + '%' : '0%',
      tiers: this.tiers,
      failures: this.results.filter(r => !r.passed)
    };
  }
}

class TestHarness {
  constructor(rootDir = path.resolve(__dirname, '../..')) {
    this.rootDir = rootDir;
    this.server = null;
    this.serverPort = 0;
    this.chromeProcess = null;
    this.cdpPort = 0;
    this.ws = null;
    this.msgId = 1;
    this.pendingCallbacks = new Map();
    this.tempUserDataDir = null;
    this.networkLog = [];
    this.consoleLogs = [];
    this.consoleErrors = [];
    this.reporter = new AssertionReporter();
  }

  async startServer(port = 0) {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        let reqPath = decodeURI(req.url.split('?')[0]);
        if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
        const normalized = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
        const filePath = path.join(this.rootDir, normalized);

        fs.stat(filePath, (err, stats) => {
          if (err || !stats.isFile()) {
            this.networkLog.push({
              url: req.url,
              method: req.method,
              status: 404,
              time: Date.now()
            });
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not Found');
            return;
          }
          const ext = path.extname(filePath).toLowerCase();
          const contentType = MIME_TYPES[ext] || 'application/octet-stream';
          this.networkLog.push({
            url: req.url,
            method: req.method,
            status: 200,
            contentType,
            size: stats.size,
            time: Date.now()
          });
          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': stats.size,
            'Access-Control-Allow-Origin': '*'
          });
          fs.createReadStream(filePath).pipe(res);
        });
      });

      this.server.on('error', reject);
      this.server.listen(port, '127.0.0.1', () => {
        this.serverPort = this.server.address().port;
        resolve(this.serverPort);
      });
    });
  }

  locateChrome() {
    const candidates = [
      process.env.CHROME_PATH,
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
    ];
    for (const c of candidates) {
      if (c && fs.existsSync(c)) return c;
    }
    throw new Error('No supported Chrome or Edge browser executable found on system');
  }

  async launchChrome() {
    const chromePath = this.locateChrome();
    this.tempUserDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-portfolio-cdp-'));
    this.cdpPort = 9222 + Math.floor(Math.random() * 500);

    const args = [
      '--headless=new',
      `--remote-debugging-port=${this.cdpPort}`,
      `--user-data-dir=${this.tempUserDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--disable-extensions',
      '--disable-sync',
      '--window-size=1440,900',
      'about:blank'
    ];
    // Chrome refuses to start as root on Linux without this flag
    if (process.getuid && process.getuid() === 0) args.unshift('--no-sandbox');

    this.chromeProcess = spawn(chromePath, args, { stdio: 'ignore' });

    // Poll until debugging port is alive and retrieve page target
    let connected = false;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${this.cdpPort}/json`);
        if (res.ok) {
          const targets = await res.json();
          const pageTarget = targets.find(t => t.type === 'page') || targets[0];
          if (pageTarget && pageTarget.webSocketDebuggerUrl) {
            this.ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
            await new Promise((r, rej) => {
              this.ws.onopen = r;
              this.ws.onerror = rej;
            });
            connected = true;
            break;
          }
        }
      } catch (err) {
        await new Promise(r => setTimeout(r, 150));
      }
    }

    if (!connected) {
      throw new Error(`Failed to connect to Chrome DevTools Protocol on port ${this.cdpPort}`);
    }

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.id && this.pendingCallbacks.has(msg.id)) {
          const cb = this.pendingCallbacks.get(msg.id);
          this.pendingCallbacks.delete(msg.id);
          if (msg.error) cb.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else cb.resolve(msg.result);
        } else if (msg.method) {
          this.handleCdpEvent(msg.method, msg.params);
        }
      } catch (e) {
        // Ignore parse errors on raw stream
      }
    };

    // Enable domains
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('DOM.enable');
    await this.send('Network.enable');
  }

  handleCdpEvent(method, params) {
    if (method === 'Runtime.consoleAPICalled') {
      const text = params.args ? params.args.map(a => a.value || a.description || '').join(' ') : '';
      this.consoleLogs.push({ type: params.type, text, timestamp: params.timestamp });
      if (params.type === 'error') {
        this.consoleErrors.push(text);
      }
    } else if (method === 'Runtime.exceptionThrown') {
      const desc = params.exceptionDetails ? params.exceptionDetails.text : 'Unknown exception';
      this.consoleErrors.push(desc);
    }
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.msgId++;
      this.pendingCallbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async setViewport(width, height) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: Math.round(width),
      height: Math.round(height),
      deviceScaleFactor: 1,
      mobile: width <= 680 || height <= 480
    });
    // Brief sleep to allow media queries and CSS reflow
    await new Promise(r => setTimeout(r, 120));
  }

  async navigate(relativeUrl = '/index.html') {
    const fullUrl = `http://127.0.0.1:${this.serverPort}${relativeUrl}`;
    await this.send('Page.navigate', { url: fullUrl });
    // Wait for DOM ready
    await new Promise(r => setTimeout(r, 800));
  }

  async evaluate(code) {
    const res = await this.send('Runtime.evaluate', {
      expression: typeof code === 'function' ? `(${code.toString()})()` : code,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result ? res.result.value : res;
  }

  async scrollTo(y) {
    await this.evaluate(`window.scrollTo({ top: ${Math.round(y)}, behavior: 'instant' })`);
    await new Promise(r => setTimeout(r, 150));
  }

  async click(selector) {
    const clicked = await this.evaluate(`
      (() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (el) {
          el.scrollIntoView({ block: 'center' });
          el.click();
          return true;
        }
        return false;
      })()
    `);
    await new Promise(r => setTimeout(r, 150));
    return clicked;
  }

  async close() {
    if (this.ws) {
      try { this.ws.close(); } catch (e) { }
    }
    if (this.chromeProcess) {
      try {
        this.chromeProcess.kill('SIGTERM');
      } catch (e) { }
    }
    if (this.server) {
      try {
        await new Promise(r => this.server.close(r));
      } catch (e) { }
    }
    if (this.tempUserDataDir && fs.existsSync(this.tempUserDataDir)) {
      try {
        fs.rmSync(this.tempUserDataDir, { recursive: true, force: true });
      } catch (e) { }
    }
  }
}

module.exports = {
  TestHarness,
  AssertionReporter
};
