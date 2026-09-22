import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma/client.js';

// Run against the local API: docker compose exec -T server node --test tests/profile.integration.test.js
const base = process.env.TEST_API_URL || 'http://127.0.0.1:3000';
const request = async (path, method = 'GET', data, token) => {
  const response = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  return { status: response.status, data: await response.json() };
};
test('profile, unique identity, avatar persistence and password/session lifecycle', async () => {
  const suffix = randomUUID().replaceAll('-', '').slice(0, 16);
  const email = `profile-${suffix}@example.test`;
  const login = `test_${suffix}`;
  const password = randomUUID();
  const ids = [];
  let avatar;
  try {
    assert.equal((await request('/auth/me', 'PATCH', { username: 'Not allowed' })).status, 401);
    const registered = await request('/auth/register', 'POST', { username: 'Profile test', login, email, password });
    assert.equal(registered.status, 201); ids.push(registered.data.id);
    const token = registered.data.token;
    assert.equal(registered.data.passwordHash, undefined);
    assert.equal(registered.data.tokenVersion, undefined);
    const oldStyleToken = jwt.sign({ _id: registered.data.id }, process.env.JWT_SECRET || 'secret');
    assert.equal((await request('/auth/me', 'GET', undefined, oldStyleToken)).status, 200);
    assert.equal((await request('/auth/login', 'POST', { identifier: login.toUpperCase(), password })).status, 200);
    const other = await request('/auth/register', 'POST', { username: 'Other test', login: `other_${suffix}`, email: `other-${email}`, password });
    assert.equal(other.status, 201); ids.push(other.data.id);
    assert.equal((await request('/auth/me', 'PATCH', { login: other.data.login }, token)).status, 409);
    assert.equal((await request('/auth/me', 'PATCH', { email: other.data.email.toUpperCase() }, token)).status, 409);
    assert.equal((await request('/auth/me', 'PATCH', { login: 'bad login' }, token)).status, 400);
    const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a5/8AAAAASUVORK5CYII=', 'base64');
    const form = new FormData(); form.append('image', new Blob([bytes], { type: 'image/png' }), 'avatar.png');
    const uploaded = await fetch(base + '/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    assert.equal(uploaded.status, 201); avatar = (await uploaded.json()).url;
    const edited = await request('/auth/me', 'PATCH', { username: 'Updated Name', login: `new_${suffix}`, email: `new-${email}`, avatarUrl: avatar, id: other.data.id }, token);
    assert.equal(edited.status, 200); assert.equal(edited.data.id, registered.data.id);
    const refreshed = await request('/auth/me', 'GET', undefined, token);
    assert.equal(refreshed.data.username, 'Updated Name'); assert.equal(refreshed.data.avatarUrl, avatar);
    assert.deepEqual(Buffer.from(await (await fetch(base + avatar)).arrayBuffer()), bytes);
    assert.equal((await request('/auth/login', 'POST', { identifier: email, password })).status, 401);
    assert.equal((await request('/auth/login', 'POST', { identifier: `new-${email}`, password })).status, 200);
    assert.equal((await request('/auth/password', 'PATCH', { currentPassword: 'wrong', newPassword: password + 'new' }, token)).status, 400);
    const changed = await request('/auth/password', 'PATCH', { currentPassword: password, newPassword: password + 'new' }, token);
    assert.equal(changed.status, 200);
    assert.equal((await request('/auth/me', 'GET', undefined, token)).status, 401);
    assert.equal((await request('/auth/me', 'GET', undefined, oldStyleToken)).status, 401);
    assert.equal((await request('/auth/me', 'GET', undefined, changed.data.token)).status, 200);
    assert.equal((await request('/auth/login', 'POST', { identifier: `new_${suffix}`, password })).status, 401);
    assert.equal((await request('/auth/login', 'POST', { identifier: `new_${suffix}`, password: password + 'new' })).status, 200);
    assert.equal((await request('/auth/me', 'PATCH', { avatarUrl: null }, changed.data.token)).data.avatarUrl, null);
  } finally {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    if (avatar) await fs.unlink(fileURLToPath(new URL(`../${avatar.slice(1)}`, import.meta.url)));
    await prisma.$disconnect();
  }
});
