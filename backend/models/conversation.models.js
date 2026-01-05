import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    conversationName: {
      type: String,
      default: null,
      required: function () {
        return this.isGroup === true;
      },
    },

    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    isGroup: {
      type: Boolean,
      default: false,
    },

    chatAdmins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    avatar: {
      type: String,
      default: null, // initials stored here
    },

    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    lastMessageAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);
conversationSchema.pre("save", function () {
  // Remove duplicate participants
  if (this.participants?.length) {
    this.participants = [
      ...new Set(this.participants.map((id) => id.toString())),
    ];
  }

  // GROUP CHAT → avatar from group name
  if (this.isGroup && this.conversationName && !this.avatar) {
    const words = this.conversationName.trim().split(" ");
    let initials = words[0][0];

    if (words.length > 1) {
      initials += words[words.length - 1][0];
    }

    this.avatar = initials.toUpperCase();
  }
});

// conversationSchema.pre("save", function (next) {
//   // Remove duplicate participants
//   if (this.participants?.length) {
//     this.participants = [
//       ...new Set(this.participants.map((id) => id.toString())),
//     ];
//   }

//   // GROUP CHAT → avatar from group name
//   if (this.isGroup && this.conversationName && !this.avatar) {
//     const words = this.conversationName.trim().split(" ");
//     let initials = words[0][0];

//     if (words.length > 1) {
//       initials += words[words.length - 1][0];
//     }

//     this.avatar = initials.toUpperCase();
//   }

//   next();
// });

export default mongoose.model("Conversation", conversationSchema);
