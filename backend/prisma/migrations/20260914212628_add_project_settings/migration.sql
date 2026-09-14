-- CreateTable
CREATE TABLE "ProjectSettings" (
    "id" SERIAL NOT NULL,
    "workspaceId" INTEGER NOT NULL,
    "defaultView" TEXT NOT NULL DEFAULT 'kanban',
    "defaultColor" TEXT NOT NULL DEFAULT '#4f46e5',
    "autoArchive" BOOLEAN NOT NULL DEFAULT false,
    "templates" JSONB NOT NULL DEFAULT '[]',
    "permissions" JSONB NOT NULL DEFAULT '{"create":"everyone","delete":"owner","edit":"admins"}',
    "sortBy" TEXT NOT NULL DEFAULT 'created',
    "showArchived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProjectSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectSettings_workspaceId_key" ON "ProjectSettings"("workspaceId");
