every feature follows a layered architecture:

Route → Controller → Service → Repository → Database

## Stack
- Node.js + Express.js
- MySQL + Knex
- JWT auth + RBAC middleware
- Joi validation
- Multer local file uploads
- Jest + Supertest

## Folder Structure
- src/controllers
- src/services
- src/repositories
- src/middlewares
- src/routes
- src/models
- src/validators
- src/utils
- src/config
- src/jobs
- src/tests
- migrations
- seeds

## Prerequisites
- Node.js 18+ recommended
- MySQL 8+ recommended
- A database created for the app (example: `pms_db`)

## Quick Start
1. Install dependencies:
   - `npm install`
2. Create env file:
   - copy `.env.example` to `.env`
3. Create DB and run migrations:
   - `npm run migrate`
4. Seed initial data:
   - `npm run seed`
5. Start server:
   - `npm run dev`

### Default Seeded Credentials
After `npm run seed`, a system admin user is created:

- Email: `admin@pms.local`
- Password: `Admin@123`

### Common Commands
- Run tests: `npm test`
- Run migrations: `npm run migrate`
- Rollback last migration: `npm run migrate:rollback`
- Seed DB: `npm run seed`

## Linting
- `npm run lint`

## API Base URL
- `/api/v1`

## Example Endpoints
- `GET /health`
- `POST /api/v1/auth/login`
- `GET /api/v1/users` (requires `user.view`)
- `POST /api/v1/users` (requires `user.create`)

## Security Model (Read This First)

### 1) System Roles (Global RBAC)
System roles live in RBAC tables (`roles`, `permissions`, `role_permissions`) and are enforced via permission middleware.

- `admin`
   - Full system access
- `manager`
   - Operational access across modules
- `user`
   - Basic authenticated user with minimal permissions

New registrations default to the system role `user`.

### 2) Project Roles (Project-Scoped)
Project roles live ONLY in `project_members.member_role` and are not part of RBAC tables.

- `project_manager`
   - Manage a specific project (members, tasks, milestones, TOR)
- `developer`
   - Work on assigned tasks (update only assigned tasks)
- `viewer`
   - Read-only access to project data

### 3) Enforcement Rules
- System permissions are enforced by `requirePermission("...")`.
- Project-scoped role checks are enforced by a dedicated middleware plus service-layer asserts.
- Most project resources require BOTH:
   - the relevant permission (e.g. `task.view`)
   - AND access to the project via membership/ownership (and sometimes role within the project)

Key files:
- `src/middlewares/authMiddleware.js`
- `src/middlewares/rbacMiddleware.js`
- `src/middlewares/projectAccessMiddleware.js`

## API Reference (v1)

All endpoints are under `/api/v1` unless noted.

### Auth
- `POST /auth/register` (public)
   - Body: `{ name, email, password }`
- `POST /auth/login` (public)
   - Body: `{ email, password }`
- `POST /auth/refresh` (public)
   - Body: `{ refresh_token }`
- `POST /auth/forgot-password` (public)
   - Body: `{ email }`
- `POST /auth/reset-password` (public)
   - Body: `{ token, new_password }`
- `POST /auth/reset-password/:token` (public, timeline alias)
   - Body: `{ new_password }`
- `POST /auth/verify-email` (public)
   - Body: `{ token }`
- `GET /auth/verify/:token` (public, timeline alias)
- `POST /auth/logout` (auth)
   - Body: `{ refresh_token }`
- `DELETE /auth/logout-all` (auth)

### Profile
- `GET /users/profile/me` (auth + `profile.view`)
- `PATCH /users/profile/me` (auth + `profile.edit`)
- `POST /users/profile/avatar` (auth + `profile.avatar.upload`, upload)
- `POST /profile/avatar` (auth + `profile.avatar.upload`, upload, timeline alias)
- `GET /users/profile/me/tasks` (auth + `task.view`)
- `GET /users/profile/me/projects` (auth + `project.view`)

### Users
- `GET /users` (auth + `user.view`)
- `POST /users` (auth + `user.create`)
- `GET /users/:id` (auth + `user.view`)
- `PATCH /users/:id` (auth + `user.edit`)
- `PATCH /users/:id/role` (auth + `user.assign_role`)
- `DELETE /users/:id` (auth + `user.delete`)

### Projects
- `GET /projects` (auth + `project.view`)
- `POST /projects` (auth + `project.create`)
- `GET /projects/:id` (auth + `project.view` + project member/owner)
- `PATCH /projects/:id` (auth + `project.edit` + project role `project_manager`)
- `DELETE /projects/:id` (auth + `project.delete` + project role `project_manager`)
- `GET /projects/:id/dashboard` (auth + `project.view` + project member/owner)
- `POST /projects/:id/members` (auth + `project.edit` + project role `project_manager`)
- `DELETE /projects/:id/members/:userId` (auth + `project.edit` + project role `project_manager`)

### TOR
- `POST /projects/:projectId/tor` (auth + `tor.create` + project role `project_manager`)
- `GET /projects/:projectId/tor` (auth + `tor.view` + project member/owner)
- `PATCH /tor/:id` (auth + `tor.create`)
- `POST /tor/:id/file` (auth + `tor.create`, upload)
- `POST /tor/:id/submit` (auth + `tor.review`)
- `POST /tor/:id/review` (auth + `tor.review`)
- `POST /tor/:id/request-revision` (auth + `tor.review`)
- `POST /tor/:id/approve` (auth + `tor.review`)
- `POST /tor/:id/reject` (auth + `tor.review`)
- `GET /tor/:id/versions` (auth + `tor.view`)

