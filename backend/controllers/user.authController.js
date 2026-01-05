// import utils
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
// import User model
import User from "../models/user.models.js";

// generate Access and Refresh Token
const generateAccessandRefreshToken = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found while generating tokens");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

// ===============>> User Register <<===============
const registerUser = asyncHandler(async (req, res) => {
  // get inputs from req.body
  const { fullname, username, email, password, gender } = req.body;

  // check inputs
  if (
    [fullname, email, username, password, gender].some(
      (field) => !field || field.trim() === ""
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  // normalized Username & email
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = username.toLowerCase();

  // check user already exists
  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });
  if (existingUser) {
    throw new ApiError(409, "User already exists!");
  }

  // create new user
  const newUser = await User.create({
    fullname,
    email: normalizedEmail,
    username: normalizedUsername,
    password,
    gender,
  });

  // API response & attach user
  return res.status(201).json(
    new ApiResponse(
      201,
      {
        id: newUser._id,
        fullname: newUser.fullname,
        username: newUser.username,
        email: newUser.email,
        gender: newUser.gender,
      },
      "User registered successfully"
    )
  );
});

// ===============>> User Login <<===============
const loginUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if ((!email && !username) || !password) {
    throw new ApiError(400, "Email or username and password are required");
  }

  const normalizedEmail = email?.toLowerCase();
  const normalizedUsername = username?.toLowerCase();

  const existingUser = await User.findOne({
    $or: [
      normalizedEmail ? { email: normalizedEmail } : null,
      normalizedUsername ? { username: normalizedUsername } : null,
    ].filter(Boolean),
  }).select("+password");

  if (!existingUser) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await existingUser.isPasswordCorrect(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { accessToken, refreshToken } = await generateAccessandRefreshToken(
    existingUser._id
  );

  const safeUser = existingUser.toObject();
  delete safeUser.password;
  delete safeUser.refreshToken;

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, {
      ...options,
      maxAge: 15 * 60 * 1000, // 15 min
    })
    .cookie("refreshToken", refreshToken, {
      ...options,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    })
    .json({
      message: "Login Successful !",
      user: safeUser,
    });
});

// ===============>> User Logout <<===============
const logoutUser = asyncHandler(async (req, res) => {
  // middleware attached user
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "invalid user!");
  }

  // find user and remove refresh token
  await User.findByIdAndUpdate(
    userId,
    { refreshToken: "" },
    { validateBeforeSave: false }
  );

  // Clear cookies using same options so the browser removes them correctly
  const clearOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  };

  // response
  return res
    .status(200)
    .clearCookie("accessToken", clearOptions)
    .clearCookie("refreshToken", clearOptions)
    .json(new ApiResponse(200, null, "Logout successful"));
});
// ===============>> User Update <<===============
const updateUser = asyncHandler(async (req, res) => {
  // get updated values
  const { fullname, password } = req.body;
  if (!fullname && !password) {
    throw new ApiError(400, "No update data provided");
  }
  // middleware attached user
  const userId = req.user?._id;
  if (!userId) {
    throw new ApiError(401, "invalid user!");
  }

  // find user
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "user not found !");
  }

  // update the user data
  if (fullname) user.fullname = fullname;
  if (password) user.password = password;

  await user.save();

  // sending response
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        fullname: user.fullname,
      },
      "Profile updated successfully"
    )
  );
});

// controller export
export { registerUser, loginUser, logoutUser, updateUser };
