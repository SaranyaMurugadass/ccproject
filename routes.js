import { exec } from 'child_process';
import fs from 'fs';
import { 
  explainPricePrediction, 
  generatePropertyDescription, 
  analyseReviewSentiment,
  chatbotQuery,
  getInvestmentScore,    
  getNeighborhoodInsights, 
  compareProperties 
} from './geminiService.js';

export function setupRoutes(app) {
  
  // Root route - redirects to /api
  app.get('/', (req, res) => {
    res.redirect('/api');
  });
  
  // Welcome route - handles GET requests to /api
  app.get('/api', (req, res) => {
    res.json({ 
      message: 'Real Estate Portal API is running!',
      endpoints: [
        'POST /api/gemini/explain - Explain ML price predictions',
        'POST /api/gemini/describe - Generate property descriptions',
        'POST /api/gemini/sentiment - Analyze review sentiment',
        'POST /api/gemini/chat - AI property assistant chatbot',
        'POST /api/gemini/investment-score - Calculate investment score',
        'POST /api/gemini/neighborhood - Get neighborhood insights',
        'POST /api/gemini/compare - Compare two properties'
      ]
    });
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      message: 'Backend server is running',
      timestamp: new Date().toISOString()
    });
  });
  
  // Endpoint 1: Explain price prediction
  app.post('/api/gemini/explain', async (req, res) => {
    try {
      const { area, bhk, location, predictedPrice } = req.body;
      
      if (!area || !bhk || !location || !predictedPrice) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const explanation = await explainPricePrediction(area, bhk, location, predictedPrice);
      res.json({ success: true, explanation });
      
    } catch (error) {
      console.error('Error in /explain:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Endpoint 2: Generate property description
  app.post('/api/gemini/describe', async (req, res) => {
    try {
      const { bhk, area, location, amenities, price } = req.body;
      
      if (!bhk || !area || !location) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const description = await generatePropertyDescription(bhk, area, location, amenities || [], price || 0);
      res.json({ success: true, description });
      
    } catch (error) {
      console.error('Error in /describe:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Endpoint 3: Analyze review sentiment
  app.post('/api/gemini/sentiment', async (req, res) => {
    try {
      const { reviews } = req.body;
      
      if (!reviews || !Array.isArray(reviews)) {
        return res.status(400).json({ error: 'Reviews array is required' });
      }
      
      const sentiment = await analyseReviewSentiment(reviews);
      res.json({ success: true, sentiment });
      
    } catch (error) {
      console.error('Error in /sentiment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Endpoint 4: Chatbot query
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { message, propertyContext } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }
      
      const response = await chatbotQuery(message, propertyContext);
      res.json({ success: true, response });
      
    } catch (error) {
      console.error('Error in /chat:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Endpoint 5: Price Prediction (ML model)
  app.post('/api/predict-price', async (req, res) => {
    try {
      const { area, bhk, location, amenities } = req.body;
      
      // Call your Python ML model
      const pythonScript = `
import pandas as pd
import joblib

model = joblib.load('house_price_model.pkl')
features = pd.DataFrame([{
    'area': ${area},
    'bhk': ${bhk},
    'location': '${location}',
    'amenities_score': ${amenities.length}
}])
prediction = model.predict(features)[0]
print(prediction)
      `;
      
      exec(`python -c "${pythonScript}"`, (error, stdout) => {
        if (error) {
          res.json({ success: false, error: error.message });
        } else {
          res.json({ success: true, predictedPrice: parseFloat(stdout) });
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Prediction failed' });
    }
  });

  // Endpoint 6: Investment Score
  app.post('/api/gemini/investment-score', async (req, res) => {
    try {
      const { area, bhk, location, price, amenities } = req.body;
      
      if (!area || !bhk || !location || !price) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const score = await getInvestmentScore(area, bhk, location, price, amenities || []);
      res.json({ success: true, score });
      
    } catch (error) {
      console.error('Error in /investment-score:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Endpoint 7: Neighborhood Insights
  app.post('/api/gemini/neighborhood', async (req, res) => {
    try {
      const { location } = req.body;
      
      if (!location) {
        return res.status(400).json({ error: 'Location is required' });
      }
      
      const insights = await getNeighborhoodInsights(location);
      res.json({ success: true, insights });
      
    } catch (error) {
      console.error('Error in /neighborhood:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Endpoint 8: Compare Properties
  app.post('/api/gemini/compare', async (req, res) => {
    try {
      const { property1, property2 } = req.body;
      
      if (!property1 || !property2) {
        return res.status(400).json({ error: 'Two properties are required for comparison' });
      }
      
      const comparison = await compareProperties(property1, property2);
      res.json({ success: true, comparison });
      
    } catch (error) {
      console.error('Error in /compare:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
}