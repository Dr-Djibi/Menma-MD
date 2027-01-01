import test from "node:test";
import assert from "node:assert/strict";
import { normalizePresenceType } from "../Database/presence.js";

test("normalizePresenceType maps valid ENUM values and legacy aliases accurately", () => {
    assert.equal(normalizePresenceType("enligne"), "enligne");
    assert.equal(normalizePresenceType("enline"), "enligne");
    assert.equal(normalizePresenceType("ONLINE"), "enligne");
    assert.equal(normalizePresenceType("available"), "enligne");

    assert.equal(normalizePresenceType("ecrit"), "ecrit");
    assert.equal(normalizePresenceType("typing"), "ecrit");
    assert.equal(normalizePresenceType("composing"), "ecrit");

    assert.equal(normalizePresenceType("enregistre"), "enregistre");
    assert.equal(normalizePresenceType("audio"), "enregistre");
    assert.equal(normalizePresenceType("recording"), "enregistre");

    assert.equal(normalizePresenceType("non"), "non");
    assert.equal(normalizePresenceType("rien"), "non");
    assert.equal(normalizePresenceType("off"), "non");

    assert.equal(normalizePresenceType("invalid_value"), null);
    assert.equal(normalizePresenceType(""), null);
});
