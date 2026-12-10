import { Telegraf } from "telegraf";
import { editMessage, send } from "./notifier";

jest.mock("telegraf", () => {
  const telegram = { sendMessage: jest.fn(), editMessageText: jest.fn() };
  return {
    ...jest.requireActual("telegraf"),
    Telegraf: jest.fn(() => ({ telegram })),
  };
});

jest.mock(
  "./config.js",
  () => ({ TELEGRAM_API_KEY: "test-token", TELEGRAM_CHAT_ID: "test-chat" }),
  { virtual: true },
);

jest.mock("./utils/logger.js", () => jest.requireActual("./utils/logger"), {
  virtual: true,
});

const bot: Telegraf = jest.mocked(Telegraf).mock.results[0].value;
const telegram = jest.mocked(bot.telegram);
const connectionReset = new Error("request with test-token failed: ECONNRESET");

afterEach(() => jest.restoreAllMocks());

it("continues when sending a Telegram message loses its connection", async () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  telegram.sendMessage.mockRejectedValueOnce(connectionReset);

  await expect(send("Starting...")).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalledWith("Failed to send Telegram message");
});

it("continues when a Telegram progress edit loses its connection", async () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  telegram.editMessageText.mockRejectedValueOnce(connectionReset);

  await expect(editMessage(42, "Scraping...")).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalledWith("Failed to edit Telegram message");
});
