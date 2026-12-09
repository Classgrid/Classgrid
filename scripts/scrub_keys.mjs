import fs from 'fs';
import path from 'path';

const scriptsDir = path.join(process.cwd(), 'scripts');
const files = fs.readdirSync(scriptsDir).filter(f => f.endsWith('.js') || f.endsWith('.mjs'));

let scrubCount = 0;
files.forEach(f => {
  const filePath = path.join(scriptsDir, f);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Any hard-coded Sanity token (sk + 150 or more characters) or Google API key (AIza + 35 characters)
  const sanityRegex = /['"]sk[A-Za-z0-9]{150,}['"]/g;
  const geminiRegex = /['"]AIza[0-9A-Za-z_-]{35}['"]/g;
  
  let updated = content.replace(sanityRegex, 'process.env.SANITY_API_WRITE_TOKEN');
  updated = updated.replace(geminiRegex, 'process.env.GEMINI_API_KEY');
  
  if (content !== updated) {
    fs.writeFileSync(filePath, updated);
    console.log('Scrubbed ' + f);
    scrubCount++;
  }
});
console.log('Total files scrubbed: ' + scrubCount);
