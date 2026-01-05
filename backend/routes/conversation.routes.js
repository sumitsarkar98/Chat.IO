import express from "express";
import { verifyJWT } from "../middlewares/jwtAuth.middleware.js";

import {
  accessChat,
  fetchChat,
  createGroup,
  addGroupMember,
  removeGroupMember,
} from "../controllers/conversation.controllers.js";

const router = express.Router();

// POST → /messages/send/:conversationId
router.route("/").post(verifyJWT, accessChat);
router.route("/").get(verifyJWT, fetchChat);

router.route("/group").post(verifyJWT, createGroup);
router.route("/removefromgroup").delete(verifyJWT, removeGroupMember);
router.route("/addtogroup").post(verifyJWT, addGroupMember);

// export default
export default router;
