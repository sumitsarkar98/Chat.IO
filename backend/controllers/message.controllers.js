import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";

import Conversation from "../models/conversation.models.js";
import Message from "../models/message.models.js";

// =================>> SEND MESSAGE <<=================
const sendMessage = asyncHandler(async (req, res) => {
  const { chatId, content } = req.body;

  if (!chatId || !content) {
    throw new ApiError(400, "chatId or content is missing");
  }

  // Check if conversation exists
  const conversation = await Conversation.findById(chatId);
  if (!conversation) {
    throw new ApiError(404, "Conversation not found");
  }

  // Create new message
  const newMessage = await Message.create({
    conversationId: chatId,
    sender: req.user._id,
    content,
  });

  // Populate sender info
  const createdMessage = await newMessage.populate(
    "sender",
    "username email avatar"
  );

  // Update last message in conversation
  await Conversation.findByIdAndUpdate(chatId, {
    lastMessage: createdMessage._id,
    lastMessageAt: createdMessage.createdAt,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, createdMessage, "Message sent successfully"));
});

// =================>> GET ALL MESSAGES <<=================
const allMessage = asyncHandler(async (req, res) => {
  const { chatId } = req.params;

  if (!chatId) {
    throw new ApiError(400, "chatId is required");
  }

  const messages = await Message.find({ conversationId: chatId })
    .populate("sender", "username avatar")
    .populate("seenBy")
    .sort({ createdAt: 1 });

  if (messages.length < 1) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "Start conversations to get messages"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, messages, "Messages fetched successfully"));
});

// =================>> DELETE MESSAGE <<=================
const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const userId = req.user._id;

  if (!messageId) throw new ApiError(400, "messageId is required");

  const message = await Message.findById(messageId);
  if (!message) throw new ApiError(404, "Message not found");

  // Only sender can delete their message
  if (message.sender.toString() !== userId.toString()) {
    throw new ApiError(403, "You can only delete your own messages");
  }

  message.isDeleted = true;
  await message.save();

  return res
    .status(200)
    .json(new ApiResponse(200, message, "Message deleted successfully"));
});

export { sendMessage, allMessage, deleteMessage };
