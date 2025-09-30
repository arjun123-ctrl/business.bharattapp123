import axios from 'axios';
import { NextResponse } from 'next/server';

const GOOGLE_PLACES_API_KEY = 'AIzaSyAY5OddBIABOohFpEiAfzUyGD7aKK--8J8'; // Replace with your actual key

export  async function POST(request) {
    const { businessName, location = 'India' } = await request.json();

    if (!businessName) {
        return NextResponse.json({ error: 'Please provide a business name' });
    }

    try {
        // Call Google Places API to find the business by name and location
        const placeSearchUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(businessName + ' ' + location)}&inputtype=textquery&fields=place_id&key=${GOOGLE_PLACES_API_KEY}`;

        const placeResponse = await axios.get(placeSearchUrl);

        if (placeResponse.data.candidates.length === 0) {
            return NextResponse.json({ error: 'Business not found' });
        }

        // Get the Place ID of the first matching business
        const placeId = placeResponse.data.candidates[0].place_id;

        // Create the direct Google review link using the Place ID
        const reviewLink = `https://search.google.com/local/writereview?placeid=${placeId}`;

        // Return the review link as a response
        NextResponse.json({ reviewLink });
    } catch (error) {
        console.error(error);
        NextResponse.json({ error: 'An error occurred while fetching the review link' });
    }
}
