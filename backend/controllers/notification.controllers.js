import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

import Conversation from "../models/conversation.models.js";
import Notification from "../models/notifications.models.js";

// ===============>> send Friend Request <<===============
const sendfriendRequest = asyncHandler(async (req, res) => {
  const senderId = req.user?._id;
  const { receiverId } = req.body;

  if (!senderId || !receiverId) {
    throw new ApiError(400, "Invalid user request");
  }

  // already friends?
  const isExistingConversation = await Conversation.findOne({
    participants: { $all: [senderId, receiverId] },
    $expr: { $eq: [{ $size: "$participants" }, 2] },
  });

  if (isExistingConversation) {
    throw new ApiError(409, "Already friends");
  }

  // already sent request?
  const existingRequest = await Notification.findOne({
    sender: senderId,
    receiver: receiverId,
    type: "friend_request",
  });

  if (existingRequest) {
    throw new ApiError(409, "Friend request already sent");
  }

  // create new notification
  const newNotification = await Notification.create({
    sender: senderId,
    receiver: receiverId,
    type: "friend_request",
  });

  await newNotification.populate("sender", "username fullname avatar");

  return res
    .status(201)
    .json(new ApiResponse(201, newNotification, "Friend request sent"));
});

// ===============>> get Friend Request <<===============
const getfriendRequest = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  const requests = await Notification.find({
    receiver: userId,
    type: "friend_request",
  })
    .populate("sender", "username fullname avatar")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, requests, "Friend requests fetched"));
});

// ===============>> reject Friend Request <<===============
const rejectfriendRequest = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { requestId } = req.params;

  if (!requestId) {
    throw new ApiError(400, "Request ID is required");
  }

  const deletedRequest = await Notification.findOneAndDelete({
    _id: requestId,
    receiver: userId,
    type: "friend_request",
  });

  if (!deletedRequest) {
    throw new ApiError(404, "Friend request not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Friend request rejected"));
});

// ===============>> accept Friend Request <<===============
const acceptFriendRequest = asyncHandler(async (req, res) => {
  const receiverId = req.user?._id;
  const { requestId } = req.params;

  if (!requestId) {
    throw new ApiError(400, "Request ID is required");
  }

  // find friend request
  const request = await Notification.findOne({
    _id: requestId,
    receiver: receiverId,
    type: "friend_request",
  });

  if (!request) {
    throw new ApiError(404, "Friend request not found");
  }

  const senderId = request.sender;

  //  REUSE accessChat logic
  let conversation = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [receiverId, senderId] },
    $expr: { $eq: [{ $size: "$participants" }, 2] },
  })
    .populate("participants", "username fullname avatar")
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "username avatar" },
    });

  if (!conversation) {
    conversation = await Conversation.create({
      isGroup: false,
      participants: [receiverId, senderId],
    });

    conversation = await Conversation.findById(conversation._id).populate(
      "participants",
      "username fullname avatar"
    );
  }

  // delete notification after accept
  await Notification.findByIdAndDelete(requestId);

  return res
    .status(200)
    .json(new ApiResponse(200, conversation, "Friend request accepted"));
});

export {
  sendfriendRequest,
  getfriendRequest,
  acceptFriendRequest,
  rejectfriendRequest,
};
