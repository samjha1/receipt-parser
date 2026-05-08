
import OpenAI from 'openai';
import fs from 'fs';

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: process.env.OPENROUTER_BASE_URL
});

const configuredModel = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
const imageModel = configuredModel.includes('gpt-oss-20b') ? 'openai/gpt-4o-mini' : configuredModel;

const detectCurrency = (value: any) => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  if (/₹|rs\.?|inr/i.test(normalized)) {
    return 'INR';
  }
  if (/\$/.test(normalized)) {
    return 'USD';
  }
  return undefined;
};

const parseNumber = (value: any) => {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value !== 'string') {
    return 0;
  }

  return Number(value.replace(/[^0-9.-]/g, '')) || 0;
};

export const parseReceiptWithAI = async (imagePath: string) => {
  const base64Image = fs.readFileSync(imagePath, {
    encoding: 'base64'
  });

  const response = await openai.responses.create({
    model: imageModel,
    input: [
      {
        role: 'system',
        content: [
          {
            type: 'input_text',
            text: 'You are a receipt parsing assistant. Return only valid JSON with keys merchant, date, items, total, and currency if recognized. Items must be an array of objects with name and amount. Use USD for dollar receipts and INR for Indian rupee receipts. Do not add any explanation text.'
          }
        ]
      },
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: 'Extract receipt details from the attached image. Use empty string/empty array/0 only if a field cannot be found. Do not invent values.'
          },
          {
            type: 'input_image',
            image_url: `data:image/png;base64,${base64Image}`,
            detail: 'high'
          }
        ]
      }
    ]
  });

  const text = response.output_text?.trim() || '';
  console.log('AI response text:', text);
  if (!text) {
    throw new Error('AI did not return any text output');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch (jsonError) {
    const match = text.match(/(\{[\s\S]*\})/);
    if (!match) {
      throw new Error(`AI output was not valid JSON: ${text}`);
    }
    parsed = JSON.parse(match[1]);
  }

  if (parsed?.receipt && typeof parsed.receipt === 'object') {
    parsed = parsed.receipt;
  }

  const rawTotal = parsed?.total;
  const currencyFromTotal = detectCurrency(rawTotal);
  const currencyFromItems = Array.isArray(parsed?.items)
    ? parsed.items.map((item: any) => detectCurrency(item.amount ?? item.price ?? item.total)).find(Boolean)
    : undefined;
  const currency = (parsed?.currency && String(parsed.currency).toUpperCase()) || currencyFromTotal || currencyFromItems || 'USD';

  if (parsed && typeof parsed.total === 'string') {
    parsed.total = parseNumber(parsed.total);
  }

  if (Array.isArray(parsed?.items)) {
    parsed.items = parsed.items.map((item: any) => ({
      name: item.name ?? item.description ?? item.item ?? '',
      amount: parseNumber(item.amount ?? item.price ?? item.total ?? 0)
    }));
  }

  parsed.currency = currency;
  return parsed;
};
