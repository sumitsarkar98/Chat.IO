// user.controllers.js
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import User from "../models/user.models.js";

// ===============>> Searched User <<===============
const searchedUser = asyncHandler(async (req, res) => {
  const loggedInUser = req.user?._id;
  if (!loggedInUser) {
    throw new ApiError(401, "Invalid user request");
  }

  const keyword = req.query.keyword?.trim();
  if (!keyword) {
    throw new ApiError(400, "Search keyword is required");
  }

  const users = await User.find({
    _id: { $ne: loggedInUser },
    $or: [
      { username: { $regex: keyword, $options: "i" } },
      { fullname: { $regex: keyword, $options: "i" } },
    ],
  }).select("username fullname avatar");

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Search results fetched"));
});

// ===============>> all User <<===============
const userData = asyncHandler(async (req, res) => {
  if (!req.user?._id) {
    throw new ApiError(401, "Unauthenticated user request!");
  }

  const allUsers = await User.find().select("username avatar");

  if (!allUsers.length) {
    throw new ApiError(404, "No users found!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, allUsers, "All users fetched"));
});

// ===============>> exports <<===============
export { searchedUser, userData };
