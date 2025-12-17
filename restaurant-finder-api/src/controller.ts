// src/controller.ts
import { Request, Response } from 'express';
import { createRestaurantSuggestion } from './service';
import { getMockHealthAssessment } from './mockHealthService';

export const getRestaurantSuggestions = async (req: Request, res: Response) => {
  try {
    const { latitude, longitude } = req.body;
    const patientId = req.user?.patientId;

    if (!latitude || !longitude || !patientId) {
      return res.status(400).json({ message: 'Missing required fields: latitude, longitude, and patientId' });
    }

    //connecting the controller's data to the service's logic.
    const suggestions = await createRestaurantSuggestion(
      patientId,
      { latitude, longitude },
    );

    // 3. Return a 200 OK response with the suggestions from the service.
    res.status(200).json(suggestions);

  } catch (error) {
    console.error('Error in getRestaurantSuggestions:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};