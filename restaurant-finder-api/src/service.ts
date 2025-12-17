// src/service.ts
import OpenAI from 'openai';
import { RestaurantSuggestion } from './types';
import { getMockHealthAssessment } from './mockHealthService';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: 'https://api.aimlapi.com',
});

export const createRestaurantSuggestion = async (
  patientId: string,
  location: { latitude: number; longitude: number },
): Promise<RestaurantSuggestion[]> => {

  const healthData = getMockHealthAssessment(patientId);

  const prompt = `
    You are a nutrition-savvy assistant. Your task is to recommend restaurants to a user based on their location and health profile.

    User's Health Profile:
    - Primary Goal: ${healthData.lifestyle.primaryGoal || 'Not specified'}
    - Dietary Restrictions: ${healthData.nutrition?.restrictions.join(', ') || 'None'}
    - Allergies: ${healthData.nutrition?.allergies.join(', ') || 'None'}
    - Preferred Cuisines: ${healthData.nutrition?.cuisines.join(', ') || 'Any'}

    User's Current Location:
    - Latitude: ${location.latitude}
    - Longitude: ${location.longitude}

    Instructions:
    1.  Perform a web search to find 3-5 restaurants near the user's location that fit their health profile.
    2.  For each restaurant, find a specific menu item that would be a good choice for the user.
    3.  Provide a brief justification for why each restaurant and dish is a good fit.
    4.  You MUST respond with a valid JSON object. The JSON object should have a single key called "restaurants" which contains an array of suggestion objects. Do not include any other text, markdown, or explanations before or after the JSON object.
    5.  The array must conform to this structure:
        [
          {
            "name": "Restaurant Name",
            "address": "Street Address, City",
            "cuisine": "Type of Cuisine",
            "justification": "Why this restaurant is a good fit for the user's goals and restrictions.",
            "suggestedDish": "A specific dish from their menu that fits the user's profile."
          }
        ]
  `;

  const response = await openai.chat.completions.create({
    model: 'google/gemma-3-12b-it',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error('AI returned an empty response.');
  }

  console.log("Raw AI Response:", content);

  try {
  

    // Find the first '{' and the last '}' in the response string.
    const startIndex = content.indexOf('{');
    const endIndex = content.lastIndexOf('}');

    // If we can't find a valid start and end, the response is malformed.
    if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
      throw new Error("Could not find a valid JSON object in the AI's response.");
    }

    // Slice the string to get only the part from the first '{' to the last '}'.
    const jsonString = content.substring(startIndex, endIndex + 1);

    // Now, parse the cleaned-up string.
    const parsedContent = JSON.parse(jsonString);
    
    const suggestions = parsedContent.restaurants;

    if (!Array.isArray(suggestions)) {
      throw new Error("The 'restaurants' key in the AI response was not an array.");
    }
    
    return suggestions as RestaurantSuggestion[];
    // --- END: ROBUST JSON EXTRACTION LOGIC ---

  } catch (error) {
    console.error("Failed to parse AI response:", content);
    throw new Error("The AI returned an invalid JSON format.");
  }
};