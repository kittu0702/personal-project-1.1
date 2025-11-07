const fs = require('fs-extra');
const path = require('path');

async function copyFiles() {
  try {
    // Create js directory if it doesn't exist
    const jsDir = path.join(__dirname, 'dist/js');
    await fs.ensureDir(jsDir);

    // Copy all JS files from src/js to dist/js
    const srcJsDir = path.join(__dirname, 'src/js');
    if (fs.existsSync(srcJsDir)) {
      await fs.copy(srcJsDir, jsDir);
      console.log('Successfully copied JS files to dist/js');
    }

    console.log('Post-build script completed successfully');
  } catch (error) {
    console.error('Error during post-build:', error);
    process.exit(1);
  }
}

copyFiles();
