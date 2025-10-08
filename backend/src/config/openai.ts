import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY!;

if (!apiKey) {
  console.warn('OpenAI API key not configured. AI features will be disabled.');
}

export const openai = new OpenAI({
  apiKey: apiKey,
});

export const AI_CONFIG = {
  model: 'gpt-4-turbo-preview',
  visionModel: 'gpt-4-vision-preview',
  embeddingModel: 'text-embedding-3-small',
  maxTokens: 2000,
  temperature: 0.7,
};
