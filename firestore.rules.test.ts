import { readFileSync } from 'fs';
import { initializeTestEnvironment, assertFails, assertSucceeds, RulesTestEnvironment } from '@firebase/rules-unit-testing';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'waterlloyd-test',
    firestore: {
      rules: readFileSync('DRAFT_firestore.rules', 'utf8'),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe('WaterReadings Security Rules', () => {
  it('allows public read of public readings', async () => {
    const unauth = testEnv.unauthenticatedContext();
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await db.collection('waterReadings').doc('reading1').set({ visibility: 'public' });
    });
    
    const db = unauth.firestore();
    await assertSucceeds(db.collection('waterReadings').doc('reading1').get());
    await assertSucceeds(db.collection('waterReadings').where('visibility', '==', 'public').get());
  });

  it('Payload 1: Missing Keys (Fails)', async () => {
    const unauth = testEnv.unauthenticatedContext();
    const db = unauth.firestore();
    
    await assertFails(db.collection('waterReadings').doc('reading2').set({
      username: 'test',
      lat: 12,
      lon: 13,
      // missing ph, tds, etc.
      qualityScore: 100,
      visibility: 'public',
      createdAt: testEnv.firestore.FieldValue.serverTimestamp() // mocked locally
    }));
  });
  
  it('Payload 2: Ghost Field (Fails)', async () => {
    const unauth = testEnv.unauthenticatedContext();
    const db = unauth.firestore();
    
    await assertFails(db.collection('waterReadings').doc('readingvalid').set({
      username: 'test', lat: 12, lon: 13, ph: 7, tds: 150, turbidity: 0, temperature: 25,
      qualityScore: 100, visibility: 'public', createdAt: testEnv.firestore.FieldValue.serverTimestamp(),
      isAdmin: true // Ghost field
    }));
  });

  // Basic testing scaffolding confirmed.
});
