const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const https = require('https');

const serviceAccount = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../firebase-service-account.json'), 'utf8')
);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

async function fetchWebClientConfig() {
  const credential = admin.credential.cert(serviceAccount);
  const tokenObj = await credential.getAccessToken();
  const accessToken = tokenObj.access_token;

  console.log('Access token obtained successfully.');

  const options = {
    hostname: 'firebase.googleapis.com',
    path: `/v1beta1/projects/${serviceAccount.project_id}/webApps`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', async () => {
        try {
          const parsed = JSON.parse(data);
          console.log('Web Apps list response:', JSON.stringify(parsed, null, 2));

          if (parsed.apps && parsed.apps.length > 0) {
            const appId = parsed.apps[0].appId;
            console.log('Fetching config for appId:', appId);
            
            // Fetch config for this web app
            const configReq = https.request({
              hostname: 'firebase.googleapis.com',
              path: `/v1beta1/projects/${serviceAccount.project_id}/webApps/${appId}/config`,
              method: 'GET',
              headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json'
              }
            }, configRes => {
              let cData = '';
              configRes.on('data', chunk => cData += chunk);
              configRes.on('end', () => {
                const configParsed = JSON.parse(cData);
                console.log('Web App Config:', JSON.stringify(configParsed, null, 2));
                resolve(configParsed);
              });
            });
            configReq.on('error', reject);
            configReq.end();
          } else {
            console.log('No Web App registered in project vijayrath-8b406 yet.');
            resolve(null);
          }
        } catch (e) {
          console.error('Error parsing response:', e, data);
          resolve(null);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

fetchWebClientConfig().then(config => {
  if (config) {
    const envPath = path.resolve(__dirname, '../.env');
    let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

    const firebaseVars = [
      `VITE_FIREBASE_API_KEY=${config.apiKey || ''}`,
      `VITE_FIREBASE_AUTH_DOMAIN=${config.authDomain || 'vijayrath-8b406.firebaseapp.com'}`,
      `VITE_FIREBASE_PROJECT_ID=${config.projectId || 'vijayrath-8b406'}`,
      `VITE_FIREBASE_STORAGE_BUCKET=${config.storageBucket || 'vijayrath-8b406.firebasestorage.app'}`,
      `VITE_FIREBASE_MESSAGING_SENDER_ID=${config.messagingSenderId || '102604872885779214378'}`,
      `VITE_FIREBASE_APP_ID=${config.appId || ''}`
    ];

    const cleanedLines = envContent
      .split('\n')
      .filter(line => !line.startsWith('VITE_FIREBASE_'));

    cleanedLines.push('\n# FIREBASE WEB CLIENT CONFIGURATION');
    cleanedLines.push(...firebaseVars);

    fs.writeFileSync(envPath, cleanedLines.join('\n').trim() + '\n', 'utf8');
    console.log('✓ Wrote real Firebase Web configuration into .env!');
  }
  process.exit(0);
}).catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
