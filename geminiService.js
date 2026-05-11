import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// DEBUG: Verify API key is loaded (remove after fixing)
console.log('=' .repeat(50));
console.log('🔍 GEMINI_API_KEY status:');
console.log('  Loaded:', process.env.GEMINI_API_KEY ? '✅ YES' : '❌ NO');
console.log('  Length:', process.env.GEMINI_API_KEY?.length || 0);
console.log('=' .repeat(50));

// Initialize Gemini with your API key
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('❌ FATAL ERROR: GEMINI_API_KEY is not set in environment variables!');
  console.error('   Please create a .env file in the project root with:');
  console.error('   GEMINI_API_KEY=your-actual-key-here');
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// Helper function for retries with exponential backoff
async function callWithRetry(apiCall, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      const is503 = error.message?.includes('503') || error.status === 503 || error.message?.includes('high demand');
      const is429 = error.message?.includes('429') || error.status === 429;
      const is5xx = error.status >= 500 || error.message?.includes('5xx');
      
      if ((is503 || is429 || is5xx) && attempt < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s
        const waitTime = Math.pow(2, attempt) + Math.random() * 0.5;
        console.log(`⏳ API ${is503 ? '503 (high demand)' : is429 ? '429 (rate limit)' : '5xx (server error)'} - retry ${attempt + 1}/${maxRetries} in ${waitTime.toFixed(1)}s...`);
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
        continue;
      }
      throw error;
    }
  }
  throw new Error(`Failed after ${maxRetries} retries`);
}

/**
 * Explain ML price prediction in simple terms
 */
export async function explainPricePrediction(area, bhk, location, predictedPrice) {
  const prompt = `You are a helpful real estate assistant. A property in ${location}, Chennai has ${bhk} BHK and ${area} sq ft area. 
                  The machine learning model predicts a price of ₹${predictedPrice} lakhs. 
                  Explain this price in 2-3 simple, friendly sentences for a first-time home buyer. 
                  Keep it positive and educational.`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return "I'm having trouble generating an explanation right now. Please try again later.";
  }
}

/**
 * Generate a compelling property description
 */
export async function generatePropertyDescription(bhk, area, location, amenities, price) {
  const prompt = `Write a compelling, professional real estate listing description (3-4 sentences) for a 
                  ${bhk} BHK, ${area} sq ft apartment in ${location}, Chennai. 
                  Price: ₹${price} lakhs.
                  Amenities: ${amenities.join(', ')}.
                  Make it sound attractive to potential buyers. Highlight the space, location benefits, and amenities.`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return "Experience modern living in this beautifully designed apartment. Perfect for families seeking comfort and convenience.";
  }
}

/**
 * Analyze sentiment of property reviews
 */
export async function analyseReviewSentiment(reviews) {
  if (!reviews || reviews.length === 0) {
    return "No reviews available to analyze yet.";
  }
  
  const prompt = `Analyze these property reviews and provide a ONE-SENTENCE summary of the overall sentiment.
                  Reviews: ${reviews.join(' | ')}
                  Then rate the sentiment as: POSITIVE, NEUTRAL, or NEGATIVE.
                  Format your response as: SENTIMENT: [RATING] | SUMMARY: [your sentence]`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return "SENTIMENT: NEUTRAL | SUMMARY: Unable to analyze reviews at this time.";
  }
}

/**
 * Chatbot for property Q&A
 */
export async function chatbotQuery(userMessage, propertyContext = null) {
  let prompt = `You are a helpful real estate assistant for a property portal in Chennai. `;
  
  if (propertyContext) {
    prompt += `The user is asking about this property: ${propertyContext}. `;
  }
  
  prompt += `Answer this user question concisely and helpfully (2-3 sentences): ${userMessage}`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    return "I'm here to help with your property questions. Please try again in a moment.";
  }
}

/**
 * Compare two properties for value
 */
export async function compareProperties(property1, property2) {
  const prompt = `Compare these two properties in Chennai:
    Property A: ${property1.bhk} BHK, ${property1.sqft} sq ft in ${property1.location.area} at ₹${property1.price/100000} lakhs
    Property B: ${property2.bhk} BHK, ${property2.sqft} sq ft in ${property2.location.area} at ₹${property2.price/100000} lakhs
    Give a 2-sentence recommendation on which is better value for money.`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error in compareProperties:', error);
    return "Property comparison temporarily unavailable due to high demand. Please try again in a few moments.";
  }
}

/**
 * Get investment score for a property
 */
export async function getInvestmentScore(area, bhk, location, price, amenities) {
  const prompt = `Rate the investment potential of this Chennai property from 1-10:
    ${bhk} BHK, ${area} sq ft in ${location} priced at ₹${price} lakhs.
    Amenities: ${amenities.join(', ')}
    Consider: location growth, price reasonableness, and rental demand.
    Return format: "Score: X/10 - [brief explanation]"`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error in getInvestmentScore:', error);
    return "Investment score temporarily unavailable due to high demand. Please try again in a few moments.";
  }
}

/**
 * Get neighborhood insights for a location
 */
export async function getNeighborhoodInsights(location) {
  const prompt = `What makes ${location} in Chennai a good (or not good) residential area?
    Mention: schools, hospitals, metro connectivity, and future development.
    Keep it to 3 bullet points.`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error in getNeighborhoodInsights:', error);
    return "Neighborhood insights temporarily unavailable due to high demand. Please try again in a few moments.";
  }
}

/**
 * Analyze price trends for a location
 */
export async function analyzePriceTrends(properties, location) {
  const prices = properties
    .filter(p => p.location.city === location)
    .map(p => ({ bhk: p.bhk, price: p.price/100000 }));
  
  const prompt = `Based on these property prices in ${location}:
    ${JSON.stringify(prices)}
    What is the price trend per BHK? Give a 2-sentence market insight.`;
  
  try {
    const result = await callWithRetry(() => model.generateContent(prompt));
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error in analyzePriceTrends:', error);
    return "Price trend analysis temporarily unavailable due to high demand. Please try again in a few moments.";
  }
}