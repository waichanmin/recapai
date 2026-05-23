const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'translate',
  run: async ({ workingDir }) => {
    const translated = {
      language: 'es',
      text: 'Transcripción simulada para demostrar traducción.',
    };
    fs.writeFileSync(path.join(workingDir, 'translation.json'), JSON.stringify(translated, null, 2));
  },
};
