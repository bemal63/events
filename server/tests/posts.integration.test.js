import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../prisma/client.js";

const baseUrl = process.env.TEST_API_URL || "http://127.0.0.1:3000";

async function request(path, { method = "GET", body, token } = {}) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
}

test("authors can manage publications and upcoming events", async () => {
  const userIds = [];
  const register = async () => {
    const response = await request("/auth/register", {
      method: "POST",
      body: {
        username: "Publication test",
        email: `posts-${randomUUID()}@example.test`,
        password: randomUUID(),
      },
    });
    assert.equal(response.status, 201);
    userIds.push(response.data.id);
    return response.data;
  };

  try {
    const author = await register();
    const otherUser = await register();
    const title = "Publication test";
    const text = "The publication text";
    const publish = (event = {}) => request("/posts", {
      method: "POST",
      body: { title, text, tags: ["original"], ...event },
      token: author.token,
    });
    const oneDay = 24 * 60 * 60 * 1000;
    const eventDate = days => new Date(Date.now() + days * oneDay).toISOString();
    const eventLocation = "Online";
    const earlyEvent = { eventStartsAt: eventDate(1), eventLocation };
    const laterEvent = { eventStartsAt: eventDate(2), eventLocation };

    assert.equal((await publish({ eventLocation })).status, 400);
    assert.equal((await publish({ ...earlyEvent, eventStartsAt: "2026-02-30T12:00:00Z" })).status, 400);
    assert.equal((await publish({ ...earlyEvent, eventParticipationUrl: "example.test/event" })).status, 400);

    const ordinary = await publish();
    const later = await publish(laterEvent);
    const early = await publish(earlyEvent);
    const past = await publish({ eventStartsAt: eventDate(-1), eventLocation });
    for (const response of [ordinary, later, early, past]) assert.equal(response.status, 201);
    assert.equal(ordinary.data.eventStartsAt, null);
    assert.equal(early.data.eventStartsAt, earlyEvent.eventStartsAt);

    const upcoming = await request("/posts?upcoming=true");
    assert.equal(upcoming.status, 200);
    const fixtureIds = [ordinary, later, early, past].map(item => item.data.id);
    const upcomingFixtureIds = upcoming.data
      .filter(post => fixtureIds.includes(post.id))
      .map(post => post.id);
    assert.deepEqual(upcomingFixtureIds, [early.data.id, later.data.id]);

    const path = `/posts/${early.data.id}`;
    const edit = (body, token = author.token) => request(path, { method: "PATCH", body, token });
    assert.equal((await edit({ title: "Edited publication" }, otherUser.token)).status, 404);
    assert.equal((await edit({ title: "  " })).status, 400);
    assert.equal((await edit({ eventLocation: null })).status, 400);

    const updated = await edit({ title: "Edited publication", eventLocation: "New venue" });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.title, "Edited publication");
    assert.equal(updated.data.eventLocation, "New venue");
    assert.equal(updated.data.eventStartsAt, earlyEvent.eventStartsAt);
    assert.deepEqual(updated.data.tags, ["original"]);

    const cleared = await edit({
      eventStartsAt: null,
      eventLocation: null,
      eventParticipationUrl: null,
    });
    assert.equal(cleared.status, 200);
    assert.equal(cleared.data.eventStartsAt, null);
    assert.equal(cleared.data.eventLocation, null);
    assert.equal((await request(path, { method: "DELETE", token: otherUser.token })).status, 404);
    assert.equal((await request(path, { method: "DELETE", token: author.token })).status, 200);
    assert.equal((await request(path)).status, 404);
  } finally {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
  }
});
