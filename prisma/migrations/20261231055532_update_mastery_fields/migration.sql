/*
  Warnings:

  - The primary key for the `Mastery` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `playerId` on the `Mastery` table. All the data in the column will be lost.
  - You are about to drop the column `totalLevelPoints` on the `Mastery` table. All the data in the column will be lost.
  - Added the required column `lastPlayTime` to the `Mastery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `marksEarned` to the `Mastery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `marksRequired` to the `Mastery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pointsSinceLastLevel` to the `Mastery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `puuid` to the `Mastery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `seasonMilestone` to the `Mastery` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Mastery" (
    "puuid" TEXT NOT NULL,
    "championId" INTEGER NOT NULL,
    "championLevel" INTEGER NOT NULL,
    "championPoints" INTEGER NOT NULL,
    "lastPlayTime" DATETIME NOT NULL,
    "pointsSinceLastLevel" INTEGER NOT NULL,
    "pointsUntilNextLevel" INTEGER NOT NULL,
    "marksRequired" INTEGER NOT NULL,
    "marksEarned" INTEGER NOT NULL,
    "seasonMilestone" INTEGER NOT NULL,

    PRIMARY KEY ("championId", "puuid"),
    CONSTRAINT "Mastery_puuid_fkey" FOREIGN KEY ("puuid") REFERENCES "Player" ("puuid") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Mastery" ("championId", "championLevel", "championPoints", "pointsUntilNextLevel") SELECT "championId", "championLevel", "championPoints", "pointsUntilNextLevel" FROM "Mastery";
DROP TABLE "Mastery";
ALTER TABLE "new_Mastery" RENAME TO "Mastery";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
