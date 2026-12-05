const express = require("express");
const router = express.Router();

const { requireLogin, requirePermission } = require("../middleware/auth");
const messageModel = require("../models/messageModel");
const chatSessionModel = require("../models/chatSessionModel");
const {
  generateSessionKey,
  wrapKey,
  unwrapKey,
  encryptText,
  decryptText
} = require("../utils/crypto");

const MAX_MESSAGE_LENGTH = 500;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

async function getOrCreateChatSession(req) {
  if (req.session.chatSessionId && req.session.wrappedKey) {
    return {
      id: req.session.chatSessionId,
      key: unwrapKey(req.session.wrappedKey)
    };
  }

  const key = generateSessionKey();
  const wrappedKey = wrapKey(key);
  const id = await chatSessionModel.createChatSession(req.session.user.id, wrappedKey);

  req.session.chatSessionId = id;
  req.session.wrappedKey = wrappedKey;
  return { id, key };
}

router.get(
  "/",
  requireLogin,
  requirePermission("read_messages"),
  wrap(async (req, res) => {
    const afterId = req.query.after === undefined ? 0 : Number(req.query.after);
    const limit = req.query.limit === undefined ? DEFAULT_LIMIT : Number(req.query.limit);

    if (!Number.isInteger(afterId) || afterId < 0) {
      return res.status(400).json({ error: "after must be a whole number, 0 or more" });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      return res.status(400).json({ error: `limit must be between 1 and ${MAX_LIMIT}` });
    }

    const rows = await messageModel.getMessages({ afterId, limit });
    const keyCache = new Map();

    const messages = rows.map((row) => {
      let text;
      try {
        if (!keyCache.has(row.wrappedKey)) {
          keyCache.set(row.wrappedKey, unwrapKey(row.wrappedKey));
        }
        text = decryptText(row.encryptedText, keyCache.get(row.wrappedKey));
      } catch {
        text = null;
      }
      return {
        id: row.id,
        sender: row.sender,
        text,
        tampered: text === null,
        sentAt: row.sentAt
      };
    });

    res.status(200).json({ count: messages.length, messages });
  })
);

router.post(
  "/",
  requireLogin,
  requirePermission("send_message"),
  wrap(async (req, res) => {
    const { text } = req.body || {};

    if (typeof text !== "string" || text.trim() === "") {
      return res.status(400).json({ error: "text is required" });
    }
    if (text.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: `text must be at most ${MAX_MESSAGE_LENGTH} characters` });
    }

    const user = req.session.user;
    const chatSession = await getOrCreateChatSession(req);
    const encryptedText = encryptText(text.trim(), chatSession.key);

    const saved = await messageModel.saveMessage({
      chatSessionId: chatSession.id,
      senderId: user.id,
      encryptedText
    });

    res.status(201).json({
      message: { id: saved.id, sender: user.username, text: text.trim(), sentAt: saved.sentAt }
    });
  })
);

router.delete(
  "/:id",
  requireLogin,
  requirePermission("delete_any_message"),
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: "invalid message id" });
    }

    const deleted = await messageModel.deleteMessage(id);
    if (!deleted) {
      return res.status(404).json({ error: "message not found" });
    }

    res.status(200).json({ deleted: id });
  })
);

module.exports = router;
module.exports.getOrCreateChatSession = getOrCreateChatSession;