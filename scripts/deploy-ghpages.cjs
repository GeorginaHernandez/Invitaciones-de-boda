const { execSync } = require('child_process');
const path = require('path');
const distPath = path.resolve('dist');

console.log('Deploying dist to gh-pages branch...');
try {
  execSync('git init', { cwd: distPath });
  execSync('git checkout -B gh-pages', { cwd: distPath });
  execSync('git add -A', { cwd: distPath });
  execSync('git commit -m "Deploy production build"', { cwd: distPath });
  try {
    execSync('git remote add origin https://github.com/GeorginaHernandez/Invitaciones-de-boda.git', { cwd: distPath });
  } catch (e) {
    execSync('git remote set-url origin https://github.com/GeorginaHernandez/Invitaciones-de-boda.git', { cwd: distPath });
  }
  console.log('Pushing dist to origin gh-pages...');
  execSync('git push -f origin gh-pages', { cwd: distPath, stdio: 'inherit' });
  console.log('Done!');
} catch (err) {
  console.error('Deploy error:', err.message);
}
