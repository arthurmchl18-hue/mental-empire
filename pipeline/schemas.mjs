// Schémas JSON des sorties de chaque agent (passés à `claude -p --json-schema`).

export const scenarioSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['titre', 'accroche', 'script', 'lecon', 'sources'],
  properties: {
    titre: {type: 'string'},
    accroche: {type: 'string'},
    script: {type: 'string'},
    lecon: {type: 'string'},
    sources: {type: 'array', items: {type: 'string'}, minItems: 1, maxItems: 3},
  },
};

const scenes = ['house', 'box', 'coins', 'chart', 'stairs', 'crowd', 'door'];

export const decoupageSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['shots'],
  properties: {
    shots: {
      type: 'array',
      minItems: 10,
      maxItems: 40,
      items: {
        type: 'object',
        required: ['type', 'say'],
        properties: {
          type: {enum: ['word', 'statement', 'spotlight', 'grid', 'counter', 'ring']},
          say: {type: 'string'},
          text: {type: 'string'},
          highlight: {type: 'string'},
          scene: {enum: scenes},
          title: {type: 'string'},
          caption: {type: 'string'},
          red: {type: 'integer', minimum: 0, maximum: 1},
          from: {type: 'number'},
          to: {type: 'number'},
          prefix: {type: 'string'},
          suffix: {type: 'string'},
          label: {type: 'string'},
        },
      },
    },
  },
};

export const controleSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'problemes', 'description', 'hashtags', 'son_conseille'],
  properties: {
    ok: {type: 'boolean'},
    problemes: {type: 'array', items: {type: 'string'}},
    description: {type: 'string'},
    hashtags: {type: 'array', items: {type: 'string'}, minItems: 3, maxItems: 8},
    son_conseille: {type: 'string'},
  },
};
