jest.mock("fs", () => ({
  existsSync: jest.fn().mockReturnValue(false),
  unlinkSync: jest.fn()
}));

jest.mock("../repositories/attachmentRepository", () => ({
  create: jest.fn(),
  findById: jest.fn(),
  deleteById: jest.fn()
}));

jest.mock("../repositories/taskRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../repositories/commentRepository", () => ({
  findById: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

jest.mock("../services/projectService", () => ({
  assertProjectReadAccess: jest.fn().mockResolvedValue(true),
  assertProjectContributorAccess: jest.fn().mockResolvedValue(true)
}));

const attachmentRepository = require("../repositories/attachmentRepository");
const taskRepository = require("../repositories/taskRepository");
const attachmentService = require("../services/attachmentService");

describe("attachmentService", () => {
  it("creates attachment for task", async () => {
    taskRepository.findById.mockResolvedValue({ id: 1 });
    attachmentRepository.create.mockResolvedValue({ id: 7, task_id: 1 });

    const file = { originalname: "a.txt", filename: "123-a.txt", size: 10, mimetype: "text/plain" };
    const result = await attachmentService.createAttachment({ task_id: 1 }, file, { id: 1, role: "admin" });

    expect(result.id).toBe(7);
  });
});
