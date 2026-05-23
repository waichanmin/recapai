const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'transcribe',
  run: async ({ workingDir }) => {
    const transcript = {
      language: 'en',
      text: 'Simulated transcript from local processor.',
      segments: [{ start: 0, end: 5, text: 'Hello from Stream Wave' }],
    };
    fs.writeFileSync(path.join(workingDir, 'transcript.json'), JSON.stringify(transcript, null, 2));
  },
};
