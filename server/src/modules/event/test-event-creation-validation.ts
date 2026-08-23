import http from 'http';
import axios from 'axios';
import { createApp } from '../../app.js';
import { prisma } from '../../lib/prisma.js';
import { hashPassword } from '../../lib/password.js';

async function verifyEventCreationValidationUX() {
  console.log('==================================================');
  console.log('CAMPUSHUB EVENT CREATION VALIDATION & FLOW TEST');
  console.log('==================================================\n');

  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const baseUrl = `http://localhost:${port}/api/v1`;

  // Create test manager user
  const email = `manager_val_${Date.now()}@test.com`;
  const passwordHash = await hashPassword('Password123!');
  const managerUser = await prisma.user.create({
    data: {
      name: 'Validation Manager',
      email,
      passwordHash,
      role: 'ADMIN',
    },
  });

  const loginRes = await axios.post(`${baseUrl}/users/login`, {
    email,
    password: 'Password123!',
  });
  const headers = { Authorization: `Bearer ${loginRes.data.tokens.accessToken}` };

  // Create an approved club
  const club = await prisma.club.create({
    data: {
      name: `Validation Test Club ${Date.now()}`,
      description: 'Test club for validating event creation UX',
      category: 'OTHER',
      ownerId: managerUser.id,
      status: 'APPROVED',
    },
  });

  console.log(`[PASS] Setup test environment with club '${club.name}' (${club.id})`);

  // ==================================================
  // STEP 1: SUBMIT INVALID EVENT (DESCRIPTION < 10 CHARS)
  // ==================================================
  console.log('\n--- 1. SUBMIT INVALID EVENT (description: "New event" = 9 chars) ---');
  let invalidRejected = false;
  let rejectedErrorData: any = null;

  try {
    await axios.post(
      `${baseUrl}/clubs/${club.id}/events`,
      {
        title: 'New',
        location: 'Auditorium',
        description: 'New event', // 9 characters! invalid!
        startTime: new Date(Date.now() + 86400000).toISOString(),
        endTime: new Date(Date.now() + 172800000).toISOString(),
        capacity: 10,
      },
      { headers },
    );
  } catch (err: any) {
    if (err.response?.status === 400) {
      invalidRejected = true;
      rejectedErrorData = err.response.data;
    }
  }

  if (invalidRejected && rejectedErrorData?.errors?.some((e: any) => e.field === 'description')) {
    console.log('[PASS] Backend correctly rejected short description with HTTP 400 Bad Request');
    console.log('[PASS] Validation Error Payload contains field-specific issue:', JSON.stringify(rejectedErrorData.errors));
  } else {
    console.error('[FAIL] Invalid description was not rejected properly:', rejectedErrorData);
    process.exit(1);
  }

  // ==================================================
  // STEP 2: SUBMIT VALID EVENT (DESCRIPTION = 42 CHARS)
  // ==================================================
  console.log('\n--- 2. SUBMIT VALID EVENT (description: "CampusHub technology workshop for students.") ---');
  const validDescription = 'CampusHub technology workshop for students.';
  const validCreateRes = await axios.post(
    `${baseUrl}/clubs/${club.id}/events`,
    {
      title: 'New Workshop Event',
      location: 'Auditorium',
      description: validDescription,
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 10,
    },
    { headers },
  );

  const createdEvent = validCreateRes.data.data;
  if (validCreateRes.status === 201 && createdEvent.status === 'DRAFT' && createdEvent.description === validDescription) {
    console.log(`[PASS] Event successfully created with status '${createdEvent.status}'`);
    console.log(`[PASS] Event ID: ${createdEvent.id}`);
  } else {
    console.error('[FAIL] Valid event creation failed:', validCreateRes.data);
    process.exit(1);
  }

  // ==================================================
  // STEP 3: CONFIRM EVENT APPEARS IN MANAGER'S LIST
  // ==================================================
  console.log('\n--- 3. CONFIRM CREATED EVENT APPEARS IN EVENT LIST ---');
  const listRes = await axios.get(`${baseUrl}/clubs/${club.id}/events`, { headers });
  const foundInList = listRes.data.data.find((e: any) => e.id === createdEvent.id);

  if (foundInList) {
    console.log(`[PASS] Newly created event '${foundInList.title}' is visible in manager's event list`);
  } else {
    console.error('[FAIL] Created event not found in list response');
    process.exit(1);
  }

  // Clean up isolated test data
  await prisma.event.delete({ where: { id: createdEvent.id } });
  await prisma.club.delete({ where: { id: club.id } });
  await prisma.user.delete({ where: { id: managerUser.id } });
  console.log('\n[PASS] Cleaned up test data safely.');

  console.log('\n==================================================');
  console.log('EVENT CREATION VALIDATION & FLOW VERIFIED SUCCESSFULLY');
  console.log('==================================================');

  server.close();
}

verifyEventCreationValidationUX();
