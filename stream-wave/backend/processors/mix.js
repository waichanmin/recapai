const path = require('path');
const { mixAudioTrack } = require('../utils/ffmpeg');

module.exports = {
  name: 'audio-mix',
  run: async ({ inputPath, workingDir }) => {
    await mixAudioTrack(inputPath, path.join(workingDir, 'voiceover.wav'), path.join(workingDir, 'mixed.mp4'));
  },
};
