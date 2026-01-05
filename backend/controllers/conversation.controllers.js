import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";

import Conversation from "../models/conversation.models.js";

// =================== 1-to-1 Chat ===================
const accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  if (!userId) throw new ApiError(400, "UserId is required");

  let conversation = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [req.user._id, userId] },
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
      participants: [req.user._id, userId],
    });

    conversation = await Conversation.findById(conversation._id).populate(
      "participants",
      "username fullname avatar"
    );
  }

  res
    .status(200)
    .json(new ApiResponse(200, conversation, "Chat accessed successfully"));
});

// =================== Fetch User Chats ===================
const fetchChat = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate("participants", "username fullname avatar")
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "username avatar" },
    })
    .sort({ updatedAt: -1 });

  res
    .status(200)
    .json(new ApiResponse(200, conversations, "Chats fetched successfully"));
});

// =================== Create Group ===================
const createGroup = asyncHandler(async (req, res) => {
  const { chatName, users } = req.body;

  if (!chatName || !Array.isArray(users) || users.length < 2) {
    throw new ApiError(400, "Group name & at least 2 members required");
  }

  const uniqueUsers = [...new Set(users.map(String))];
  const participants = [...new Set([req.user._id.toString(), ...uniqueUsers])];

  const group = await Conversation.create({
    conversationName: chatName,
    isGroup: true,
    participants,
    chatAdmins: [req.user._id],
  });

  const populatedGroup = await Conversation.findById(group._id).populate(
    "participants",
    "username fullname avatar"
  );

  res
    .status(201)
    .json(new ApiResponse(201, populatedGroup, "Group created successfully"));
});

// =================== Add Group Member ===================
const addGroupMember = asyncHandler(async (req, res) => {
  const { conversationId, userId } = req.body;

  const group = await Conversation.findById(conversationId);
  if (!group || !group.isGroup) throw new ApiError(400, "Invalid group");

  const isAdmin = group.chatAdmins.some(
    (id) => id.toString() === req.user._id.toString()
  );
  if (!isAdmin) throw new ApiError(403, "Only admins can add members");

  if (!group.participants.some((id) => id.toString() === userId)) {
    group.participants.push(userId);
    await group.save();
  }

  const updatedGroup = await Conversation.findById(conversationId).populate(
    "participants",
    "username fullname avatar"
  );

  res
    .status(200)
    .json(new ApiResponse(200, updatedGroup, "Member added successfully"));
});

// =================== Remove Group Member ===================
const removeGroupMember = asyncHandler(async (req, res) => {
  const { conversationId, userId } = req.body;

  const group = await Conversation.findById(conversationId);
  if (!group || !group.isGroup) throw new ApiError(400, "Invalid group");

  const isAdmin = group.chatAdmins.some(
    (id) => id.toString() === req.user._id.toString()
  );
  if (!isAdmin) throw new ApiError(403, "Only admins can remove members");

  group.participants = group.participants.filter(
    (id) => id.toString() !== userId
  );
  group.chatAdmins = group.chatAdmins.filter((id) => id.toString() !== userId);

  await group.save();

  const updatedGroup = await Conversation.findById(conversationId).populate(
    "participants",
    "username fullname avatar"
  );

  res
    .status(200)
    .json(new ApiResponse(200, updatedGroup, "Member removed successfully"));
});

export {
  accessChat,
  fetchChat,
  createGroup,
  addGroupMember,
  removeGroupMember,
};
