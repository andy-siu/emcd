// @ts-check
// The Outputs tab: switches that drive the bike's own outputs. Today that is the headlight and the
// two position lights, off live or at the next key-cycle. Not in the handlebar cycle on purpose: it
// is reached by a tap, never by a gesture.
import van from "../vendor/van-1.6.1.js";
import { OutputsControls, refreshVcuWrite } from "./vcu-write.js";

const { div } = van.tags;

export function OutputsView() {
  void refreshVcuWrite();
  return div(
    { class: "view riding-view outputs-view" },
    div({ class: "riding-heading" }, "Outputs", div({ class: "sub" }, "Lights · parked bike only")),
    OutputsControls()
  );
}
