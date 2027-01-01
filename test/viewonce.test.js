import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { extractContextInfo, extractViewOnceMedia, getOwnerDmJid, hasMediaLocator } from '../commandes/viewonce.js';
import { viewOnceCache } from '../lib/core/cache.js';
import { resolveCommand } from '../lib/core/registry.js';

test('extractContextInfo extracts contextInfo from standard, ephemeral, and nested messages', () => {
    const stdMsg = {
        extendedTextMessage: {
            text: '.vv',
            contextInfo: { stanzaId: 'MSG_1', quotedMessage: { imageMessage: { viewOnce: true } } }
        }
    };
    assert.equal(extractContextInfo(stdMsg)?.stanzaId, 'MSG_1');

    const ephMsg = {
        ephemeralMessage: {
            message: {
                viewOnceMessageV2: {
                    message: {
                        extendedTextMessage: {
                            text: '.vv',
                            contextInfo: { stanzaId: 'MSG_2' }
                        }
                    }
                }
            }
        }
    };
    assert.equal(extractContextInfo(ephMsg)?.stanzaId, 'MSG_2');
    assert.equal(extractContextInfo(null), null);
});

test('viewonce commands and aliases (vv, vue, vueunique, vv2, antivv) are registered', () => {
    for (const name of ['vv', 'vue', 'vueunique', 'viewonce', 'vo', 'vv2', 'antivv']) {
        const cmd = resolveCommand(name);
        assert.ok(cmd, `Command ${name} should be registered`);
        assert.equal(cmd.classe, 'viewonce');
    }
});

test('getOwnerDmJid falls back to bot JID when OWNER is empty', () => {
    const jid = getOwnerDmJid({ user: { id: '224612414116:3@s.whatsapp.net' }, config: { OWNER: '' } });
    assert.equal(jid, '224612414116@s.whatsapp.net');
});

test('extractViewOnceMedia uses sock.downloadContentFromMessage with getMediaHost and falls back to reupload on 404', async () => {
    let usedHost = null;
    let reuploadCalled = false;

    const mockSock = {
        getMediaHost: () => 'mmg.whatsapp.net',
        downloadContentFromMessage: async (_node, _type, opts) => {
            usedHost = opts?.host;
            const err = new Error('Not Found');
            err.output = { statusCode: 404 };
            throw err;
        },
        updateMediaMessage: async (msg) => {
            reuploadCalled = true;
            return msg;
        },
        downloadMediaMessage: async (msg, _type, _opts, ctx) => {
            await ctx.reuploadRequest(msg);
            return Buffer.from('RECOVERED_VO_IMAGE');
        }
    };

    const rawMsg = {
        viewOnceMessageV2: {
            message: {
                imageMessage: {
                    url: 'https://mmg.whatsapp.net/expired',
                    directPath: '/v/t62.7118-24/test',
                    mediaKey: Buffer.from('1234'),
                    caption: 'Secret'
                }
            }
        }
    };

    const res = await extractViewOnceMedia(rawMsg, {
        sock: mockSock,
        stanzaId: 'VO_1',
        remoteJid: '120363000@g.us',
        participant: '224600000000@s.whatsapp.net'
    });

    assert.equal(usedHost, 'mmg.whatsapp.net');
    assert.equal(reuploadCalled, true);
    assert.equal(res.buffer.toString(), 'RECOVERED_VO_IMAGE');
    assert.equal(res.caption, 'Secret');
    assert.equal(res.isViewOnce, true);
});

test('extractViewOnceMedia succeeds directly via sock.downloadContentFromMessage stream', async () => {
    const mockSock = {
        getMediaHost: () => 'mmg.whatsapp.net',
        downloadContentFromMessage: async () => Readable.from([Buffer.from('DIRECT_'), Buffer.from('VO')])
    };

    const res = await extractViewOnceMedia({
        imageMessage: { url: 'https://mmg.whatsapp.net/ok', mediaKey: Buffer.from('abcd'), viewOnce: true }
    }, { sock: mockSock });

    assert.equal(res.buffer.toString(), 'DIRECT_VO');
    assert.equal(res.mediaType, 'imageMessage');
});

