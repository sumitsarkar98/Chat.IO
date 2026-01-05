import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    refreshToken: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

// pre save hooks
userSchema.pre("save", async function (next) {
  // hashing password with jwt
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }

  // creating String avatar
  if (!this.avatar || this.avatar.trim() === "") {
    const nameParts = this.fullname.trim().split(" ");
    let initials = nameParts[0][0];

    if (nameParts.length > 1) {
      initials += nameParts[nameParts.length - 1][0];
    }

    this.avatar = initials.toUpperCase();
  }
});

// check password
userSchema.methods.isPasswordCorrect = function (password) {
  return bcrypt.compare(password, this.password);
};

// access token
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      fullname: this.fullname,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

// refresh token
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign({ _id: this._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
  });
};

export default mongoose.model("User", userSchema);
