let BannerisUp = false;

browser.runtime.onMessage.addListener((message) => {
  if (message.action === "BANNER_IS_UP") {
    BannerisUp = true;
  } else if (message.action === "BANNER_NOT_UP") {
    BannerisUp = false;
  }
});

setInterval(async () => {
  const result = await browser.storage.local.get("youtubeUnlockTime");
  const unlockTime = parseInt(result.youtubeUnlockTime || "0", 10);
  const now = Date.now();
  const isExpired = now - unlockTime >= 300 * 3000;

  if ((result.youtubeUnlockTime && isExpired)) {
    const tabs = await browser.tabs.query({ url: "*://www.youtube.com/*" });
    for (const tab of tabs) {
      await browser.tabs.update(tab.id, { muted: true });
      browser.tabs.sendMessage(tab.id, { action: "SHOW_BANNER" });
    }

    await browser.storage.local.remove("youtubeUnlockTime");
  }

  if (BannerisUp) {
    const tabs = await browser.tabs.query({ url: "*://www.youtube.com/*" });
    for (const tab of tabs) {
      await browser.tabs.update(tab.id, { muted: true});
    }
  } else if (!BannerisUp) {
    const tabs = await browser.tabs.query({ url: "*://www.youtube.com/*" });
    for (const tab of tabs) {
      await browser.tabs.update(tab.id, { muted: false });
    }
  }
}, 1000);
