import Groq from 'groq-sdk';
import { IItineraryDay, IHotel, IBudget, IPackingItem } from '../models/Trip';

const getGroqClient = (): Groq => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY environment variable is not configured');
  return new Groq({ apiKey });
};

// Use a model that supports JSON mode
const MODEL = 'llama-3.3-70b-versatile';

interface GeneratedTrip {
  itinerary: IItineraryDay[];
  hotels: IHotel[];
  estimatedBudget: IBudget;
  packingList: IPackingItem[];
}

interface RegeneratedDay {
  dayNumber: number;
  activities: IItineraryDay['activities'];
}

async function callGroq(systemPrompt: string, userPrompt: string): Promise<string> {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 8192,
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error('Groq returned an empty response');
  return text;
}

export async function generateTripItinerary(params: {
  destination: string;
  durationDays: number;
  budgetTier: string;
  interests: string[];
}): Promise<GeneratedTrip> {
  const { destination, durationDays, budgetTier, interests } = params;

  const systemPrompt = `You are an expert travel planner. You MUST respond with valid JSON only — no markdown, no explanation, no code blocks. Just raw JSON.`;

  const userPrompt = `Generate a complete, realistic travel plan for the following trip:

Destination: ${destination}
Duration: ${durationDays} days
Budget: ${budgetTier} (Low = budget backpacker, Medium = comfortable traveler, High = luxury)
Interests: ${interests.join(', ')}

Respond with a JSON object matching EXACTLY this structure:
{
  "itinerary": [
    {
      "dayNumber": 1,
      "activities": [
        {
          "title": "Activity name",
          "description": "2-3 sentence description with practical tips",
          "estimatedCostUSD": 25,
          "timeOfDay": "Morning"
        }
      ]
    }
  ],
  "hotels": [
    {
      "name": "Hotel Name",
      "tier": "Budget",
      "estimatedCostNightUSD": 45,
      "rating": "4.2/5",
      "amenities": ["Free WiFi", "Breakfast included"]
    }
  ],
  "estimatedBudget": {
    "flights": 500,
    "accommodation": 400,
    "food": 200,
    "activities": 150,
    "total": 1250
  },
  "packingList": [
    {
      "item": "Passport",
      "category": "Documents",
      "isPacked": false
    }
  ]
}

Rules:
- Generate exactly ${durationDays} days with 3-4 activities each
- timeOfDay must be one of: "Morning", "Afternoon", "Evening"
- Include exactly 3 hotels: one "Budget", one "Mid-Range", one "Luxury"
- tier must be one of: "Budget", "Mid-Range", "Luxury"
- Budget estimates must reflect real typical costs for ${destination} at ${budgetTier} tier
- Packing list: 15-20 items relevant to the destination climate AND specific activities planned
- category must be one of: "Documents", "Clothing", "Gear", "Toiletries", "Other"
- All estimatedCostUSD and budget values must be numbers (not strings)`;

  const text = await callGroq(systemPrompt, userPrompt);
  return JSON.parse(text) as GeneratedTrip;
}

export async function regenerateSingleDay(params: {
  destination: string;
  budgetTier: string;
  dayNumber: number;
  totalDays: number;
  userInstruction: string;
  existingItinerary: IItineraryDay[];
}): Promise<RegeneratedDay> {
  const { destination, budgetTier, dayNumber, totalDays, userInstruction, existingItinerary } = params;

  const context = existingItinerary
    .map((d) => `Day ${d.dayNumber}: ${d.activities.map((a) => a.title).join(', ')}`)
    .join('\n');

  const systemPrompt = `You are an expert travel planner. You MUST respond with valid JSON only — no markdown, no explanation. Just raw JSON.`;

  const userPrompt = `Regenerate Day ${dayNumber} of a ${totalDays}-day trip to ${destination} (${budgetTier} budget).

User's request: "${userInstruction}"

Existing trip context (for variety — avoid repeating these):
${context}

Respond with a JSON object matching EXACTLY this structure:
{
  "dayNumber": ${dayNumber},
  "activities": [
    {
      "title": "Activity name",
      "description": "2-3 sentence description with practical tips",
      "estimatedCostUSD": 20,
      "timeOfDay": "Morning"
    }
  ]
}

Rules:
- Include exactly 3-4 activities
- timeOfDay must be one of: "Morning", "Afternoon", "Evening"
- Honor the user's request: "${userInstruction}"
- Don't repeat activities already planned on other days
- estimatedCostUSD must be a number`;

  const text = await callGroq(systemPrompt, userPrompt);
  return JSON.parse(text) as RegeneratedDay;
}
