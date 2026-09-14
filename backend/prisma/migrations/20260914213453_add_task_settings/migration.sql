-- CreateTable
CREATE TABLE "TaskSettings" (
    "id" SERIAL NOT NULL,
    "workspaceId" INTEGER NOT NULL,
    "defaultView" TEXT NOT NULL DEFAULT 'list',
    "sortBy" TEXT NOT NULL DEFAULT 'priority',
    "priorityColors" JSONB NOT NULL DEFAULT '{"low":"#4ade80","medium":"#facc15","high":"#f97316","critical":"#ef4444"}',
    "autoMoveCompleted" BOOLEAN NOT NULL DEFAULT false,
    "autoAssignCreator" BOOLEAN NOT NULL DEFAULT true,
    "autoDueDate" INTEGER NOT NULL DEFAULT 0,
    "notifications" JSONB NOT NULL DEFAULT '{"assigned":true,"updated":false,"completed":false}',

    CONSTRAINT "TaskSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TaskSettings_workspaceId_key" ON "TaskSettings"("workspaceId");
