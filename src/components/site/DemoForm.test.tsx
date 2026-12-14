import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DemoForm } from "@/components/site/DemoForm";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: "success" }),
    }),
  );
});

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Jamie Rivera");
  await user.type(screen.getByLabelText(/^email \*$/i), "jamie@example.com");
  await user.type(screen.getByLabelText(/^organization \*$/i), "Rivera Restaurant Group");
  await user.selectOptions(screen.getByLabelText(/organization type/i), "restaurant-groups");
  await user.click(screen.getByLabelText(/i agree to be contacted/i));
}

describe("DemoForm", () => {
  it("asks only for the shortened set of fields", () => {
    render(<DemoForm />);
    for (const label of [/full name/i, /^email \*$/i, /^organization \*$/i, /organization type/i]) {
      expect(screen.getByLabelText(label)).toBeRequired();
    }
    for (const label of [/what would you like straw to help with/i, /team size/i, /current tools/i]) {
      expect(screen.getByLabelText(label)).not.toBeRequired();
    }
    expect(screen.getAllByLabelText(/team size/i)).toHaveLength(1);
    for (const gone of [/role/i, /number of locations/i, /consumes the most manager time/i, /optional message/i]) {
      expect(screen.queryByLabelText(gone)).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/add more context/i)).not.toBeInTheDocument();
  });

  it("submits without a workflow description", async () => {
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    expect(screen.getByLabelText(/what would you like straw to help with/i)).toHaveValue("");
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(await screen.findByRole("heading", { name: /request received/i })).toBeInTheDocument();
  });

  it("prevents duplicate submission while delivery is pending", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
    // Pressing Enter in a field must not start a second request either.
    await user.type(screen.getByLabelText(/full name/i), "{Enter}");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps everything the visitor typed when delivery fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => ({ status: "error", message: "We couldn't send your request." }),
      }),
    );
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.type(screen.getByLabelText(/current tools/i), "Spreadsheets");
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue("Jamie Rivera");
    expect(screen.getByLabelText(/^email \*$/i)).toHaveValue("jamie@example.com");
    expect(screen.getByLabelText(/^organization \*$/i)).toHaveValue("Rivera Restaurant Group");
    expect(screen.getByLabelText(/organization type/i)).toHaveValue("restaurant-groups");
    expect(screen.getByLabelText(/current tools/i)).toHaveValue("Spreadsheets");
    expect(screen.getByLabelText(/i agree to be contacted/i)).toBeChecked();
    expect(screen.getByRole("button", { name: /request a demo/i })).toBeEnabled();
  });

  it("recovers from a network error with the form intact", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/strawapp\.ai@gmail\.com/);
    expect(screen.getByLabelText(/full name/i)).toHaveValue("Jamie Rivera");
  });

  it("focuses a field the server rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false, status: 400,
      json: async () => ({ message: "Review your details.", fieldErrors: { currentTools: "Keep this under 300 characters." } }),
    }));
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    await waitFor(() => expect(screen.getByLabelText(/current tools/i)).toHaveFocus());
  });

  it("shows validation errors when submitted empty", async () => {
    const user = userEvent.setup();
    render(<DemoForm />);

    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    expect(await screen.findByText(/enter your full name/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your email/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("submits valid data and shows a success state", async () => {
    const user = userEvent.setup();
    render(<DemoForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    await waitFor(() => {
      expect(screen.getByText(/request received/i)).toBeInTheDocument();
    });
    expect(fetch).toHaveBeenCalledWith(
      "/api/demo",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("promises an email to arrange a walkthrough, never a calendar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => ({ status: "success", confirmationSent: true }),
    }));
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    expect(await screen.findByRole("heading", { name: /request received/i })).toBeInTheDocument();
    expect(screen.getByText(/email you at/i)).toHaveTextContent("jamie@example.com");
    expect(screen.getByText(/confirmation is on its way/i)).toBeInTheDocument();
    expect(screen.queryByText(/choose a (meeting )?time|calendar/i)).not.toBeInTheDocument();
  });

  it("does not claim a confirmation email when it could not be sent", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => ({ status: "success", confirmationSent: false }),
    }));
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    await screen.findByRole("heading", { name: /request received/i });
    expect(screen.queryByText(/confirmation is on its way/i)).not.toBeInTheDocument();
    expect(screen.getByText(/couldn't send a confirmation email/i)).toBeInTheDocument();
  });

  it("allows retry after a failed submission", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 502, json: async () => ({ message: "We couldn't send your request." }) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ status: "success" }) });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    expect(await screen.findByRole("heading", { name: /request received/i })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows a server error message when the request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => ({ status: "error", message: "We couldn't send your request." }),
      }),
    );

    const user = userEvent.setup();
    render(<DemoForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /couldn't send your request/i,
    );
  });

  it("focuses the first invalid field after a failed validation", async () => {
    const user = userEvent.setup();
    render(<DemoForm />);

    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toHaveFocus();
    });
  });

  it("focuses the confirmation heading on success", async () => {
    const user = userEvent.setup();
    render(<DemoForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /request received/i })).toHaveFocus();
    });
  });
});

describe("DemoForm scheduling link", () => {
  it("offers a schedule-a-meeting button after success only when a link is configured", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<DemoForm bookingUrl="https://cal.example.com/straw" />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    const link = await screen.findByRole("link", { name: "Schedule a meeting" });
    expect(link).toHaveAttribute("href", "https://cal.example.com/straw");
    unmount();

    render(<DemoForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /request a demo/i }));
    await screen.findByRole("heading", { name: /request received/i });
    expect(screen.queryByRole("link", { name: "Schedule a meeting" })).not.toBeInTheDocument();
  });
});
