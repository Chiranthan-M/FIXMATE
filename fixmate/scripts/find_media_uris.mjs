import fs from 'fs';
import readline from 'readline';

const transcriptPath = 'C:/Users/yashw/.gemini/antigravity/brain/88440845-68ff-43aa-9488-03a890f98996/.system_generated/logs/transcript.jsonl';
const fileStream = fs.createReadStream(transcriptPath);
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

let allMedia = [];
rl.on('line', (line) => {
  if (line.includes('media')) {
    try {
      const obj = JSON.parse(line);
      if (obj.media && obj.media.length > 0) {
        allMedia.push(...obj.media);
      }
    } catch (e) {}
  }
});

rl.on('close', () => {
  console.log('Total media count:', allMedia.length);
  const recent = allMedia.slice(-26);
  for (let i = 0; i < recent.length; i++) {
    console.log(i + 1, recent[i].uri);
  }
});
