import { before, after, describe, it } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import app from '../app.js';

let server;
let baseUrl;

before(async () => {
  await connectDB('placement-tracker-test');
  if (mongoose.connection.name !== 'placement-tracker-test') {
    throw new Error(`Expected mongoose.connection.name to be "placement-tracker-test", got "${mongoose.connection.name}"`);
  }
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (mongoose.connection.name === 'placement-tracker-test') {
    await mongoose.connection.dropDatabase();
  }
  server.close();
  await mongoose.connection.close();
});

describe('Company API', () => {
  let companyId;

  it('should return 400 when creating a company without a name', async () => {
    const res = await fetch(`${baseUrl}/api/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.strictEqual(res.status, 400);
  });

  it('should return 201 when creating a company', async () => {
    const res = await fetch(`${baseUrl}/api/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Company', role: 'Engineer' }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    companyId = data._id;
    assert.ok(companyId);
  });

  it('should return 400 for a bad id', async () => {
    const res = await fetch(`${baseUrl}/api/companies/badid`, {
      method: 'GET',
    });
    assert.strictEqual(res.status, 400);
  });

  it('should return 404 for an unknown id', async () => {
    const fakeId = '65f9f8e2d6c5b1001f1b4567';
    const res = await fetch(`${baseUrl}/api/companies/${fakeId}`, {
      method: 'GET',
    });
    assert.strictEqual(res.status, 404);
  });

  it('should update a company and return the new role', async () => {
    const res = await fetch(`${baseUrl}/api/companies/${companyId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'Senior Engineer' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.role, 'Senior Engineer');
  });

  it('should delete a company and return 204', async () => {
    const res = await fetch(`${baseUrl}/api/companies/${companyId}`, {
      method: 'DELETE',
    });
    assert.strictEqual(res.status, 204);
  });

  it('should return 404 after deleting a company', async () => {
    const res = await fetch(`${baseUrl}/api/companies/${companyId}`, {
      method: 'GET',
    });
    assert.strictEqual(res.status, 404);
  });

  it('GET /api/companies/rounds/upcoming should be sorted by date', async () => {
    const today = new Date();
    const in3Days = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
    const in10Days = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000);

    // Create two new companies
    const res1 = await fetch(`${baseUrl}/api/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Company Alpha', role: 'Engineer' }),
    });
    assert.strictEqual(res1.status, 201);
    const company1 = await res1.json();

    const res2 = await fetch(`${baseUrl}/api/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Company Beta', role: 'Designer' }),
    });
    assert.strictEqual(res2.status, 201);
    const company2 = await res2.json();

    // Add "HR" round 10 days from today to first company
    const hrRes = await fetch(`${baseUrl}/api/companies/${company1._id}/rounds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'HR', date: in10Days.toISOString() }),
    });
    assert.strictEqual(hrRes.status, 201);

    // Add "Technical" round 3 days from today to second company
    const techRes = await fetch(`${baseUrl}/api/companies/${company2._id}/rounds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Technical', date: in3Days.toISOString() }),
    });
    assert.strictEqual(techRes.status, 201);

    // Fetch upcoming rounds - should be sorted by date (Technical first, then HR)
    const res = await fetch(`${baseUrl}/api/companies/rounds/upcoming`);
    const data = await res.json();

    assert.strictEqual(data.length, 2);
    assert.strictEqual(data[0].name, 'Technical');
    assert.strictEqual(data[1].name, 'HR');
  });

  it('should edit a round, reject a bad time or type, and sort the same day by time', async () => {
    const send = (method, path, body) =>
      fetch(`${baseUrl}/api/companies${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    const day = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

    const company = await (await send('POST', '', { name: 'Company Gamma', role: 'Analyst' })).json();
    const path = `/${company._id}/rounds`;
    await send('POST', path, { name: 'HR', date: day(20), time: '15:00' });
    const added = await (await send('POST', path, { name: 'GD', date: day(25), time: '11:00' })).json();
    const gd = added.rounds.find((round) => round.name === 'GD');

    const bad = await send('PATCH', `${path}/${gd._id}`, { time: '25:00' });
    assert.strictEqual(bad.status, 400);
    const badType = await send('PATCH', `${path}/${gd._id}`, { name: 'Lunch' });
    assert.strictEqual(badType.status, 400);

    // Turn the GD into a Technical round on the same day as HR, but earlier.
    const moved = await send('PATCH', `${path}/${gd._id}`, { name: 'Technical', date: day(20), time: '09:30' });
    assert.strictEqual(moved.status, 200);

    const upcoming = await (await fetch(`${baseUrl}/api/companies/rounds/upcoming`)).json();
    const gamma = upcoming.filter((round) => round.company === 'Company Gamma');
    assert.deepStrictEqual(gamma.map((round) => [round.name, round.time]), [['Technical', '09:30'], ['HR', '15:00']]);
    assert.strictEqual(gamma[0].date.slice(0, 10), day(20));
  });
});
