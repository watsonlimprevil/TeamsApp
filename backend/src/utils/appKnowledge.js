export const APP_KNOWLEDGE = {
  navigation: {
    dashboard: "/dashboard",
    settings: "/setttings",
    appearance: "settings#appearance",
    profile: "/settings#profile",
    projects: "/project/:id",
    teams: "/teams",
    assistant: "/assitant",
  },

  features: {
    changeTheme: "Go to settings appearance section",
    changePassword: "do to settings chnage password button",
    updateProfile:
      "Go to settings profile section or click profile photo on dahsboard",
    viewProject: "open/project/:id",
    viewTasks: "click project/:id",
    openKanban: "Open /project/:id to acces the kanban board",
  },

  ui: {
    hasSidebar: false,
    hasTopNav: true,
    hasProjectCards: true,
    hasSettingsSections: ["Profile", "Appearance", "Account"],
  },
  kanban: {
    description:
      "The kanban board is inside each project page. it shows tasks in columns and support drag and drop and has access to writing notes for each task.",
    accessSteps: [
      "Create a Team ",
      "Create a Project inside that team",
      "Click the project card",
      "You will be taken to the kanban board at /project/:id",
    ],
    columns: ["pending", "in progress", "done"],
    actions: {
      addTask: "Use the Add Task buttin inside the kanban board",
      moveTask: "Drag and drop tasks between columns",
      editTask: "Click a task to open tje details modal",
      deleteTask: "Use the delete option insid the task modal",
    },
  },
};
