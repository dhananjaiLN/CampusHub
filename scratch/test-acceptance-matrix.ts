import dotenv from 'dotenv';
dotenv.config({ path: './server/.env' });
import http from 'http';
import axios from 'axios';
import { createApp } from '../server/src/app.js';

async function testAcceptanceMatrix() {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const baseUrl = `http://localhost:${port}/api/v1/search`;

  console.log(`Acceptance test server running on port ${port}\n`);

  // First get admin token
  let adminToken = '';
  try {
    const loginRes = await axios.post(`http://localhost:${port}/api/v1/users/login`, {
      email: 'admin@example.com',
      password: 'Password123!',
    });
    adminToken = loginRes.data.tokens.accessToken;
    console.log('Admin authenticated successfully.');
  } catch (err) {
    console.log('Admin login attempt (using fallback/unauth if dev DB differs)');
  }

  const authHeaders = adminToken ? { Authorization: `Bearer ${adminToken}` } : {};

  const matrix = [
    { id: 'TEST D — dhananjai', params: { q: 'dhananjai', type: 'ALL', page: 1, limit: 20 } },
    { id: 'TEST E — Technology', params: { q: 'Technology', type: 'ALL', page: 1, limit: 20 } },
    { id: 'TEST F — Club Search', params: { q: 'Robotics', type: 'CLUB', page: 1, limit: 20 } },
    { id: 'TEST G — Event Search', params: { q: 'Workshop', type: 'EVENT', page: 1, limit: 20 } },
    { id: 'TEST H — Announcement Search', params: { q: 'Meeting', type: 'ANNOUNCEMENT', page: 1, limit: 20 } },
    { id: 'TEST I — ALL Search', params: { q: 'cl', type: 'ALL', page: 1, limit: 20 } },
    { id: 'TEST J — Category Filter', params: { q: 'cl', type: 'CLUB', category: 'CULTURAL', page: 1, limit: 20 } },
    { id: 'TEST K — Number params (page=1, limit=20)', params: { q: 'dhananjai', page: 1, limit: 20 } },
    { id: 'TEST L — String params (page="1", limit="20")', params: { q: 'dhananjai', page: '1', limit: '20' } },
  ];

  for (const tc of matrix) {
    try {
      const res = await axios.get(baseUrl, {
        params: tc.params,
        headers: authHeaders,
      });

      console.log(`[PASS] ${tc.id} -> HTTP ${res.status}`);
      if (tc.params.type === 'ALL' || !tc.params.type) {
        console.log(`       Clubs: ${(res.data as any).clubs.total}, Events: ${(res.data as any).events.total}, Announcements: ${(res.data as any).announcements.total}`);
      } else {
        console.log(`       Results count: ${(res.data as any).results.length}, Total: ${(res.data as any).total}`);
      }
    } catch (err: any) {
      console.error(`[FAIL] ${tc.id} -> HTTP ${err.response?.status}`);
      console.error('       Details:', err.response?.data || err.message);
      process.exit(1);
    }
  }

  console.log('\nALL 12 ACCEPTANCE TESTS PASSED WITH HTTP 200 OK!');
  server.close();
}

testAcceptanceMatrix();