### Tasks
- `POST /projects/:projectId/tasks` (auth + `task.create` + project role `project_manager`)
- `GET /projects/:projectId/tasks` (auth + `task.view` + project member/owner)
   - Query filters: `status`, `priority`, `assignee`, `label`, `due_from`, `due_to`, `q`
- `GET /projects/:projectId/tasks/kanban` (auth + `task.view` + project member/owner)
- `GET /projects/:projectId/tasks/calendar` (auth + `task.view` + project member/owner)
- `GET /tasks/:id` (auth + `task.view`)
- `PATCH /tasks/:id` (auth + `task.edit` + project-role rules)
- `DELETE /tasks/:id` (auth + `task.delete` + project role `project_manager`)
- `POST /tasks/:id/subtasks` (auth + `task.edit`)
- `PATCH /tasks/subtasks/:id` (auth + `task.edit`)
- `DELETE /tasks/subtasks/:id` (auth + `task.edit`)
- `POST /tasks/:id/assignees` (auth + `task.assign` + project role `project_manager`)
- `DELETE /tasks/:id/assignees/:userId` (auth + `task.assign` + project role `project_manager`)

Project-role rules for `task.edit`:
- `project_manager`: can update any task in the project
- `developer`: can update only tasks assigned to them
- `viewer`: cannot update tasks

### Comments
- `POST /tasks/:taskId/comments` (auth + `comment.create` + project role != `viewer`)
- `GET /tasks/:taskId/comments` (auth + `comment.view`)
- `PATCH /comments/:id` (auth + `comment.edit`)
- `DELETE /comments/:id` (auth + `comment.delete`)
- `PATCH /tasks/:taskId/comments/:id` (auth + `comment.edit`, timeline alias)
- `DELETE /tasks/:taskId/comments/:id` (auth + `comment.delete`, timeline alias)

### Attachments
- `POST /attachments` (auth + `attachment.upload`, upload)
   - Body: `{ task_id }` or `{ comment_id }` + multipart file field `file`
- `POST /tasks/:taskId/attachments` (auth + `attachment.upload`, upload)
- `POST /comments/:commentId/attachments` (auth + `attachment.upload`, upload)
- `GET /attachments/:id` (auth + `attachment.view`)
- `DELETE /attachments/:id` (auth + `attachment.delete`)
- File download: `GET /uploads/<filename>` (static)

### Labels
- `POST /projects/:projectId/labels` (auth + `label.manage` + project role `project_manager`)
- `GET /projects/:projectId/labels` (auth + `label.view`)
- `PATCH /labels/:id` (auth + `label.manage`)
- `DELETE /labels/:id` (auth + `label.manage`)
- `POST /tasks/:taskId/labels/:labelId` (auth + `label.manage`)
- `DELETE /tasks/:taskId/labels/:labelId` (auth + `label.manage`)

### Milestones
- `POST /projects/:projectId/milestones` (auth + `milestone.manage` + project role `project_manager`)
- `GET /projects/:projectId/milestones` (auth + `milestone.view`)
- `PATCH /milestones/:id` (auth + `milestone.manage`)
- `DELETE /milestones/:id` (auth + `milestone.manage`)
- `PATCH /milestones/:id/achieve` (auth + `milestone.manage`)

### Notifications
- `GET /notifications` (auth + `notification.view`)
- `GET /notifications/unread-count` (auth + `notification.view`)
- `PATCH /notifications/:id/read` (auth + `notification.view`)
- `PATCH /notifications/read-all` (auth + `notification.view`)
- `POST /notifications` (auth + `notification.create`)

### Activity Logs
- `GET /activity-logs` (auth + `report.view`)

### Reports
- `GET /reports/project-progress` (auth + `report.view`)
- `GET /reports/task-completion` (auth + `report.view`)
- `GET /reports/task-completion-rates?start_date=&end_date=` (auth + `report.view`)
- `GET /reports/tor-status` (auth + `report.view`)
- `GET /reports/milestones` (auth + `report.view`)
- `GET /reports/*/export?format=csv|pdf` (auth + `report.view`)

### RBAC Admin
- `GET /rbac/roles` (auth + `rbac.manage`)
- `POST /rbac/roles` (auth + `rbac.manage`)
- `PATCH /rbac/roles/:id` (auth + `rbac.manage`)
- `DELETE /rbac/roles/:id` (auth + `rbac.manage`)
- `GET /rbac/permissions` (auth + `rbac.manage`)
- `GET /rbac/roles/:id/permissions` (auth + `rbac.manage`)
- `PUT /rbac/roles/:id/permissions` (auth + `rbac.manage`)

## Standard API Response
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "error": null,
  "statusCode": 200,
  "timestamp": "2026-04-01T00:00:00.000Z"
}
```

## Notes
- `DEV_BYPASS=true` injects a development user context.
- Startup throws when `NODE_ENV=production` and `DEV_BYPASS=true`.
- Storage abstraction exists for local files and future cloud providers.

## How To Add A New Feature (Recommended Checklist)
1. **Migration**: create/alter tables in `migrations/`.
2. **Repository**: DB queries only in `src/repositories/<feature>Repository.js`.
3. **Service**: business rules + authorization asserts in `src/services/<feature>Service.js`.
4. **Validator**: request validation schemas in `src/validators/<feature>Validator.js`.
5. **Controller**: translate HTTP → service calls in `src/controllers/<feature>Controller.js`.
6. **Route**: mount endpoints and attach middlewares in `src/routes/*`.
7. **Permissions**:
   - Add new permission keys to the seed: `seeds/01_roles_permissions_admin.js`
   - Add production-safe permission inserts to the RBAC migration: `migrations/202604010007_rbac_user_role_and_permissions.js`
8. **Tests**: add/update Jest tests in `src/tests/`.


