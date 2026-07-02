import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkRequired(name, value) {
  if (!value) {
    log(`❌ ${name} is not configured`, 'red');
    return false;
  }
  log(`✅ ${name} is configured`, 'green');
  return true;
}

async function testShopifyConnection() {
  log('\n📦 Testing Shopify Connection...', 'blue');
  
  try {
    const store = process.env.SHOPIFY_STORE_NAME;
    const key = process.env.SHOPIFY_API_KEY;
    const password = process.env.SHOPIFY_API_PASSWORD;
    const version = process.env.SHOPIFY_API_VERSION || '2024-01';

    if (!checkRequired('SHOPIFY_STORE_NAME', store)) return false;
    if (!checkRequired('SHOPIFY_API_KEY', key)) return false;
    if (!checkRequired('SHOPIFY_API_PASSWORD', password)) return false;

    const url = `https://${key}:${password}@${store}/admin/api/${version}/products.json?limit=1`;
    
    log(`Testing API call to: ${store}`, 'yellow');
    const response = await axios.get(url, { timeout: 5000 });
    
    log(`✅ Shopify connection successful!`, 'green');
    log(`   Store: ${store}`);
    log(`   API Version: ${version}`);
    return true;
  } catch (error) {
    log(`❌ Shopify connection failed!`, 'red');
    log(`   Error: ${error.message}`, 'red');
    if (error.response?.status === 401) {
      log(`   Hint: Check your API credentials`, 'yellow');
    }
    return false;
  }
}

async function testHiggsfieldConnection() {
  log('\n📊 Testing Higgsfield Connection...', 'blue');
  
  try {
    const apiKey = process.env.HIGGSFIELD_API_KEY;
    const apiUrl = process.env.HIGGSFIELD_API_URL;

    if (!checkRequired('HIGGSFIELD_API_KEY', apiKey)) return false;
    if (!checkRequired('HIGGSFIELD_API_URL', apiUrl)) return false;

    log(`Testing API call to: ${apiUrl}`, 'yellow');
    const response = await axios.get(`${apiUrl}/campaigns`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });

    log(`✅ Higgsfield connection successful!`, 'green');
    log(`   URL: ${apiUrl}`);
    return true;
  } catch (error) {
    log(`❌ Higgsfield connection failed!`, 'red');
    log(`   Error: ${error.message}`, 'red');
    if (error.response?.status === 401) {
      log(`   Hint: Check your API key`, 'yellow');
    } else if (error.code === 'ECONNREFUSED') {
      log(`   Hint: Check your API URL`, 'yellow');
    }
    return false;
  }
}

async function testLocalServer() {
  log('\n🚀 Testing Local Server...', 'blue');
  
  try {
    const port = process.env.PORT || 3000;
    const url = `http://localhost:${port}/health`;
    
    log(`Testing: ${url}`, 'yellow');
    const response = await axios.get(url, { timeout: 5000 });
    
    log(`✅ Local server is running!`, 'green');
    log(`   Port: ${port}`);
    log(`   Status: ${response.data.status}`);
    return true;
  } catch (error) {
    log(`❌ Local server is not running!`, 'red');
    log(`   Error: ${error.message}`, 'red');
    log(`   Hint: Run 'npm run dev' to start the server`, 'yellow');
    return false;
  }
}

async function testEnvironmentFile() {
  log('\n🔐 Checking Environment Configuration...', 'blue');
  
  const required = [
    'SHOPIFY_STORE_NAME',
    'SHOPIFY_API_KEY',
    'SHOPIFY_API_PASSWORD',
    'HIGGSFIELD_API_KEY',
    'HIGGSFIELD_API_URL'
  ];

  let allConfigured = true;
  
  for (const key of required) {
    if (!process.env[key]) {
      log(`❌ ${key} is missing`, 'red');
      allConfigured = false;
    }
  }

  if (allConfigured) {
    log(`✅ All required environment variables are configured!`, 'green');
  } else {
    log(`\nTo fix: Copy .env.example to .env and fill in your credentials`, 'yellow');
  }

  return allConfigured;
}

async function runAllTests() {
  log(`
╔════════════════════════════════════════════╗
║  Connection Tests                          ║
║  Shopify + Higgsfield + Claude Integration ║
╚════════════════════════════════════════════╝
`, 'blue');

  const envOk = await testEnvironmentFile();
  
  if (!envOk) {
    log(`\n⚠️  Please configure your environment variables first!`, 'yellow');
    log(`   1. Copy .env.example to .env`);
    log(`   2. Fill in your API credentials`);
    log(`   3. Run this test again\n`);
    process.exit(1);
  }

  const tests = [
    { name: 'Shopify', fn: testShopifyConnection },
    { name: 'Higgsfield', fn: testHiggsfieldConnection },
    { name: 'Local Server', fn: testLocalServer }
  ];

  const results = [];
  
  for (const test of tests) {
    const result = await test.fn();
    results.push({ name: test.name, passed: result });
  }

  log(`\n${'═'.repeat(46)}`, 'blue');
  log(`TEST SUMMARY`, 'blue');
  log(`${'═'.repeat(46)}`, 'blue');

  for (const result of results) {
    const status = result.passed ? '✅ PASSED' : '❌ FAILED';
    const color = result.passed ? 'green' : 'red';
    log(`${status} - ${result.name}`, color);
  }

  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  log(`\nTotal: ${passed}/${total} tests passed`, passed === total ? 'green' : 'red');

  if (passed === total) {
    log(`\n🎉 All systems operational! You're ready to go.`, 'green');
    log(`\nNext steps:`);
    log(`1. Run: npm run dev`);
    log(`2. Open Claude Desktop`);
    log(`3. Start creating ads!\n`);
    process.exit(0);
  } else {
    log(`\n⚠️  Please fix the failed tests before proceeding.`, 'yellow');
    process.exit(1);
  }
}

runAllTests().catch(error => {
  log(`Fatal error: ${error.message}`, 'red');
  process.exit(1);
});
