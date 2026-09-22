ALTER TABLE "User" ADD COLUMN "login" TEXT, ADD COLUMN "tokenVersion" INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX "User_login_key" ON "User"("login");
