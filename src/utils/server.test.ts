import type { MockInstance } from "vitest";
import type * as serverModule from "./server";

const { quit, disconnect, fatal } = vi.hoisted(() => ({
  quit: vi.fn().mockResolvedValue(undefined),
  disconnect: vi.fn().mockResolvedValue(undefined),
  fatal: vi.fn(),
}));

vi.mock("@/app", () => ({ default: () => undefined }));
vi.mock("@/configs/db", () => ({ dbConnect: vi.fn(), dbDisconnect: disconnect }));
vi.mock("@/configs/redis", () => ({ default: { quit } }));
vi.mock("@/configs/logger", () => ({ default: { fatal, error: vi.fn() } }));

describe("closeServer", () => {
  let exitSpy: MockInstance<typeof process.exit>;
  let server: typeof serverModule.default;
  let closeServer: typeof serverModule.closeServer;

  beforeEach(async () => {
    vi.resetModules();
    ({ default: server, closeServer } = await import("./server"));
    exitSpy = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
  });

  afterEach(async () => {
    vi.useRealTimers();
    exitSpy.mockRestore();
    vi.clearAllMocks();
    if (server.listening) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it("runs cleanup once and preserves the first exit code on repeated shutdown requests", async () => {
    expect(server.listening).toBe(false);

    closeServer(0);
    closeServer(1);

    await vi.waitFor(() => expect(exitSpy).toHaveBeenCalledExactlyOnceWith(0));
    expect(quit).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("logs cleanup failures and cancels the forced exit after exiting", async () => {
    vi.useFakeTimers();
    quit.mockRejectedValueOnce(new Error("Redis quit failed"));

    closeServer(1);
    await vi.advanceTimersByTimeAsync(0);

    expect(fatal).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(exitSpy).toHaveBeenCalledExactlyOnceWith(1);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(exitSpy).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("forces an exit after 20 seconds when cleanup stalls", async () => {
    vi.useFakeTimers();
    quit.mockReturnValueOnce(
      new Promise<void>(() => {
        // Leave Redis cleanup pending until the shutdown deadline passes.
      }),
    );

    closeServer(1);
    await vi.advanceTimersByTimeAsync(19_999);
    expect(exitSpy).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(fatal).toHaveBeenCalledOnce();
  });

  it("closes an already-listening server before disconnecting", async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, resolve);
    });
    expect(server.listening).toBe(true);

    closeServer(1);

    await vi.waitFor(() => expect(exitSpy).toHaveBeenCalledWith(1));
    expect(quit).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(server.listening).toBe(false);
  });
});
