ALTER TABLE "Post"
    ADD COLUMN "eventStartsAt" TIMESTAMP(3),
    ADD COLUMN "eventLocation" TEXT,
    ADD COLUMN "eventParticipationUrl" TEXT,
    ADD CONSTRAINT "Post_event_fields_check" CHECK (
        ("eventStartsAt" IS NOT NULL AND "eventLocation" IS NOT NULL)
        OR ("eventStartsAt" IS NULL AND "eventLocation" IS NULL AND "eventParticipationUrl" IS NULL)
    );

CREATE INDEX "Post_eventStartsAt_id_idx" ON "Post"("eventStartsAt", "id");
