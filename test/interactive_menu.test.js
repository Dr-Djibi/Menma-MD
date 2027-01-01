import test from "node:test";
import assert from "node:assert/strict";
import {
    isInteractiveEnabled,
    getHeaderMedia,
    buildMenuListPayload,
    buildQuickReplyPayload,
    buildMenuCarouselPayload,
    sendInteractiveOrFallback
} from "../lib/ui/interactive.js";
import "../commandes/menu.js";
import { resolveCommand } from "../lib/core/registry.js";

test("uimode, menu and allmenu commands are registered", () => {
    assert.ok(resolveCommand("menu"), "menu should be registered");
    assert.ok(resolveCommand("uimode"), "uimode should be registered");
    assert.ok(resolveCommand("menumode"), "menumode alias should be registered");
    assert.ok(resolveCommand("allmenu"), "allmenu should be registered");
});

test("isInteractiveEnabled enables buttons for interactive and mixte only", () => {
    assert.equal(isInteractiveEnabled("interactive"), true);
    assert.equal(isInteractiveEnabled("mixte"), true);
    assert.equal(isInteractiveEnabled("normal"), false);
});

test("getHeaderMedia detects image vs video headers correctly", () => {
    assert.deepEqual(
        getHeaderMedia({ image: { url: "/tmp/a.jpg" } }, "https://example.com/a.jpg"),
        { image: { url: "/tmp/a.jpg" } }
    );
    assert.deepEqual(
        getHeaderMedia({ video: { url: "/tmp/a.mp4" }, gifPlayback: true }, "https://example.com/a.mp4"),
        { video: { url: "/tmp/a.mp4" } }
    );
    assert.deepEqual(
        getHeaderMedia(null, "https://files.catbox.moe/abc123.mp4?dl=1"),
        { video: { url: "https://files.catbox.moe/abc123.mp4?dl=1" } }
    );
    assert.deepEqual(
        getHeaderMedia(null, "https://files.catbox.moe/abc123.jpg"),
        { image: { url: "https://files.catbox.moe/abc123.jpg" } }
    );
});

test("buildMenuListPayload builds valid Baileys 7.3.1 single_select payload with video or image", () => {
    const imgPayload = buildMenuListPayload({
        title: "Menma-MD",
        body: "Choisis une catégorie",
        footer: "Dev: Dr-Djibi",
        buttonTitle: "Choisir une catégorie",
        image: { url: "https://example.com/img.jpg" },
        sections: [{ title: "Catégories", rows: [{ title: "Conversion", description: ".sticker, .toimg", id: ".menu Conversion" }] }]
    });

    assert.equal(imgPayload.interactive.header.title, "Menma-MD");
    assert.deepEqual(imgPayload.interactive.header.image, { url: "https://example.com/img.jpg" });
    assert.equal(imgPayload.interactive.nativeFlow.buttons[0].type, "single_select");
    assert.equal(imgPayload.interactive.nativeFlow.buttons[0].sections[0].rows[0].title, "Conversion");
    assert.equal(imgPayload.interactive.nativeFlow.buttons[0].sections[0].rows[0].id, ".menu Conversion");

    const vidPayload = buildMenuListPayload({
        title: "Menma-MD",
        body: "Choisis une catégorie",
        media: { video: { url: "/cache/demo.mp4" } },
        sections: [{ title: "Catégories", rows: [{ title: "Outils", id: ".menu outils" }] }]
    });

    assert.deepEqual(vidPayload.interactive.header.video, { url: "/cache/demo.mp4" });
    assert.equal(vidPayload.interactive.header.image, undefined);
});

test("buildQuickReplyPayload supports video header and quick_reply buttons", () => {
    const payload = buildQuickReplyPayload({
        title: "CONVERSION",
        body: "• .sticker\n• .toimg",
        footer: "Menma-MD",
        media: { video: { url: "/cache/demo.mp4" } },
        buttons: [
            { type: "quick_reply", text: "📑 Menu", id: ".menu" },
            { type: "quick_reply", text: "📁 Tout voir", id: ".allmenu" }
        ]
    });

    assert.deepEqual(payload.interactive.header.video, { url: "/cache/demo.mp4" });
    assert.equal(payload.interactive.nativeFlow.buttons.length, 2);
    assert.equal(payload.interactive.nativeFlow.buttons[0].type, "quick_reply");
});

test("buildMenuCarouselPayload caps cards at 10 and supports media header", () => {
    const cards = Array.from({ length: 14 }, (_, i) => ({
        title: `Cat ${i + 1}`,
        media: i % 2 === 0 ? { image: { url: "https://example.com/card.jpg" } } : { video: { url: "https://example.com/card.mp4" } },
        body: `• .cmd${i + 1}`,
        footer: "Menma-MD",
        buttons: [{ type: "quick_reply", text: "Ouvrir", id: `.menu ${i + 1}` }]
    }));

    const payload = buildMenuCarouselPayload({
        body: "Menu",
        footer: "Footer",
        cards
    });

    assert.equal(payload.interactive.carousel.cards.length, 10);
    assert.deepEqual(payload.interactive.carousel.cards[0].header.image, { url: "https://example.com/card.jpg" });
    assert.deepEqual(payload.interactive.carousel.cards[1].header.video, { url: "https://example.com/card.mp4" });
    assert.equal(payload.interactive.carousel.cards[0].buttons[0].type, "quick_reply");
});

test("sendInteractiveOrFallback falls back to normal payload when interactive send throws", async () => {
    const calls = [];
    const mockSock = {
        sendMessage: async (_jid, payload) => {
            calls.push(payload);
            if (payload.interactive) {
                throw new Error("Interactive not supported");
            }
            return { ok: true };
        }
    };

    const res = await sendInteractiveOrFallback(
        mockSock,
        "123@s.whatsapp.net",
        { interactive: { body: "test" } },
        { text: "fallback menu" }
    );

    assert.deepEqual(res, { ok: true });
    assert.equal(calls.length, 2);
    assert.ok(calls[0].interactive);
    assert.equal(calls[1].text, "fallback menu");
});
