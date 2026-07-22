const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const env = require("../config/env");

const definition = {
  openapi: "3.0.3",
  info: {
    title: "PMS API",
    version: "1.0.0",
    description: "Project Management System API (Express + Knex)."
  },
  tags: [
    { name: "System", description: "System endpoints" },
    { name: "Auth", description: "Authentication & lifecycle" },
    { name: "Users", description: "User management and self-profile" },
    { name: "Projects", description: "Projects and membership" },
    { name: "TOR", description: "Terms of Reference (project-scoped)" },
    { name: "Tasks", description: "Tasks and subtasks (project-scoped)" },
    { name: "Comments", description: "Task comments (project-scoped)" },
    { name: "Attachments", description: "File attachments (project-scoped)" },
    { name: "Labels", description: "Project labels" },
    { name: "Milestones", description: "Project milestones" },
    { name: "Notifications", description: "User notifications" },
    { name: "Reports", description: "Reporting" },
    { name: "ActivityLogs", description: "Audit/activity logs" },
    { name: "RBAC", description: "RBAC admin operations" }
  ],
  servers: [
    {
      url: "/",
      description: `Current host (NODE_ENV=${env.nodeEnv})`
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      ApiOk: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Success" },
          data: { nullable: true },
          error: { nullable: true },
          statusCode: { type: "integer", example: 200 },
          timestamp: { type: "string", format: "date-time" }
        },
        required: ["success", "message", "data", "error", "statusCode", "timestamp"]
      },
      ApiFail: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Error" },
          data: { nullable: true, example: null },
          error: { nullable: true },
          statusCode: { type: "integer", example: 403 },
          timestamp: { type: "string", format: "date-time" }
        },
        required: ["success", "message", "data", "error", "statusCode", "timestamp"]
      },

      RegisterRequest: {
        type: "object",
        properties: {
          name: { type: "string", example: "Jane Doe" },
          email: { type: "string", format: "email", example: "jane@example.com" },
          password: { type: "string", example: "StrongPass@123" }
        },
        required: ["name", "email", "password"]
      },
      LoginRequest: {
        type: "object",
        properties: {
          email: { type: "string", format: "email", example: "admin@pms.local" },
          password: { type: "string", example: "Admin@123" }
        },
        required: ["email", "password"]
      },
      RefreshRequest: {
        type: "object",
        properties: {
          refresh_token: { type: "string" }
        },
        required: ["refresh_token"]
      },
      LogoutRequest: {
        type: "object",
        properties: {
          refresh_token: { type: "string" }
        },
        required: ["refresh_token"]
      },
      ForgotPasswordRequest: {
        type: "object",
        properties: {
          email: { type: "string", format: "email" }
        },
        required: ["email"]
      },
      ResetPasswordRequest: {
        type: "object",
        properties: {
          token: { type: "string" },
          new_password: { type: "string" }
        },
        required: ["token", "new_password"]
      },
      VerifyEmailRequest: {
        type: "object",
        properties: {
          token: { type: "string" }
        },
        required: ["token"]
      },

      CreateUserRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string" },
          role_id: { type: "integer" },
          status: { type: "string", enum: ["active", "inactive"] }
        },
        required: ["name", "email", "password", "role_id"]
      },
      UpdateUserRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string" },
          status: { type: "string", enum: ["active", "inactive"] }
        }
      },
      UpdateProfileRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
          password: { type: "string" }
        }
      },
      AssignRoleRequest: {
        type: "object",
        properties: {
          role_id: { type: "integer" }
        },
        required: ["role_id"]
      },

      CreateProjectRequest: {
        type: "object",
        properties: {
          name: { type: "string", example: "Website Redesign" },
          description: { type: "string", example: "Refresh the marketing site" }
        },
        required: ["name"]
      },
      UpdateProjectRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          status: { type: "string", enum: ["active", "on_hold", "completed", "archived"] }
        }
      },
      AddProjectMemberRequest: {
        type: "object",
        properties: {
          user_id: { type: "integer" },
          member_role: { type: "string", enum: ["project_manager", "developer", "viewer"] }
        },
        required: ["user_id"]
      },

      CreateTaskRequest: {
        type: "object",
        properties: {
          title: { type: "string", example: "Implement login" },
          description: { type: "string" },
          type: { type: "string", enum: ["task", "bug", "feature", "story", "epic"] },
          status: { type: "string", enum: ["todo", "in_progress", "done"] },
          priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
          due_date: { type: "string", format: "date-time", nullable: true },
          story_points: { type: "integer", minimum: 0, nullable: true },
          position: { type: "integer", minimum: 0 }
        },
        required: ["title"]
      },
      UpdateTaskRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          status: { type: "string", enum: ["todo", "in_progress", "done"] },
          priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
          due_date: { type: "string", format: "date-time", nullable: true },
          story_points: { type: "integer", minimum: 0, nullable: true },
          position: { type: "integer", minimum: 0 }
        }
      },
      CreateSubtaskRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          is_done: { type: "boolean" }
        },
        required: ["title"]
      },
      UpdateSubtaskRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          is_done: { type: "boolean" }
        }
      },
      AssignTaskRequest: {
        type: "object",
        properties: {
          user_id: { type: "integer" }
        },
        required: ["user_id"]
      },

      CreateCommentRequest: {
        type: "object",
        properties: {
          content: { type: "string", example: "Looks good" },
          parent_comment_id: { type: "integer", nullable: true }
        },
        required: ["content"]
      },
      UpdateCommentRequest: {
        type: "object",
        properties: {
          content: { type: "string", example: "Updated text" }
        },
        required: ["content"]
      },

      CreateAttachmentRequest: {
        type: "object",
        properties: {
          task_id: { type: "integer", nullable: true },
          comment_id: { type: "integer", nullable: true }
        },
        description: "Either task_id or comment_id is required."
      },

      CreateNotificationRequest: {
        type: "object",
        properties: {
          user_id: { type: "integer" },
          type: { type: "string" },
          title: { type: "string" },
          body: { type: "string", nullable: true },
          data: { type: "object" }
        },
        required: ["user_id", "type", "title"]
      },

      CreateLabelRequest: {
        type: "object",
        properties: {
          project_id: { type: "integer" },
          name: { type: "string", example: "backend" },
          color_hex: { type: "string", example: "#00FF00" }
        },
        required: ["project_id", "name", "color_hex"]
      },
      UpdateLabelRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          color_hex: { type: "string" }
        }
      },

      CreateMilestoneRequest: {
        type: "object",
        properties: {
          name: { type: "string", example: "MVP" },
          description: { type: "string" },
          due_date: { type: "string", format: "date-time" }
        },
        required: ["name", "due_date"]
      },
      UpdateMilestoneRequest: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          due_date: { type: "string", format: "date-time" },
          status: { type: "string", enum: ["pending", "achieved", "missed"] }
        }
      },

      CreateTorRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          objectives: { type: "string" },
          scope: { type: "string" },
          deliverables: { type: "string" },
          timeline: { type: "string" },
          budget_estimate: { type: "number" }
        },
        required: ["title"]
      },
      UpdateTorRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          objectives: { type: "string" },
          scope: { type: "string" },
          deliverables: { type: "string" },
          timeline: { type: "string" },
          budget_estimate: { type: "number" }
        }
      },
      TorTransitionRequest: {
        type: "object",
        properties: {
          comment: { type: "string", nullable: true }
        }
      }
    },
    responses: {
      Ok: {
        description: "Success",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiOk" }
          }
        }
      },
      Fail: {
        description: "Error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ApiFail" }
          }
        }
      }
    }
  }
};

const swaggerSpec = swaggerJSDoc({
  definition,
  apis: ["src/routes/*.js"]
});

module.exports = {
  swaggerUi,
  swaggerSpec,
  swaggerUiOptions: {
    explorer: true,
    customSiteTitle: "PMS API Docs"
  }
};