test('extractViewOnceMedia recovers already-opened ViewOnce from viewOnceCache when quotedMessage has empty Uint8Array(0) mediaKey', async () => {
    const stanzaId = 'VO_OPENED_999';
    viewOnceCache.set(stanzaId, {
        key: { remoteJid: '120363000@g.us', fromMe: false, id: stanzaId, participant: '998877665544332@lid' },
        message: {
            viewOnceMessageV2: {
                message: {
                    imageMessage: {
                        url: 'https://mmg.whatsapp.net/cached-real',
                        directPath: '/v/t62.7118-24/real',
                        mediaKey: Buffer.from('REAL_32_BYTE_KEY_1234567890123456'),
                        caption: 'Opened on phone'
                    }
                }
            }
        }
    });

    // Stripped quotedMessage as sent by WhatsApp Android/iOS after opening ViewOnce on phone
    const strippedQuoted = {
        viewOnceMessageV2: {
            message: {
                imageMessage: {
                    url: '',
                    directPath: '',
                    mediaKey: new Uint8Array(0),
                    viewOnce: true
                }
            }
        }
    };
    assert.equal(hasMediaLocator(strippedQuoted.viewOnceMessageV2.message.imageMessage), false);

    let downloadedUrl = null;
    const mockSock = {
        downloadContentFromMessage: async (node) => {
            downloadedUrl = node.url;
            return Readable.from([Buffer.from('CACHED_OPENED_VO')]);
        }
    };

    const res = await extractViewOnceMedia(strippedQuoted, {
        stanzaId,
        sock: mockSock,
        remoteJid: '120363000@g.us',
        participant: '998877665544332@lid'
    });

    assert.ok(res);
    assert.equal(downloadedUrl, 'https://mmg.whatsapp.net/cached-real');
    assert.equal(res.buffer.toString(), 'CACHED_OPENED_VO');
    assert.equal(res.caption, 'Opened on phone');
    viewOnceCache.delete(stanzaId);
});

test('extractViewOnceMedia recovers ViewOnce purely from viewOnceCache when quotedMessage is null (Android 13 behavior)', async () => {
    const stanzaId = 'VO_ANDROID13_ONLY_CACHE';
    viewOnceCache.set(stanzaId, {
        key: { remoteJid: '120363000@g.us', fromMe: false, id: stanzaId, participant: '224600000000@s.whatsapp.net' },
        message: {
            viewOnceMessageV2: {
                message: {
                    imageMessage: {
                        url: 'https://mmg.whatsapp.net/android13-vo',
                        directPath: '/v/t62.7118-24/android13',
                        mediaKey: Buffer.from('ANDROID13_32_BYTE_KEY_1234567890'),
                        caption: 'From Android 13 cache'
                    }
                }
            }
        }
    });

    let downloadedUrl = null;
    const mockSock = {
        downloadContentFromMessage: async (node) => {
            downloadedUrl = node.url;
            return Readable.from([Buffer.from('ANDROID13_VO_MEDIA')]);
        }
    };

    try {
        const res = await extractViewOnceMedia(null, {
            stanzaId,
            sock: mockSock,
            remoteJid: '120363000@g.us',
            participant: '224600000000@s.whatsapp.net'
        });

        assert.ok(res);
        assert.equal(downloadedUrl, 'https://mmg.whatsapp.net/android13-vo');
        assert.equal(res.buffer.toString(), 'ANDROID13_VO_MEDIA');
        assert.equal(res.caption, 'From Android 13 cache');
        assert.equal(res.isViewOnce, true);
    } finally {
        viewOnceCache.delete(stanzaId);
    }
});

test('getOwnerDmJid uses connected bot JID instead of hardcoded fallback when NUMERO_OWNER is not set', () => {
    const prev = process.env.NUMERO_OWNER;
    delete process.env.NUMERO_OWNER;
    try {
        const jid = getOwnerDmJid({ user: { id: '224612414116:4@s.whatsapp.net' } });
        assert.equal(jid, '224612414116@s.whatsapp.net');
    } finally {
        if (prev !== undefined) process.env.NUMERO_OWNER = prev;
    }
});
