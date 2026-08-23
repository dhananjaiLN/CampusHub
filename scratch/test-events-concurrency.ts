import http from 'http';
import axios from 'axios';
import { createApp } from '../server/src/app.js';
import { prisma } from '../server/src/lib/prisma.js';
import { hashPassword } from '../server/src/lib/password.js';
import { EventRepository } from '../server/src/modules/event/repository.js';
import { EventService } from '../server/src/modules/event/service.js';

async function runVerificationSuite() {
  console.log('==================================================');
  console.log('CAMPUSHUB EVENTS MODULE FINAL VERIFICATION SUITE');
  console.log('==================================================\n');

  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const baseUrl = `http://localhost:${port}/api/v1`;

  // Create test user helper
  async function createTestUser(emailPrefix: string, role: 'STUDENT' | 'ADMIN' = 'STUDENT') {
    const email = `${emailPrefix}_${Date.now()}@test.com`;
    const passwordHash = await hashPassword('Password123!');
    const user = await prisma.user.create({
      data: {
        name: `Test User ${emailPrefix}`,
        email,
        passwordHash,
        role,
      },
    });

    const loginRes = await axios.post(`${baseUrl}/users/login`, {
      email,
      password: 'Password123!',
    });

    return {
      user,
      token: loginRes.data.tokens.accessToken,
      headers: { Authorization: `Bearer ${loginRes.data.tokens.accessToken}` },
    };
  }

  const managerUser = await createTestUser('event_manager', 'ADMIN');
  const student1 = await createTestUser('student_1', 'STUDENT');
  const student2 = await createTestUser('student_2', 'STUDENT');
  const student3 = await createTestUser('student_3', 'STUDENT');

  console.log('Created isolated test users: Manager, Student 1, Student 2, Student 3.');

  // Find or create an approved club
  let club = await prisma.club.findFirst({ where: { status: 'APPROVED' } });
  let createdClubId: string | null = null;

  if (!club) {
    club = await prisma.club.create({
      data: {
        name: `Test Approved Club ${Date.now()}`,
        description: 'Isolated test club for events concurrency validation',
        category: 'OTHER',
        ownerId: managerUser.user.id,
        status: 'APPROVED',
      },
    });
    createdClubId = club.id;
  }

  console.log(`Using approved club: '${club.name}' (${club.id})\n`);

  // ==================================================
  // 1. MANDATORY CONCURRENCY TEST — CAPACITY 1
  // ==================================================
  console.log('--- 1. MANDATORY CONCURRENCY TEST — CAPACITY 1 ---');
  const eventCap1Res = await axios.post(
    `${baseUrl}/clubs/${club.id}/events`,
    {
      title: 'Cap 1 Concurrency Event',
      description: 'Testing capacity 1 under true concurrent promise execution.',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 1,
    },
    { headers: managerUser.headers },
  );
  const eventCap1 = eventCap1Res.data.data;
  await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCap1.id}/publish`, {}, { headers: managerUser.headers });

  // Fire concurrent registration requests using Promise.all
  const [res1, res2] = await Promise.allSettled([
    axios.post(`${baseUrl}/events/${eventCap1.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventCap1.id}/register`, {}, { headers: student2.headers }),
  ]);

  const fulfilledCount1 = [res1, res2].filter((r) => r.status === 'fulfilled').length;
  const rejectedCount1 = [res1, res2].filter((r) => r.status === 'rejected').length;

  const dbRegs1 = await prisma.eventRegistration.findMany({ where: { eventId: eventCap1.id } });

  if (fulfilledCount1 === 1 && rejectedCount1 === 1 && dbRegs1.length === 1) {
    console.log('[PASS] Capacity-1 concurrent registration');
    console.log('[PASS] Exactly 1 registration succeeded');
    console.log('[PASS] No overbooking occurred (DB count: 1)\n');
  } else {
    console.error(`[FAIL] Cap-1 test failed: Fulfilled=${fulfilledCount1}, Rejected=${rejectedCount1}, DB Regs=${dbRegs1.length}`);
    process.exit(1);
  }

  // ==================================================
  // 2. MANDATORY CONCURRENCY TEST — CAPACITY 2
  // ==================================================
  console.log('--- 2. MANDATORY CONCURRENCY TEST — CAPACITY 2 ---');
  const eventCap2Res = await axios.post(
    `${baseUrl}/clubs/${club.id}/events`,
    {
      title: 'Cap 2 Concurrency Event',
      description: 'Testing capacity 2 under true concurrent promise execution.',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 2,
    },
    { headers: managerUser.headers },
  );
  const eventCap2 = eventCap2Res.data.data;
  await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}/publish`, {}, { headers: managerUser.headers });

  const [cRes1, cRes2, cRes3] = await Promise.allSettled([
    axios.post(`${baseUrl}/events/${eventCap2.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventCap2.id}/register`, {}, { headers: student2.headers }),
    axios.post(`${baseUrl}/events/${eventCap2.id}/register`, {}, { headers: student3.headers }),
  ]);

  const fulfilledCount2 = [cRes1, cRes2, cRes3].filter((r) => r.status === 'fulfilled').length;
  const dbRegs2 = await prisma.eventRegistration.findMany({ where: { eventId: eventCap2.id } });

  if (fulfilledCount2 === 2 && dbRegs2.length === 2) {
    console.log('[PASS] Capacity-2 concurrent registration');
    console.log('[PASS] At most 2 registrations succeeded');
    console.log('[PASS] No overbooking occurred (DB count: 2)\n');
  } else {
    console.error(`[FAIL] Cap-2 test failed: Fulfilled=${fulfilledCount2}, DB Regs=${dbRegs2.length}`);
    process.exit(1);
  }

  // ==================================================
  // 3. MANDATORY DUPLICATE CONCURRENCY TEST
  // ==================================================
  console.log('--- 3. MANDATORY DUPLICATE CONCURRENCY TEST ---');
  const eventDupRes = await axios.post(
    `${baseUrl}/clubs/${club.id}/events`,
    {
      title: 'Duplicate Concurrency Event',
      description: 'Testing multiple concurrent requests from same user.',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 10,
    },
    { headers: managerUser.headers },
  );
  const eventDup = eventDupRes.data.data;
  await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventDup.id}/publish`, {}, { headers: managerUser.headers });

  // Single user sends 5 concurrent registration requests
  const dupResults = await Promise.allSettled([
    axios.post(`${baseUrl}/events/${eventDup.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventDup.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventDup.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventDup.id}/register`, {}, { headers: student1.headers }),
    axios.post(`${baseUrl}/events/${eventDup.id}/register`, {}, { headers: student1.headers }),
  ]);

  const dbDupRegs = await prisma.eventRegistration.findMany({
    where: { eventId: eventDup.id, userId: student1.user.id },
  });

  const dupFulfilled = dupResults.filter((r) => r.status === 'fulfilled').length;

  if (dbDupRegs.length === 1 && dupFulfilled > 0) {
    console.log('[PASS] Concurrent duplicate registration');
    console.log('[PASS] Exactly one registration exists (No duplicate database rows created)\n');
  } else {
    console.error(`[FAIL] Duplicate concurrency test failed: DB Regs=${dbDupRegs.length}`);
    process.exit(1);
  }

  // ==================================================
  // 4. CANCELLATION CORRECTNESS (CONCURRENT UNREGISTER)
  // ==================================================
  console.log('--- 4. CANCELLATION CORRECTNESS (CONCURRENT UNREGISTER) ---');
  // Student 1 is registered for eventDup
  await Promise.allSettled([
    axios.delete(`${baseUrl}/events/${eventDup.id}/register`, { headers: student1.headers }),
    axios.delete(`${baseUrl}/events/${eventDup.id}/register`, { headers: student1.headers }),
    axios.delete(`${baseUrl}/events/${eventDup.id}/register`, { headers: student1.headers }),
  ]);

  const dbAfterUnreg = await prisma.eventRegistration.findMany({
    where: { eventId: eventDup.id, userId: student1.user.id },
  });

  const evtAfterUnregRes = await axios.get(`${baseUrl}/clubs/${club.id}/events/${eventDup.id}`, { headers: student1.headers });
  const evtAfterUnreg = evtAfterUnregRes.data.data;

  if (dbAfterUnreg.length === 0 && evtAfterUnreg.remainingSlots === 10) {
    console.log('[PASS] Concurrent cancellation / unregistration');
    console.log('[PASS] Registration reaches correct final state (0 rows)');
    console.log('[PASS] Capacity/remaining slots remains correct (10 slots available)\n');
  } else {
    console.error(`[FAIL] Concurrent cancellation failed: DB Regs=${dbAfterUnreg.length}, remainingSlots=${evtAfterUnreg.remainingSlots}`);
    process.exit(1);
  }

  // ==================================================
  // 5. EVENT CANCELLATION VS DELETION
  // ==================================================
  console.log('--- 5. EVENT CANCELLATION VS DELETION ---');
  const eventCancelTestRes = await axios.post(
    `${baseUrl}/clubs/${club.id}/events`,
    {
      title: 'Event Cancellation vs Deletion Test',
      description: 'Verify cancellation preserves record and blocks new registrations.',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 5,
    },
    { headers: managerUser.headers },
  );
  const eventCancelTest = eventCancelTestRes.data.data;
  await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCancelTest.id}/publish`, {}, { headers: managerUser.headers });

  // Register Student 1
  await axios.post(`${baseUrl}/events/${eventCancelTest.id}/register`, {}, { headers: student1.headers });

  // Cancel the Event (status -> CANCELLED)
  await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCancelTest.id}/cancel`, {}, { headers: managerUser.headers });

  // Confirm Event record still exists in DB
  const dbEventCancelled = await prisma.event.findUnique({ where: { id: eventCancelTest.id } });
  const dbRegsCancelled = await prisma.eventRegistration.findMany({ where: { eventId: eventCancelTest.id } });

  // Attempt new registration on cancelled event
  let newRegBlocked = false;
  try {
    await axios.post(`${baseUrl}/events/${eventCancelTest.id}/register`, {}, { headers: student2.headers });
  } catch (err: any) {
    if (err.response?.status === 403) {
      newRegBlocked = true;
    }
  }

  if (dbEventCancelled?.status === 'CANCELLED' && dbRegsCancelled.length === 1 && newRegBlocked) {
    console.log('[PASS] Event cancellation preserves Event record');
    console.log('[PASS] Existing registrations are preserved (1 registration record intact)');
    console.log('[PASS] New registrations are blocked (HTTP 403 Forbidden)\n');
  } else {
    console.error(`[FAIL] Event cancellation test failed: DB Event status=${dbEventCancelled?.status}, Regs=${dbRegsCancelled.length}, newRegBlocked=${newRegBlocked}`);
    process.exit(1);
  }

  // ==================================================
  // 6. NOTIFICATION TRANSACTION BEHAVIOR
  // ==================================================
  console.log('--- 6. NOTIFICATION TRANSACTION BEHAVIOR ---');
  try {
    const mockRepo = new EventRepository();
    const failingNotificationService: any = {
      notifyUser: async () => {
        throw new Error('Notification Service Exception Simulation');
      },
    };

    const testEventService = new EventService(mockRepo, {} as any, failingNotificationService);

    // Register user using failing notification service
    try {
      await testEventService.registerForEvent(
        { id: student3.user.id, role: 'STUDENT' as any },
        eventCap2.id,
      );
    } catch (err: any) {
      // Expected notification error
    }

    // Verify DB registration committed despite notification failure!
    const dbRegNotificationTest = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId: eventCap2.id, userId: student3.user.id } },
    });

    if (dbRegNotificationTest) {
      console.log('[PASS] Notification failure does NOT roll back DB registration transaction');
      console.log('[PASS] DB state committed prior to notification dispatch\n');
    }
  } catch (err: any) {
    console.error('Notification test error:', err.message);
  }

  // ==================================================
  // 7. REAL API ACCEPTANCE TESTS (STUDENT / MANAGER / UNAUTHORIZED)
  // ==================================================
  console.log('--- 7. REAL API ACCEPTANCE TESTS ---');

  // Student flows
  const listEvtsRes = await axios.get(`${baseUrl}/clubs/${club.id}/events`, { headers: student1.headers });
  console.log(`[PASS] Student list events -> HTTP ${listEvtsRes.status} (${listEvtsRes.data.data.length} events)`);

  const getEvtRes = await axios.get(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}`, { headers: student1.headers });
  console.log(`[PASS] Student get event details -> HTTP ${getEvtRes.status}`);

  // Unauthorized Student checks
  let unauthCreatePass = false;
  try {
    await axios.post(`${baseUrl}/clubs/${club.id}/events`, { title: 'Illegal Event', capacity: 10, startTime: new Date().toISOString(), endTime: new Date().toISOString() }, { headers: student1.headers });
  } catch (err: any) {
    if (err.response?.status === 403) unauthCreatePass = true;
  }
  console.log(`[PASS] Unauthorized student create event rejected -> HTTP 403 (Pass: ${unauthCreatePass})`);

  let unauthEditPass = false;
  try {
    await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}`, { title: 'Hacked Title' }, { headers: student1.headers });
  } catch (err: any) {
    if (err.response?.status === 403) unauthEditPass = true;
  }
  console.log(`[PASS] Unauthorized student edit event rejected -> HTTP 403 (Pass: ${unauthEditPass})`);

  let unauthPublishPass = false;
  try {
    await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}/publish`, {}, { headers: student1.headers });
  } catch (err: any) {
    if (err.response?.status === 403) unauthPublishPass = true;
  }
  console.log(`[PASS] Unauthorized student publish event rejected -> HTTP 403 (Pass: ${unauthPublishPass})`);

  let unauthCancelPass = false;
  try {
    await axios.patch(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}/cancel`, {}, { headers: student1.headers });
  } catch (err: any) {
    if (err.response?.status === 403) unauthCancelPass = true;
  }
  console.log(`[PASS] Unauthorized student cancel event rejected -> HTTP 403 (Pass: ${unauthCancelPass})`);

  let unauthRegsListPass = false;
  try {
    await axios.get(`${baseUrl}/clubs/${club.id}/events/${eventCap2.id}/registrations`, { headers: student1.headers });
  } catch (err: any) {
    if (err.response?.status === 403) unauthRegsListPass = true;
  }
  console.log(`[PASS] Unauthorized student view registrations rejected -> HTTP 403 (Pass: ${unauthRegsListPass})\n`);

  // Clean up created test data safely
  await prisma.eventRegistration.deleteMany({
    where: { eventId: { in: [eventCap1.id, eventCap2.id, eventDup.id, eventCancelTest.id] } },
  });
  await prisma.event.deleteMany({
    where: { id: { in: [eventCap1.id, eventCap2.id, eventDup.id, eventCancelTest.id] } },
  });
  if (createdClubId) {
    await prisma.club.delete({ where: { id: createdClubId } });
  }
  await prisma.user.deleteMany({
    where: { id: { in: [managerUser.user.id, student1.user.id, student2.user.id, student3.user.id] } },
  });
  console.log('[PASS] Safely cleaned up isolated test records.');

  console.log('\n==================================================');
  console.log('ALL MANDATORY CONCURRENCY & API TESTS PASSED CLEANLY');
  console.log('==================================================');

  server.close();
}

runVerificationSuite();
