jest.mock("../repositories/userRepository", () => ({
  findByEmail: jest.fn(),
  create: jest.fn(),
  list: jest.fn(),
  countAll: jest.fn(),
  findById: jest.fn(),
  updateById: jest.fn(),
  setRole: jest.fn(),
  deactivate: jest.fn(),
  listUserTasks: jest.fn(),
  listUserProjects: jest.fn()
}));

jest.mock("../services/rbacService", () => ({
  assertPermission: jest.fn().mockResolvedValue(true)
}));

const bcrypt = require("bcrypt");
const userRepository = require("../repositories/userRepository");
const userService = require("../services/userService");

describe("userService", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("creates user with hashed password", async () => {
    userRepository.findByEmail.mockResolvedValue(null);
    userRepository.create.mockResolvedValue({ id: 10, email: "new@pms.local" });
    jest.spyOn(bcrypt, "hash").mockResolvedValue("hash");

    const result = await userService.createUser(
      { name: "New", email: "new@pms.local", password: "secret12", role_id: 1, status: "active" },
      { id: 1, role: "admin" }
    );

    expect(result.id).toBe(10);
    expect(userRepository.create).toHaveBeenCalledWith(expect.objectContaining({ password_hash: "hash" }));
  });

  it("returns paginated users with total", async () => {
    userRepository.list.mockResolvedValue([{ id: 1 }]);
    userRepository.countAll.mockResolvedValue(25);

    const result = await userService.listUsers({ page: 1, limit: 10 }, { id: 1, role: "admin" });

    expect(result.meta.total).toBe(25);
    expect(result.data).toHaveLength(1);
  });
});
