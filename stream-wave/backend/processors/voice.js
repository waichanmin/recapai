const path = require('path');
const { generateSilentAudio } = require('../utils/ffmpeg');

module.exports = {
  name: 'voiceover-generation',
  run: async ({ workingDir }) => {
    await generateSilentAudio(path.join(workingDir, 'voiceover.wav'), 8);
  },
};
