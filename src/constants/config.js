// Set this to true to use the production/deployed backend
const IS_PRODUCTION = true; 

const DEV_URL = 'http://10.85.54.48:5001'; 
const PROD_URL = 'https://workn-ai-backend-v-1-0.vercel.app/'; 

const BASE_URL = IS_PRODUCTION ? PROD_URL : DEV_URL;

export default {
  API_URL: `${BASE_URL}/api`,
  BASE_URL
};
