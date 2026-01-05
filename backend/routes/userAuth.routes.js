import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  updateUser,
} from "../controllers/user.authController.js";

import { verifyJWT } from "../middlewares/jwtAuth.middleware.js";

const router = express.Router();

// base routes
router.post("/signup", registerUser);
router.post("/login", loginUser);

// secure routes
router.put("/update", verifyJWT, updateUser);
router.post("/logout", verifyJWT, logoutUser);

// export default router
export default router;
