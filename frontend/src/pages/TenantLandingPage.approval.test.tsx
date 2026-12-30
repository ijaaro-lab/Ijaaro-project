import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { TenantLandingPage } from "./TenantLandingPage";

const rpc = vi.fn();
const auth = vi.hoisted(() => ({
  current: {} as Record<string, unknown>,
}));

vi.mock("@/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { getSession: vi.fn() }, rpc: (...a: unknown[]) => rpc(...a) },
}));
vi.mock("@/auth/AuthProvider", () => ({ useAuth: () => auth.current }));
vi.mock("@/theme/ThemeProvider", () => ({ useTheme: () => ({ theme: "light" }) }));
vi.mock("@/components/landing/templates", () => ({
  TenantLandingTemplate: () => <div data-testid="portal">Portal</div>,
}));

const viewer = (userId: string | null) => ({
  session: userId ? { user: { id: userId } } : null,
  loading: false,
  memberships: [],
  isSuperAdmin: false,
  signIn: vi.fn(),
  signOut: vi.fn(),
  refreshMemberships: vi.fn(),
  setActiveMembershipId: vi.fn(),
});
const page = (
  <MemoryRouter>
    <TenantLandingPage tenantKey="new-water" />
  </MemoryRouter>
);
const workspace = (status: string) => ({
  data: { id: "t", name: "New Water", slug: "new-water", subdomain: "new-water",
          tenant_type: "water_company", status, branding: {} },
  error: null,
});
const hidden = { data: null, error: null };

describe("TenantLandingPage and workspace status", () => {
  beforeEach(() => {
    rpc.mockReset();
    auth.current = viewer(null);
  });

  it("shows the public portal of an active workspace", async () => {
    rpc.mockResolvedValue(workspace("active"));
    render(page);
    expect(await screen.findByTestId("portal")).toBeInTheDocument();
  });

  it.each(["pending", "suspended"])("shows no portal to the public for a %s workspace", async () => {
    rpc.mockResolvedValue(hidden); // what the database returns to anonymous visitors
    render(page);
    expect(await screen.findByText("Workspace not found")).toBeInTheDocument();
    expect(screen.queryByTestId("portal")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /already a member/i })).toHaveAttribute(
      "href", expect.stringContaining("/login"));
  });

  it("shows a pending workspace to its member once signed in", async () => {
    rpc.mockResolvedValueOnce(hidden).mockResolvedValue(workspace("pending"));
    const view = render(page);
    expect(await screen.findByText("Workspace not found")).toBeInTheDocument();
    auth.current = viewer("member-1");
    view.rerender(
      <MemoryRouter>
        <TenantLandingPage tenantKey="new-water" />
      </MemoryRouter>,
    );
    expect(await screen.findByTestId("portal")).toBeInTheDocument();
    await waitFor(() => expect(rpc).toHaveBeenCalledTimes(2));
  });
});
