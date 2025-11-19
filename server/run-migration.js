const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('⚠️  Warnings for the current datasource:');
console.log('  • A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.');
console.log('');
console.log('? Are you sure you want to create and apply this migration? (y/N)');

rl.question('', (answer) => {
  if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
    try {
      console.log('Creating and applying migration...');
      execSync('npx prisma migrate dev --name add_auth_fields --skip-seed', { 
        stdio: 'inherit',
        cwd: __dirname 
      });
      console.log('✅ Migration completed successfully!');
    } catch (error) {
      console.error('❌ Migration failed:', error.message);
      process.exit(1);
    }
  } else {
    console.log('Migration cancelled.');
  }
  rl.close();
});

