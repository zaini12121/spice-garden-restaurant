const fs = require('fs');
const files = [
  'e:/my work/qr resturent app/js/admin.js'
];
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  // the file has literal backslash followed by backtick
  content = content.replace(/\\`/g, '`');
  // it has literal backslash followed by $
  content = content.replace(/\\\$/g, '$');
  // it has literal backslash followed by backslash followed by n
  content = content.replace(/\\\\n/g, '\\n');
  fs.writeFileSync(file, content);
  console.log('Fixed:', file);
}
