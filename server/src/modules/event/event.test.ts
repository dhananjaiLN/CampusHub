import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { EventRepository } from './repository.js';
import { createEventSchema, updateEventSchema } from './schemas.js';

describe('Events & Event Registration Unit Tests', () => {
  test('createEventSchema validates valid inputs and endTime > startTime constraint', () => {
    const validData = {
      title: 'Annual Robotics Hackathon',
      description: 'Join us for a 24-hour robotics challenge on campus.',
      location: 'Engineering Hall B',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 172800000).toISOString(),
      capacity: 50,
    };

    const parsed = createEventSchema.safeParse(validData);
    assert.equal(parsed.success, true);

    const invalidDateData = {
      ...validData,
      startTime: new Date(Date.now() + 172800000).toISOString(),
      endTime: new Date(Date.now() + 86400000).toISOString(),
    };

    const invalidParsed = createEventSchema.safeParse(invalidDateData);
    assert.equal(invalidParsed.success, false);
  });

  test('updateEventSchema permits partial updates', () => {
    const updateData = {
      title: 'Updated Hackathon Title',
      capacity: 100,
    };

    const parsed = updateEventSchema.safeParse(updateData);
    assert.equal(parsed.success, true);
  });

  test('EventRepository instance methods are defined', () => {
    const repo = new EventRepository();
    assert.equal(typeof repo.create, 'function');
    assert.equal(typeof repo.findById, 'function');
    assert.equal(typeof repo.registerConcurrently, 'function');
    assert.equal(typeof repo.deleteRegistration, 'function');
  });
});
