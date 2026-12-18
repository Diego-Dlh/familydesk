-- Los avisos pasan de Home Assistant a Telegram ("haNotify" nunca llegó a usarse).
ALTER TABLE "User" DROP COLUMN "haNotify",
ADD COLUMN     "telegramChatId" TEXT;

ALTER TABLE "Ticket" ADD COLUMN     "remindedAt" TIMESTAMP(3),
ADD COLUMN     "reminders" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "User_telegramChatId_key" ON "User"("telegramChatId");
