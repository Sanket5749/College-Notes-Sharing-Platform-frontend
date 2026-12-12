export const AI_PROVIDERS = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    blurb: 'Study AI only lists models explicitly marked free. Free-model limits and availability apply.',
    keyPlaceholder: 'sk-or-...',
    keyUrl: 'https://openrouter.ai/keys',
    keyLabel: 'Get an OpenRouter API key',
    docsUrl: 'https://openrouter.ai/docs',
  },
];

export const getProvider = (id) => AI_PROVIDERS.find((item) => item.id === id) || AI_PROVIDERS[0];
