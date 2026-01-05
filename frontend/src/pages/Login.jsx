import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

import useUser from "../contexts/user/useUser.js";

const Login = () => {
  const loginSuccess = {
    message: "Login Successful !",
    user: {
      _id: "6945b033912bd4494a441566",
      fullname: "example person",
      username: "example",
      email: "example@example.com",
      gender: "male",
      avatar: "EP",
      createdAt: "2025-12-19T20:06:11.115Z",
      updatedAt: "2025-12-25T15:54:28.628Z",
      __v: 0,
    },
  };

  const { loginUser } = useUser();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:5000/chatapp/v1/auth/login",
        formData,
        { withCredentials: true }
      );
      console.log("Login Successfull !!", res.data.user);
      loginUser(res.data.user);
      setFormData({
        email: "",
        password: "",
      });
      navigate("/dashboard");
    } catch (error) {
      console.error("Login Failed !!", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header>
        <Header />
      </header>

      <main className="container login-container d-flex justify-content-center align-items-center py-5">
        <div className="row justify-content-center align-items-center">
          <div className="col-12 ">
            <div className="login-card p-4 rounded-4">
              {/* heading */}
              <div className="text-center mb-4">
                <h1 className="login-title">Welcome Back</h1>
                <h2 className="login-subtitle">
                  Login to continue meaningful conversations
                </h2>
              </div>

              {/* Login form */}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control themed-input"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control themed-input"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="rememberMe">
                      Remember me
                    </label>
                  </div>

                  <span className="forgot-link">Forgot password?</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn themed-btn w-100 py-2"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              {/* Footer */}
              <p className="text-center mt-4 login-footer-text">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="signup-link">
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer>
        <Footer />
      </footer>
    </>
  );
};

export default Login;
