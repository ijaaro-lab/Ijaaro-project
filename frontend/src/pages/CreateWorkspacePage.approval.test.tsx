import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CreateWorkspacePage } from "./CreateWorkspacePage";

const rpc = vi.fn();
const assign = vi.fn();

vi.mock("@/lib/supabase", () => ({
  supabase: { rpc: (...args: unknown[]) => rpc(...args), functions: { invoke: vi.fn() } },
}));
// One stable object: a new one on every render would re-run the page effects forever.
const auth = vi.hoisted(() => ({
  session: { user: { id: "u1", email: "a@example.test" } },
  user: { id: "u1", email: "a@example.test" },
  profile: { full_name: "Applicant" },
  signIn: async () => ({ error: null }),
  refreshMemberships: async () => {},
  memberships: [],
  loading: false,
}));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => auth }));
vi.mock("@/components/theme/ThemeToggle", () => ({ ThemeToggle: () => null }));

/** Restores the wizard at its last step, then submits it. */
async function submit(status: "active" | "pending", type: "water_company" | "landlord") {
  sessionStorage.setItem(
    "ijaaro.create_workspace.draft",
    JSON.stringify({
      tenantType: type, fullName: "Applicant", email: "a@example.test",
      orgName: "New Co", slug: "new-co", slugTouched: true, step: 3,
    }),
  );
  rpc.mockResolvedValue({
    data: { tenant: { id: "t1", tenant_type: type, status, slug: "new-co", subdomain: "new-co" } },
    error: null,
  });
  const { container } = render(
    <MemoryRouter>
      <CreateWorkspacePage />
    </MemoryRouter>,
  );
  await waitFor(() => expect(container.querySelector("form")).not.toBeNull());
  fireEvent.submit(container.querySelector("form")!);
  await waitFor(() => expect(rpc).toHaveBeenCalledWith("self_provision_tenant", expect.anything()));
}

describe("CreateWorkspacePage approval state", () => {
  const original = window.location;
  beforeEach(() => {
    rpc.mockReset();
    assign.mockReset();
    sessionStorage.clear();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...original, assign, hostname: "localhost", search: "", origin: "http://localhost" },
    });
  });
  afterEach(() => {
    Object.defineProperty(window, "location", { configurable: true, value: original });
  });

  it("keeps a pending utility company on the page and does not call it active", async () => {
    await submit("pending", "water_company");
    expect(await screen.findByText("Submitted for approval")).toBeInTheDocument();
    expect(screen.getByText("Pending approval")).toBeInTheDocument();
    expect(screen.queryByText("Active")).not.toBeInTheDocument();
    expect(assign).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /open landing page/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /copy url/i })).not.toBeInTheDocument();
  });

  it("still opens the portal for an active landlord", async () => {
    await submit("active", "landlord");
    expect(await screen.findByText("Your workspace is ready")).toBeInTheDocument();
    expect(assign).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /open landing page/i })).toBeInTheDocument();
  });
});
