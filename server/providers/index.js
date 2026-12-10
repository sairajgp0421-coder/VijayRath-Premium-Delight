import { RazorpayProvider } from './RazorpayProvider.js';
import { SimulatedProvider } from './SimulatedProvider.js';

let razorpayInstance = null;
let simulatedInstance = null;

export function getActiveProvider() {
  const razorpay = new RazorpayProvider();
  
  // If real Razorpay credentials exist, always use Razorpay
  if (razorpay.isConfigured()) {
    if (!razorpayInstance) razorpayInstance = razorpay;
    return razorpayInstance;
  }

  // If no credentials, check if we are in development mode and simulator is allowed
  const isDev = process.env.NODE_ENV !== 'production';
  const simulatorEnabled = process.env.ENABLE_DEV_PAYMENT_SIMULATOR !== 'false';

  if (isDev && simulatorEnabled) {
    if (!simulatedInstance) {
      simulatedInstance = new SimulatedProvider();
    }
    return simulatedInstance;
  }

  // Return unconfigured Razorpay provider (will cleanly inform client of missing setup)
  return razorpay;
}

export { RazorpayProvider, SimulatedProvider };
