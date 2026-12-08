/* AgriRent frontend config – point to backend + Razorpay */
window.AGRI_CONFIG = {
  // Backend API base. Default expects: cd backend && npm install && npm start  → http://localhost:4000
  API_BASE: localStorage.getItem('agrirent_api_base') || (location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:4000' : 'https://agrirent-t4f0.onrender.com'),
  // Put your Razorpay TEST Key ID here (https://dashboard.razorpay.com → Test mode).
  // Leave as TEST placeholder: checkout opens in simulation mode.
  RAZORPAY_KEY_ID: 'rzp_test_1DP5mmOlF5G5ag',
  APP_NAME: 'AgriRent',
  CURRENCY: 'INR'
};
