
(function checkAndAddBanner() {
  const LOCK_DURATION = 300000; // Banner stays for 5 minutes
  const UNLOCK_DURATION = 300 * 3000;

  browser.storage.local.get("youtubeUnlockTime").then((result) => {
    const unlockTimeRaw = result.youtubeUnlockTime;
    const now = Date.now();

    if (unlockTimeRaw) {
      const unlockTime = parseInt(unlockTimeRaw, 10);
      const elapsed = now - unlockTime;

      if (elapsed >= UNLOCK_DURATION) {
        console.log("⏳ Time's up. Showing banner again...");
        browser.storage.local.remove("youtubeUnlockTime");
        addBanner();
        return;
      }

      console.log(
        "✅ YouTube is unlocked for",
        Math.floor((UNLOCK_DURATION - elapsed) / 1000),
        "more seconds."
      );
      return;
    }

    
    addBanner();
  });
})();

let BannerIsUp = false;

function addBanner() {
  BannerIsUp = true;
  browser.runtime.sendMessage({ action: "BANNER_IS_UP" });
  if (document.getElementById("YoutubeHomePageBanner")) return;

  const messages = [ /* same message block */ `
    Instead of drifting, choose one of these actions that will truly move your life forward.<br>
    <b>1. 🔒 Lock in and Grind:</b>  
Double down on your goals. Get focused. Build something meaningful.<br>

<b>2. 🤹 Learn a new skill:</b>  
Take an online course, try a new hobby, or learn a musical instrument.<br>

<b>3. 🏃 Exercise:</b>  
Engage in physical activity to boost your mood and energy levels.<br>

<b>4. 🧘‍♂️ Meditate:</b>  
Practice mindfulness and reduce stress.<br>

<b>5. 🌲 Spend time in nature:</b>  
Go for a hike, visit a park, or simply relax outdoors.<br>

<b>6. 🧑‍🎨 Work on a creative project:</b>  
Paint, draw, write, or engage in any creative activity that sparks your interest.<br>

<b>7. 🖊️ Journal:</b>  
Reflect on your thoughts and feelings, or create a gratitude list.<br>

<b>8. 📽️ Work on a long-term project:</b>  
Dedicate time to a personal goal or passion project.<br>

<b>9. 👨‍👩‍👦 Connect with loved ones:</b>  
Have a meaningful conversation with a friend or family member.<br>

<b>10. 🈴 Learn a new language:</b>  
Expand your horizons and challenge your mind.<br>

  `];

  const check = [`
    <br>
    However, if you want to watch Youtube to learn some new skill or watch a video that will help you grow as a person, go ahead and press the button below.<br>
    Once you press the button, you will have to wait 5 minutes before YouTube is unlocked.<br><br>
    <button id="watchYoutubeButton">Wait 5 Minutes to Unlock</button><br><br>
    <b>YouTube will be unlocked for 15 minutes once the timer ends.</b><br>
  `];

  const banner = document.createElement("div");
  banner.id = "YoutubeHomePageBanner";

  banner.innerHTML = `
    <meta charset="UTF-8">
    <div id='titleCard' style="font-family: Oswald, Oswald; font-size: 36px; font-weight: bold; margin-bottom: 13px; margin-top: -20px;">
      <b>Youtube Blocker</b><br>
    </div>
    <div style="font-family: Montserrat, Montserrat; font-size: 14px; margin-bottom: 5px;">
      Take a breath. Ask yourself honestly: <i>is this really where you want your attention right now?</i><br>
      You know you’re capable of more. This is your reminder.<br>
      As Marcus Aurelius once said:<br>
      <blockquote class="blockquote blockquote--bordered blockquote--quoted">
        <p class="blockquote__text">You have power over your mind — not outside events. Realize this, and you will find strength.</p>
      </blockquote>
      Use that strength. Reassert your focus.<br>
      Don’t drift back into distraction.<br>
      Choose <b><div id='depth'>depth</div> over <div id='noise'>noise</div>.</b><br>
      Choose <b><div id='depth'>clarity</div> over <div id='noise'>chaos</div>.</b><br>

      You’re not just quitting a habit — you’re becoming someone new.<br>
      Stay with it. The future is built in moments like this.<br>
      Future-you will thank present-you.<br><br>
    </div>
    <div id='titleCard' style="font-family: Oswald, Oswald; font-size: 22.6px; font-weight: bold; margin-bottom: 5px;">
      Do these activities instead:
    </div>
    ${messages.map(line => `<div style="font-family: 'Times New Roman'; font-size: 15px;">${line}</div>`).join("")}
    ${check.map(line => `<div style="font-family: Montserrat; font-size: 15px;">${line}</div>`).join("")}
  `;

  Object.assign(banner.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    zIndex: "9999",
    background: "black",
    color: "white",
    padding: "50px",
    overflowY: "auto"
  });

  document.body.prepend(banner);

  const button = document.getElementById("watchYoutubeButton");
  if (button) {
        // inside addBanner() click handler:
      button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "⏳ Waiting 5 minutes...";

      setTimeout(() => {
        // after 5 minutes, mark unlock time and tell background to unmute
        const nowStr = Date.now().toString();
        browser.storage.local.set({ youtubeUnlockTime: nowStr }).then(() => {
          // this storage.set triggers storage.onChanged in background (which will unmute),
          // but also send a message to be safe
          banner.remove();
          browser.runtime.sendMessage({ action: "BANNER_NOT_UP" });
          BannerIsUp = false;
        });
      }, 300000);
    });

  }
}



// Listener to receive message from background script
browser.runtime.onMessage.addListener((message) => {
  if (message.action === "SHOW_BANNER") {
    addBanner();
  }
});




// Detect SPA navigation (YouTube changes URL via JS)
let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    console.log("📺 YouTube SPA nav detected:", lastUrl);
    checkAndAddBanner();
  }
}).observe(document, { subtree: true, childList: true });
