import assert from 'node:assert';
import test, { describe } from 'node:test';
import { searchQuerySchema } from './schemas.js';
import { SearchService } from './service.js';

describe('Global Search Unit & Integration Tests', () => {
  test('Search Query Schema Validation - minimum query length and defaults', () => {
    const valid = searchQuerySchema.parse({ q: 'robotics', type: 'CLUB' });
    assert.strictEqual(valid.q, 'robotics');
    assert.strictEqual(valid.type, 'CLUB');
    assert.strictEqual(valid.page, 1);
    assert.strictEqual(valid.limit, 20);
  });

  test('Search Query Schema Validation - enforces max limit 50 and min page 1', () => {
    const invalidLimit = searchQuerySchema.safeParse({ limit: '100' });
    assert.strictEqual(invalidLimit.success, false);

    const invalidPage = searchQuerySchema.safeParse({ page: '0' });
    assert.strictEqual(invalidPage.success, false);
  });

  test('Search Query Schema Validation - rejects invalid type enum', () => {
    const invalidType = searchQuerySchema.safeParse({ type: 'SUPER_SEARCH' });
    assert.strictEqual(invalidType.success, false);
  });

  test('Relevance Tier Ordering Verification', async () => {
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async (_query: string) => [
        {
          id: '1',
          name: 'Robotics Club',
          description: 'A club for robotics',
          category: 'ROBOTICS',
          logoUrl: null,
          coverImageUrl: null,
          ownerId: 'u1',
          status: 'APPROVED',
          createdAt: new Date('2026-01-01'),
          owner: { id: 'u1', name: 'Alice' },
          _count: { members: 10 },
        },
        {
          id: '2',
          name: 'robotics',
          description: 'Exact match club',
          category: 'ROBOTICS',
          logoUrl: null,
          coverImageUrl: null,
          ownerId: 'u2',
          status: 'APPROVED',
          createdAt: new Date('2026-01-02'),
          owner: { id: 'u2', name: 'Bob' },
          _count: { members: 5 },
        },
        {
          id: '3',
          name: 'Advanced Automation',
          description: 'We build robotics projects',
          category: 'ROBOTICS',
          logoUrl: null,
          coverImageUrl: null,
          ownerId: 'u3',
          status: 'APPROVED',
          createdAt: new Date('2026-01-03'),
          owner: { id: 'u3', name: 'Charlie' },
          _count: { members: 8 },
        },
      ],
    };

    const service = new SearchService(mockRepo);
    const result: any = await service.search({ q: 'robotics', type: 'CLUB', page: 1, limit: 20 });

    assert.strictEqual(result.results.length, 3);
    // Tier 1: Exact match "robotics" comes first
    assert.strictEqual(result.results[0].name, 'robotics');
    // Tier 2: Prefix match "Robotics Club" comes second
    assert.strictEqual(result.results[1].name, 'Robotics Club');
    // Tier 4: Description match "Advanced Automation" comes last
    assert.strictEqual(result.results[2].name, 'Advanced Automation');
  });

  test('ALL Search Returns Capped Sections (Top 5 per section)', async () => {
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async () =>
        Array.from({ length: 10 }, (_, i) => ({
          id: `c${i}`,
          name: `Club ${i}`,
          description: 'Desc',
          category: 'OTHER',
          logoUrl: null,
          coverImageUrl: null,
          ownerId: 'u1',
          status: 'APPROVED',
          createdAt: new Date(),
          owner: { id: 'u1', name: 'Owner' },
          _count: { members: 1 },
        })),
      searchEvents: async () => [],
      searchAnnouncements: async () => [],
    };

    const service = new SearchService(mockRepo);
    const result: any = await service.search({ q: 'Club', type: 'ALL', page: 1, limit: 20 });

    assert.strictEqual(result.clubs.results.length, 5);
    assert.strictEqual(result.clubs.total, 10);
  });

  test('Below Minimum Query Length Returns Discovery Results Without Text Filter', async () => {
    let searchClubsCalledWith = 'initial';
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async (q: string) => {
        searchClubsCalledWith = q;
        return [];
      },
      searchEvents: async () => [],
      searchAnnouncements: async () => [],
    };

    const service = new SearchService(mockRepo);
    await service.search({ q: 'a', type: 'ALL', page: 1, limit: 20 });

    assert.strictEqual(searchClubsCalledWith, '');
  });

  test('Category Filtering Regression - ALL without category', async () => {
    let passedCategory: any = 'SENTINEL';
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async (_q: string, category?: any) => {
        passedCategory = category;
        return [];
      },
      searchEvents: async () => [],
      searchAnnouncements: async () => [],
    };

    const service = new SearchService(mockRepo);
    await service.search({ q: 'clubs', type: 'ALL', page: 1, limit: 20 });

    assert.strictEqual(passedCategory, undefined);
  });

  test('Category Filtering Regression - ALL with valid Club category CULTURAL', async () => {
    let clubCategoryPassed: any = undefined;
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async (_q: string, category?: any) => {
        clubCategoryPassed = category;
        return [];
      },
      searchEvents: async () => [],
      searchAnnouncements: async () => [],
    };

    const service = new SearchService(mockRepo);
    await service.search({ q: 'clubs', type: 'ALL', category: 'CULTURAL' as any, page: 1, limit: 20 });

    assert.strictEqual(clubCategoryPassed, 'CULTURAL');
  });

  test('Category Filtering Regression - CLUB with category CULTURAL', async () => {
    let clubCategoryPassed: any = undefined;
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchClubs: async (_q: string, category?: any) => {
        clubCategoryPassed = category;
        return [];
      },
    };

    const service = new SearchService(mockRepo);
    await service.search({ q: 'clubs', type: 'CLUB', category: 'CULTURAL' as any, page: 1, limit: 20 });

    assert.strictEqual(clubCategoryPassed, 'CULTURAL');
  });

  test('Category Filtering Regression - EVENT with category ignores Club category on Event model', async () => {
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: [], memberClubIds: [] }),
      searchEvents: async () => [
        {
          id: 'e1',
          clubId: 'c1',
          title: 'Cultural Festival',
          description: 'Music & food',
          location: 'Auditorium',
          startTime: new Date(),
          endTime: new Date(),
          capacity: 100,
          status: 'PUBLISHED',
          createdAt: new Date(),
          club: { id: 'c1', name: 'Cultural Club' },
          _count: { registrations: 10 },
        },
      ],
    };

    const service = new SearchService(mockRepo);
    const result: any = await service.search({ q: 'clubs', type: 'EVENT', category: 'CULTURAL' as any, page: 1, limit: 20 });

    assert.strictEqual(result.results.length, 1);
    assert.strictEqual(result.results[0].title, 'Cultural Festival');
  });

  test('Category Filtering Regression - ANNOUNCEMENT with category ignores Club category on Announcement model', async () => {
    const mockRepo: any = {
      getUserClubAccess: async () => ({ managedClubIds: ['c1'], memberClubIds: ['c1'] }),
      searchAnnouncements: async () => [
        {
          id: 'a1',
          clubId: 'c1',
          authorId: 'u1',
          title: 'Auditions Open',
          content: 'Join our team',
          status: 'PUBLISHED',
          createdAt: new Date(),
          club: { id: 'c1', name: 'Drama Club' },
          author: { id: 'u1', name: 'Alice' },
        },
      ],
    };

    const service = new SearchService(mockRepo);
    const result: any = await service.search(
      { q: 'clubs', type: 'ANNOUNCEMENT', category: 'CULTURAL' as any, page: 1, limit: 20 },
      { id: 'u1', role: 'STUDENT' } as any,
    );

    assert.strictEqual(result.results.length, 1);
    assert.strictEqual(result.results[0].title, 'Auditions Open');
  });
});
