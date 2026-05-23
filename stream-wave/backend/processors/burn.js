const path = require('path');
const { burnSubtitles } = require('../utils/ffmpeg');

module.exports = {
  name: 'subtitle-burn',
  run: async ({ workingDir }) => {
    await burnSubtitles(
      path.join(workingDir, 'mixed.mp4'),
      path.join(workingDir, 'captions.srt'),
      path.join(workingDir, 'final.mp4')
    );
  },
};
