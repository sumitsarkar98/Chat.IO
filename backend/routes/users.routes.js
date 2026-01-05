// user.routes.js
import express from "express";
import { verifyJWT } from "../middlewares/jwtAuth.middleware.js";
import { searchedUser, userData } from "../controllers/user.controllers.js";
import {
  sendfriendRequest,
  getfriendRequest,
  rejectfriendRequest,
  acceptFriendRequest,
} from "../controllers/notification.controllers.js";

const router = express.Router();

router.get("/all", verifyJWT, userData);
// Use params for keyword
router.get("/search", verifyJWT, searchedUser);

// friend request notifications routes
router.post("/notifications", verifyJWT, sendfriendRequest);
router.get("/notifications", verifyJWT, getfriendRequest);
router.delete("/notifications/:requestId", verifyJWT, rejectfriendRequest);
router.post("/notifications/:requestId/accept", verifyJWT, acceptFriendRequest);

export default router;
