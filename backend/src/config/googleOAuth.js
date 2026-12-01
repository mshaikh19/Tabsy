const { google } = require("googleapis");

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/v1/contacts/google/callback";

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.warn("Google OAuth credentials not configured. Google Contacts integration will not work.");
}

const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
);

const SCOPES = [
  "https://www.googleapis.com/auth/contacts.readonly",
];

function getAuthUrl(state) {
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    state,
    prompt: "consent",
  });
}

async function getTokens(code) {
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

function setCredentials(tokens) {
  oauth2Client.setCredentials(tokens);
}

async function refreshAccessToken(refreshToken) {
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  const { credentials } = await oauth2Client.refreshAccessToken();
  return credentials;
}

async function getPeopleService(accessToken, refreshToken) {
  const client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_CALLBACK_URL,
  );
  client.setCredentials({ access_token: accessToken, refresh_token: refreshToken });

  if (client.isTokenExpiring()) {
    try {
      const { credentials } = await client.refreshAccessToken();
      client.setCredentials(credentials);
    } catch (err) {
      throw new Error("Failed to refresh Google access token");
    }
  }

  return google.people({ version: "v1", auth: client });
}

async function listConnections(peopleService, pageSize = 2000) {
  const connections = [];
  let pageToken;

  do {
    const res = await peopleService.people.connections.list({
      resourceName: "people/me",
      pageSize,
      pageToken,
      personFields: "names,emailAddresses,phoneNumbers",
    });

    if (res.data.connections) {
      connections.push(...res.data.connections);
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return connections;
}

async function revokeAccess(accessToken) {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${accessToken}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
}

module.exports = {
  oauth2Client,
  getAuthUrl,
  getTokens,
  setCredentials,
  refreshAccessToken,
  getPeopleService,
  listConnections,
  revokeAccess,
  SCOPES,
};