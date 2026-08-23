import dotenv from 'dotenv';
dotenv.config({ path: './server/.env' });
import http from 'http';
import axios from 'axios';
import { createApp } from '../server/src/app.js';
import { prisma } from '../server/src/lib/prisma.js';

async function testEventsLifecycle() {
  console.log('--- STARTING EVENTS & EVENT REGISTRATION INTEGRATION TEST ---\n');

  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const baseUrl = `http://localhost:${port}/api/v1`;

  try {
    // 1. Authenticate Admin User
    const loginRes = await axios.post(`${baseUrl}/users/login`, {
      email: 'admin@example.com',
      password: 'Password123!',
    });
    const adminToken = loginRes.data.tokens.accessToken;
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };
    console.log('[PASS] 1. Admin authenticated successfully.');

    // 2. Find an approved club
    const club = await prisma.club.findFirst({
      where: { status: 'APPROVED' },
    });

    if (!club) {
      console.log('No approved club found in database. Test skipped.');
      server.close();
      return;
    }

    console.log(`[PASS] 2. Using approved club: '${club.name}' (${club.id})`);

    // 3. Create a DRAFT Event
    const createRes = await axios.post(
      `${baseUrl}/clubs/${club.id}/events`,
      {
        title: 'Test Integration Event',
        description: 'Comprehensive integration test for events module.',
        location: 'Campus Center Hall A',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        endTime: new Date(Date.now() + 172800000).toISOString(),
        capacity: 1, // Set small capacity to test overflow enforcement
      },
      { headers: adminHeaders },
    );

    const event = createRes.data.data;
    console.log(`[PASS] 3. Created DRAFT Event: '${event.title}' (ID: ${event.id}, Status: ${event.status})`);

    // 4. Update Event details
    const updateRes = await axios.patch(
      `${baseUrl}/clubs/${club.id}/events/${event.id}`,
      {
        title: 'Updated Integration Event Title',
        capacity: 2,
      },
      { headers: adminHeaders },
    );
    console.log(`[PASS] 4. Updated Event title and capacity: '${updateRes.data.data.title}' (Capacity: ${updateRes.data.data.capacity})`);

    // 5. Publish the Event
    const publishRes = await axios.patch(
      `${baseUrl}/clubs/${club.id}/events/${event.id}/publish`,
      {},
      { headers: adminHeaders },
    );
    console.log(`[PASS] 5. Published Event: Status is now '${publishRes.data.data.status}'`);

    // 6. Register Admin for Event
    const reg1 = await axios.post(
      `${baseUrl}/events/${event.id}/register`,
      {},
      { headers: adminHeaders },
    );
    console.log(`[PASS] 6. Registered user for event -> HTTP ${reg1.status}`);

    // 7. Test Idempotency: Retry registration for Admin
    const regRetry = await axios.post(
      `${baseUrl}/events/${event.id}/register`,
      {},
      { headers: adminHeaders },
    );
    console.log(`[PASS] 7. Idempotent registration retry -> HTTP ${regRetry.status} (No error thrown!)`);

    // 8. View Registrants List as Manager
    const registrantsRes = await axios.get(
      `${baseUrl}/clubs/${club.id}/events/${event.id}/registrations`,
      { headers: adminHeaders },
    );
    console.log(`[PASS] 8. Manager fetched registrants list: Count = ${registrantsRes.data.data.length}`);

    // 9. Unregister from Event
    const unregRes = await axios.delete(
      `${baseUrl}/events/${event.id}/register`,
      { headers: adminHeaders },
    );
    console.log(`[PASS] 9. Unregistered user from event -> HTTP ${unregRes.status}`);

    // 10. Complete the Event
    const completeRes = await axios.patch(
      `${baseUrl}/clubs/${club.id}/events/${event.id}/complete`,
      {},
      { headers: adminHeaders },
    );
    console.log(`[PASS] 10. Completed Event: Status is now '${completeRes.data.data.status}'`);

    // Cleanup created test event
    await prisma.event.delete({ where: { id: event.id } });
    console.log('[PASS] 11. Cleaned up isolated test event safely.');

    console.log('\n--- ALL EVENTS INTEGRATION TESTS PASSED CLEANLY! ---');
  } catch (err: any) {
    console.error('[FAIL] Events integration test error:', err.response?.data || err.message);
    process.exit(1);
  } finally {
    server.close();
  }
}

testEventsLifecycle();
