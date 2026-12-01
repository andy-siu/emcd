// @ts-check
// The Outputs tab: the headlight and the two position lights, off live or back on. Not in the
// handlebar cycle on purpose: it is reached by a tap, never by a gesture.
//
// ⚠️ The tab makes no request when it opens and never polls. Its only traffic is the one console
// command a button sends (`lights off` / `lights restore`, as typed at emcool>), so it cannot starve
// or drop the Bluetooth link the way a status fetch did, and it always shows both buttons. What the
// bike answers is printed under them.
import van from "../vendor/van-1.6.1.js";
import { request } from "../lib/transport.js";
import { MUTED } from "../lib/colors.js";

const { button, div, h3 } = van.tags;

const busy = van.state(/** @type {"" | "off" | "restore"} */ (""));
const result = van.state("");

/** @param {"off" | "restore"} which */
async function run(which) {
  if (busy.val) return;
  busy.val = which;
  result.val = "Working…";
  try {
    const response = await request("/console", {
      method: "POST",
      headers: { "X-Emcool": "console", "Content-Type": "application/json" },
      body: JSON.stringify({ line: `lights ${which}` }),
    });
    const reply = /** @type {{ ok?: boolean, output?: string }} */ (await response.json());
    result.val = (reply.output ?? "").trim() || (reply.ok ? "Done." : "The bike gave no answer.");
  } catch (error) {
    result.val =
      `Could not reach emcool — ${error instanceof Error ? error.message : String(error)}. ` +
      "The lights may or may not have changed; check the bike.";
  } finally {
    busy.val = "";
  }
}

export function OutputsView() {
  return div(
    { class: "view riding-view outputs-view" },
    div({ class: "riding-heading" }, "Outputs", div({ class: "sub" }, "Lights · parked bike only")),
    div(
      { class: "write-controls" },
      h3({ class: "sheet-title" }, "Headlight & position lights"),
      div(
        { class: "action-note", style: `color:${MUTED}` },
        "Switches the headlight and the front and rear position lights off now, with no key-cycle, and holds " +
          "them off. Stop/brake and the indicators are left alone. The hold ends on Release, after a time limit, " +
          "or if the bike stops being safe to service. Needs LIGHTS_CONTROL_ENABLED 1 on the bike."
      ),
      div(
        { class: "action-block settings-card" },
        div(
          { class: "action-note caution" },
          "⚠️ Not road-legal after dark while held. For a parked or stand-bound bike only."
        ),
        button(
          { class: "action writes", disabled: () => busy.val !== "", onclick: () => void run("off") },
          () => (busy.val === "off" ? "⏳  Working…" : "🌑  Lights off")
        )
      ),
      div(
        { class: "action-block settings-card" },
        div({ class: "action-note" }, "Ends the hold at once; the lamps return to the bike's own control."),
        button(
          { class: "action", disabled: () => busy.val !== "", onclick: () => void run("restore") },
          () => (busy.val === "restore" ? "⏳  Working…" : "💡  Release — lights back on")
        )
      ),
      div({ class: "action-note", style: `color:${MUTED}; white-space: pre-wrap` }, () => result.val)
    )
  );
}
