jest.mock("../config/db", () => jest.fn());

const db = require("../config/db");
const { hasPermission } = require("../services/rbacService");

describe("rbacService.hasPermission", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("returns true for admin role without DB lookup", async () => {
    const result = await hasPermission({ id: 1, role: "admin" }, "user.view");
    expect(result).toBe(true);
    expect(db).not.toHaveBeenCalled();
  });

  it("returns false when no permission mapping exists", async () => {
    const first = jest.fn().mockResolvedValue(undefined);
    const whereSecond = jest.fn().mockReturnValue({ first });
    const whereFirst = jest.fn().mockReturnValue({ where: whereSecond });
    const joinTwo = jest.fn().mockReturnValue({ where: whereFirst });
    const joinOne = jest.fn().mockReturnValue({ join: joinTwo });
    db.mockReturnValue({ join: joinOne });

    const result = await hasPermission({ id: 2, role: "manager" }, "user.delete");
    expect(result).toBe(false);
  });
});
