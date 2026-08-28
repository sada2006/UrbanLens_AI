const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function capture() {
  console.log('Launching browser to capture updated screenshots...');
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900'],
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 2 },
  });

  const page = await browser.newPage();

  // Reset database clean
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await delay(1500);

  // 1. Citizen Portal
  console.log('1. Capturing Citizen Portal...');
  const presetButtons = await page.$$('button');
  for (const btn of presetButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Hazardous Pothole')) {
      await btn.click();
      break;
    }
  }
  await delay(1200);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '01_citizen_portal.png'),
    fullPage: false,
  });

  // 2. Submit & Capture Multi-Agent Swarm Validation Modal
  console.log('2. Capturing Multi-Agent Validation Swarm Animation...');
  const submitButtons = await page.$$('button');
  for (const btn of submitButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Submit Road Complaint')) {
      await btn.click();
      break;
    }
  }
  await delay(1000);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '02_multi_agent_validation.png'),
    fullPage: false,
  });

  // Wait for swarm to finish
  await delay(3500);

  // 3. Public Issue Tracker
  console.log('3. Capturing Public Issue Tracker...');
  const trackTabButtons = await page.$$('button');
  for (const btn of trackTabButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Public Issue Tracker') || text.includes('Track Issue Progress')) {
      await btn.click();
      break;
    }
  }
  await delay(1200);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '03_public_issue_tracking.png'),
    fullPage: false,
  });

  // 4. Municipal Login Screen
  console.log('4. Capturing Municipal Login Authentication...');
  const muniNavButtons = await page.$$('button');
  for (const btn of muniNavButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Municipality Hub')) {
      await btn.click();
      break;
    }
  }
  await delay(800);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '04_login_authentication.png'),
    fullPage: false,
  });

  // Perform Autofill and Login
  const autofillButtons = await page.$$('button');
  for (const btn of autofillButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Autofill')) {
      await btn.click();
      break;
    }
  }
  await delay(500);
  const authButtons = await page.$$('button');
  for (const btn of authButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Authenticate & Enter')) {
      await btn.click();
      break;
    }
  }
  await delay(1500);

  // 5. Municipality Command Center
  console.log('5. Capturing Municipality Command Center...');
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '05_municipality_command.png'),
    fullPage: false,
  });

  // 6. Incident Detail Triage Inspector with Officer Audit Trail
  console.log('6. Capturing Incident Detail Triage & Officer Audit...');
  const tableRows = await page.$$('tr');
  if (tableRows.length > 1) {
    await tableRows[1].click();
    await delay(1000);
  }
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '06_incident_detail_triage.png'),
    fullPage: false,
  });

  // Assign Contractor
  const assignButtons = await page.$$('button');
  for (const btn of assignButtons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Assign Contractor')) {
      await btn.click();
      break;
    }
  }
  await delay(800);
  const confirmAssign = await page.$$('button');
  for (const btn of confirmAssign) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Confirm & Dispatch')) {
      await btn.click();
      break;
    }
  }
  await delay(1500);

  // 7. Contractor Portal Login & Work Orders
  console.log('7. Capturing Contractor Portal...');
  const contractorNav = await page.$$('button');
  for (const btn of contractorNav) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Contractor Hub')) {
      await btn.click();
      break;
    }
  }
  await delay(800);

  // Contractor Autofill & Login
  const cAutofill = await page.$$('button');
  for (const btn of cAutofill) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Autofill')) {
      await btn.click();
      break;
    }
  }
  await delay(500);
  const cAuth = await page.$$('button');
  for (const btn of cAuth) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Authenticate & Enter')) {
      await btn.click();
      break;
    }
  }
  await delay(1500);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '07_contractor_portal.png'),
    fullPage: false,
  });

  // 8. Contractor AI Repair Verification
  console.log('8. Capturing AI Repair Verification...');
  const startRepair = await page.$$('button');
  for (const btn of startRepair) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Start Repair')) {
      await btn.click();
      break;
    }
  }
  await delay(800);

  const uploadPhotoBtn = await page.$$('button');
  for (const btn of uploadPhotoBtn) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Upload Completion Photo')) {
      await btn.click();
      break;
    }
  }
  await delay(800);

  const verifyBtn = await page.$$('button');
  for (const btn of verifyBtn) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text.includes('Run AI Verification')) {
      await btn.click();
      break;
    }
  }
  await delay(1500);
  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, '08_repair_verification.png'),
    fullPage: false,
  });

  await browser.close();
  console.log('✓ All 8 high-res screenshots successfully generated in ./screenshots/');
}

capture().catch((err) => {
  console.error('Error capturing screenshots:', err);
  process.exit(1);
});
