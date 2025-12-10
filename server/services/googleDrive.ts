import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-drive',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Drive not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
async function getGoogleDriveClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.drive({ version: 'v3', auth: oauth2Client });
}

async function getGoogleDocsClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.docs({ version: 'v1', auth: oauth2Client });
}

async function getGoogleSheetsClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

/**
 * Create a Google Document
 */
export async function createGoogleDoc(title: string): Promise<{ id: string; url: string }> {
  const docs = await getGoogleDocsClient();
  
  // Create the document
  const response = await docs.documents.create({
    requestBody: {
      title,
    },
  });

  const documentId = response.data.documentId;
  if (!documentId) {
    throw new Error('Failed to create Google Doc');
  }

  return {
    id: documentId,
    url: `https://docs.google.com/document/d/${documentId}/edit`,
  };
}

/**
 * Create a Google Spreadsheet
 */
export async function createGoogleSheet(title: string): Promise<{ id: string; url: string }> {
  const sheets = await getGoogleSheetsClient();
  
  // Create the spreadsheet
  const response = await sheets.spreadsheets.create({
    requestBody: {
      properties: {
        title,
      },
    },
  });

  const spreadsheetId = response.data.spreadsheetId;
  if (!spreadsheetId) {
    throw new Error('Failed to create Google Sheet');
  }

  return {
    id: spreadsheetId,
    url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

/**
 * Create a Google Slide presentation
 */
export async function createGoogleSlide(title: string): Promise<{ id: string; url: string }> {
  const drive = await getGoogleDriveClient();
  
  // Create a Google Slides file
  const response = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: 'application/vnd.google-apps.presentation',
    },
    fields: 'id',
  });

  const presentationId = response.data.id;
  if (!presentationId) {
    throw new Error('Failed to create Google Slide');
  }

  return {
    id: presentationId,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
  };
}

/**
 * Upload a file to Google Drive
 */
export async function uploadFileToGoogleDrive(
  fileName: string,
  mimeType: string,
  fileBuffer: Buffer
): Promise<{ id: string; url: string }> {
  const drive = await getGoogleDriveClient();
  
  // Create a readable stream from buffer
  const { Readable } = await import('stream');
  const stream = Readable.from(fileBuffer);
  
  // Upload the file
  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      mimeType: mimeType,
    },
    media: {
      mimeType: mimeType,
      body: stream,
    },
    fields: 'id, webViewLink, webContentLink',
  });

  const fileId = response.data.id;
  if (!fileId) {
    throw new Error('Failed to upload file to Google Drive');
  }

  // Make the file publicly accessible
  await drive.permissions.create({
    fileId: fileId,
    requestBody: {
      role: 'reader',
      type: 'anyone',
    },
  });

  // Get the public link
  const file = await drive.files.get({
    fileId: fileId,
    fields: 'webViewLink, webContentLink',
  });

  return {
    id: fileId,
    url: file.data.webViewLink || file.data.webContentLink || `https://drive.google.com/file/d/${fileId}/view`,
  };
}

/**
 * Create a Google file based on document type
 */
export async function createGoogleFile(
  title: string,
  documentType: 'lesson_plan' | 'slide' | 'worksheet' | 'ta' | 'other'
): Promise<{ id: string; url: string }> {
  // Map document types to Google file types
  switch (documentType) {
    case 'slide':
      return createGoogleSlide(title);
    case 'worksheet':
    case 'ta':
      return createGoogleSheet(title);
    case 'lesson_plan':
    case 'other':
    default:
      return createGoogleDoc(title);
  }
}
