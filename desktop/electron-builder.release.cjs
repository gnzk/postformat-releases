const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');
const publisher = process.env.WINDOWS_PUBLISHER_NAME?.trim();
if (!publisher || !process.env.CSC_LINK) {
  throw new Error('A release assinada exige WINDOWS_PUBLISHER_NAME e CSC_LINK.');
}
const base = yaml.load(fs.readFileSync(path.join(__dirname, 'electron-builder.yml'), 'utf8'));
module.exports = {
  ...base,
  forceCodeSigning: true,
  win: {
    ...base.win,
    verifyUpdateCodeSignature: true,
    signtoolOptions: { publisherName: publisher }
  },
  publish: [{ provider: 'github', owner: 'gnzk', repo: 'postformat-releases' }]
};
