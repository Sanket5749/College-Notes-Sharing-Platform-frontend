export const AI_PROVIDERS = [
  {
    id: 'groq',
    name: 'Groq',
    blurb: 'Fast free-tier models. Best starting point for students.',
    keyPlaceholder: 'gsk_...',
    keyUrl: 'https://console.groq.com/keys',
    keyLabel: 'Get a Groq API key',
    docsUrl: 'https://console.groq.com/docs',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    blurb: 'GPT models. Create a key in the OpenAI dashboard.',
    keyPlaceholder: 'sk-...',
    keyUrl: 'https://platform.openai.com/api-keys',
    keyLabel: 'Get an OpenAI API key',
    docsUrl: 'https://platform.openai.com/docs/overview',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    blurb: 'Gemini models from Google AI Studio.',
    keyPlaceholder: 'AIza...',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyLabel: 'Get a Gemini API key',
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    blurb: 'One key for many models (GPT, Claude, Llama, Gemini).',
    keyPlaceholder: 'sk-or-...',
    keyUrl: 'https://openrouter.ai/keys',
    keyLabel: 'Get an OpenRouter API key',
    docsUrl: 'https://openrouter.ai/docs',
  },
];

export const getProvider = (id) => AI_PROVIDERS.find((item) => item.id === id) || AI_PROVIDERS[0];
