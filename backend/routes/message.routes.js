import express from "express";
import { verifyJWT } from "../middlewares/jwtAuth.middleware.js";

import { sendMessage, allMessage } from "../controllers/message.controllers.js";

const router = express.Router();

// POST → send messages
router.route("/").post(verifyJWT, sendMessage);

// fetch all messages of a conversation
router.route("/:chatId").get(verifyJWT, allMessage);

// export default
export default router;
