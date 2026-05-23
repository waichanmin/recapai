const ffmpeg = require('fluent-ffmpeg');

function generateSilentAudio(output, durationSeconds = 5) {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input('anullsrc=channel_layout=stereo:sample_rate=44100')
      .inputFormat('lavfi')
      .audioCodec('pcm_s16le')
      .duration(durationSeconds)
      .save(output)
      .on('end', resolve)
      .on('error', reject);
  });
}

function mixAudioTrack(videoInput, voiceInput, output) {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(videoInput)
      .input(voiceInput)
      .outputOptions(['-c:v copy', '-map 0:v:0', '-map 1:a:0', '-shortest'])
      .save(output)
      .on('end', resolve)
      .on('error', reject);
  });
}

function burnSubtitles(videoInput, subtitleFile, output) {
  return new Promise((resolve, reject) => {
    ffmpeg(videoInput)
      .videoFilters(`subtitles=${subtitleFile}`)
      .outputOptions(['-c:a copy'])
      .save(output)
      .on('end', resolve)
      .on('error', reject);
  });
}

module.exports = { generateSilentAudio, mixAudioTrack, burnSubtitles };
