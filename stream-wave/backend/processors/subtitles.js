const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'subtitle-render',
  run: async ({ workingDir }) => {
    const srt = `1\n00:00:00,000 --> 00:00:03,500\nDemo subtitle line one\n\n2\n00:00:03,500 --> 00:00:07,000\nPipeline completed with FFmpeg\n`;
    fs.writeFileSync(path.join(workingDir, 'captions.srt'), srt);
  },
};
