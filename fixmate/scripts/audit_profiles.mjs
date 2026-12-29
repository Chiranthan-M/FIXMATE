import fs from 'fs';
import path from 'path';

const profilesDir = 'packages/model/src/profiles';
const files = fs.readdirSync(profilesDir).filter(f => f.endsWith('.ts') && f !== 'universalProfile.ts');

console.log('Total profile files:', files.length);
for (const f of files) {
  const content = fs.readFileSync(path.join(profilesDir, f), 'utf8');
  const idMatch = content.match(/id:\s*['"]([^'"]+)['"]/);
  const nameMatch = content.match(/name:\s*['"]([^'"]+)['"]/);
  const brandMatch = content.match(/brand:\s*['"]([^'"]+)['"]/);
  const compMatches = content.match(/id:\s*['"][a-z0-9_-]+['"],\s*\n\s*name:/g) || [];
  const dimMatch = content.match(/nominalDimensions:\s*\{[\s\S]*?width:\s*([\d\.]+),[\s\S]*?height:\s*([\d\.]+),[\s\S]*?thickness:\s*([\d\.]+)/);
  
  console.log(JSON.stringify({
    file: f,
    id: idMatch ? idMatch[1] : 'unknown',
    name: nameMatch ? nameMatch[1] : 'unknown',
    brand: brandMatch ? brandMatch[1] : 'unknown',
    dims: dimMatch ? { w: parseFloat(dimMatch[1]), h: parseFloat(dimMatch[2]), t: parseFloat(dimMatch[3]) } : null,
    componentCount: compMatches.length
  }, null, 2));
}
