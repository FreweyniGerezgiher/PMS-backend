jest.mock("../repositories/commentRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  listByTask: jest.fn(),
  countByTask: jest.fn(),
  updateById: jest.fn(),
  softDeleteById: jest.fn()
}));

jest.mock("../repositories/taskRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../repositories/projectRepository", () => ({
  listMemberUserIds: jest.fn().mockResolvedValue([1, 2])
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/notificationService", () => ({
  notifyMany: jest.fn().mockResolvedValue(true)
}));

const taskRepository = require("../repositories/taskRepository");
const commentRepository = require("../repositories/commentRepository");
const commentService = require("../services/commentService");

describe("commentService", () => {
  it("creates comment for task", async () => {
    taskRepository.findById.mockResolvedValue({ id: 1, title: "Task 1", project_id: 2 });
    commentRepository.create.mockResolvedValue({ id: 4, task_id: 1 });

    const result = await commentService.createComment(1, { content: "hello" }, { id: 1, role: "admin" });

    expect(result.id).toBe(4);
  });
});
