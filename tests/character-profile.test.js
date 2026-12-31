
const fs = require('node:fs');
const path = require('node:path');
const Ajv2020 = require('ajv/dist/2020').default;
const addFormats = require('ajv-formats').default;

const schemaPath = path.join(
  __dirname,
  '..',
  'docs',
  'schemas',
  'character-profile.schema.json',
);

const profilePath = path.join(
  __dirname,
  'fixtures',
  'valid-character-profile.json',
);

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const validProfile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));

const ajv = new Ajv2020({
  strict: true,
  allErrors: true,
});

addFormats(ajv);

const validate = ajv.compile(schema);

const tests = [
  {
    name: 'Valid character profile',
    run: () => validate(validProfile),
  },
  {
    name: 'Missing required name',
    run: () => {
      const profile = structuredClone(validProfile);
      delete profile.identity.name;
      return !validate(profile);
    },
  },
  {
    name: 'Invalid schemaVersion',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.schemaVersion = 2;
      return !validate(profile);
    },
  },
  {
    name: 'Invalid communication style',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.communication.style = 'formal';
      return !validate(profile);
    },
  },
  {
    name: 'Unknown property',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.unknownField = true;
      return !validate(profile);
    },
  },
  {
    name: 'Relationship value above 100',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.relationshipDefaults.trust = 101;
      return !validate(profile);
    },
  },
  {
    name: 'Duplicate preset IDs',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.personality.traits.presetIds = ['kind', 'kind'];
      return !validate(profile);
    },
  },
  {
    name: 'Too many tags',
    run: () => {
      const profile = structuredClone(validProfile);
      profile.metadata.tags = Array.from(
        { length: 21 },
        (_, index) => `tag-${index}`,
      );
      return !validate(profile);
    },
  },
];

let passed = 0;

console.log('\nCharacter Profile Schema Tests\n');

for (const test of tests) {
  try {
    if (test.run()) {
      console.log(`PASS: ${test.name}`);
      passed++;
    } else {
      console.log(`FAIL: ${test.name}`);
      if (validate.errors) {
        console.log(JSON.stringify(validate.errors, null, 2));
      }
    }
  } catch (error) {
    console.log(`ERROR: ${test.name}`);
    console.log(error.message);
  }
}

console.log(`\nResults: ${passed}/${tests.length} passed`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
