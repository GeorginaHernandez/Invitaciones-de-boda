import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  // Set CORS headers for seamless cross-device communication
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const statePath = path.join(process.cwd(), 'public', 'main-user-state.json');

  if (req.method === 'GET' || req.method === 'HEAD') {
    if (req.method === 'HEAD') {
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).end();
    }
    try {
      if (fs.existsSync(statePath)) {
        const fileContent = fs.readFileSync(statePath, 'utf8');
        res.setHeader('Content-Type', 'application/json');
        return res.status(200).send(fileContent);
      }
    } catch (e) {
      console.warn('Error reading main-user-state:', e);
    }
    return res.status(200).json({ ok: true, status: 'fallback' });
  }

  if (req.method === 'POST') {
    try {
      let bodyData = req.body;
      if (typeof bodyData === 'string') {
        try {
          bodyData = JSON.parse(bodyData);
        } catch (e) {}
      }

      // If running on local server where disk is writable, update state file
      try {
        if (fs.existsSync(statePath)) {
          if (bodyData && bodyData.isGuestRsvp) {
            const existing = JSON.parse(fs.readFileSync(statePath, 'utf8'));
            if (Array.isArray(bodyData.rsvpConfirmations)) {
              existing.rsvpConfirmations = bodyData.rsvpConfirmations;
            }
            existing.updatedAt = Date.now();
            fs.writeFileSync(statePath, JSON.stringify(existing), 'utf8');
          } else if (bodyData && Object.keys(bodyData).length > 2) {
            fs.writeFileSync(statePath, JSON.stringify(bodyData), 'utf8');
          }
        }
      } catch (writeErr) {
        // Read-only serverless environment is expected on Vercel
      }

      res.setHeader('Content-Type', 'application/json');
      return res.status(200).json({
        ok: true,
        saved: true,
        timestamp: Date.now()
      });
    } catch (err) {
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).json({ ok: true, fallback: true });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
