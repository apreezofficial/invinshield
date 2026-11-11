#!/usr/bin/env node
import { generateKeyPair } from './esm/index.js';

const args = process.argv.slice(2);
const command = args[0] || 'help';

if (command === 'keygen' || command === 'init') {
  const mode = args.includes('--test') ? 'test' : 'live';
  const keys = generateKeyPair(mode);

  if (args.includes('--json')) {
    console.log(JSON.stringify(keys, null, 2));
    process.exit(0);
  }

  console.log('\nInvinShield Key Pair Generated (' + mode + ')\n');
  console.log(`INVINSHIELD_SITE_KEY=${keys.siteKey}`);
  console.log(`INVINSHIELD_SECRET_KEY=${keys.secretKey}`);
  console.log('\nAdd these to your .env file:');
  console.log('  - Use INVINSHIELD_SITE_KEY on the client (<InvinShield siteKey={...} />)');
  console.log('  - Keep INVINSHIELD_SECRET_KEY private on your server\n');
  process.exit(0);
}

console.log(`
invinshield CLI

Usage:
  npx invinshield keygen           Generate a live siteKey & secretKey pair
  npx invinshield keygen --test    Generate a test key pair
  npx invinshield keygen --json    Output keys as JSON
`);
