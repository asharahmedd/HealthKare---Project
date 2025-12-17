// src/services/api.ts
import axios, { isAxiosError } from 'axios'; 
import type { RestaurantSuggestion } from 'src/types';

const apiClient = axios.create({
  baseURL: process.env.API_BASE_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getSuggestions = async (
  location: { latitude: number; longitude: number }
): Promise<RestaurantSuggestion[]> => {
  try {
    const response = await apiClient.post('/suggestions', location, {
      headers: {
        'Authorization': 'Bearer test-patient-123'
      }
    });

    return response.data;
  } catch (error: unknown) { 
    
    if (isAxiosError(error) && error.response) {
      
      console.error('API Error:', error.response.data);
      
      throw new Error(error.response.data.message || 'Failed to fetch suggestions from the server.');
    } else {
      // This handles non-API errors, like a network failure.
      console.error('Network or other error:', error);
      throw new Error('An unexpected network error occurred. Please check your connection.');
    }
  }
};