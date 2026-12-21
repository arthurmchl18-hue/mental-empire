// Schémas JSON des sorties de chaque agent (passés à `claude -p --json-schema`).
import {readFileSync} from 'node:fs';

export const MOTIFS = JSON.parse(readFileSync(new URL('../agents/motifs.json', import.meta.url), 'utf8'));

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
      maxItems: 50,
      items: {
        type: 'object',
        required: ['type', 'say'],
        properties: {
          type: {enum: ['objet', 'word', 'spotlight', 'counter', 'statement', 'grid', 'ring']},
          motif: {enum: Object.keys(MOTIFS)},
          rouge: {type: 'boolean'},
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

export const veilleSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['propositions', 'tendances', 'notes_liens'],
  properties: {
    propositions: {
      type: 'array',
      minItems: 1,
      maxItems: 5,
      items: {
        type: 'object',
        required: ['sujet', 'pourquoi', 'sources'],
        properties: {sujet: {type: 'string'}, pourquoi: {type: 'string'}, sources: {type: 'array', items: {type: 'string'}}},
      },
    },
    tendances: {type: 'array', items: {type: 'string'}},
    notes_liens: {type: 'array', items: {type: 'string'}},
  },
};

export const directeurSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['sujet', 'vient_du_backlog', 'brief', 'a_ajouter', 'rapport'],
  properties: {
    sujet: {type: 'string'},
    vient_du_backlog: {type: 'boolean'},
    brief: {type: 'string'},
    a_ajouter: {type: 'array', items: {type: 'string'}},
    rapport: {type: 'string'},
  },
};

export const analyseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['resume', 'ce_qui_marche', 'ce_qui_ne_marche_pas', 'consignes'],
  properties: {
    resume: {type: 'string'},
    ce_qui_marche: {type: 'array', items: {type: 'string'}},
    ce_qui_ne_marche_pas: {type: 'array', items: {type: 'string'}},
    consignes: {type: 'array', items: {type: 'string'}},
  },
};
