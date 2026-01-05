import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { FiSearch, FiPlus } from "react-icons/fi";

const SearchBox = () => {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  // send friend request handler
  const handleAddChat = async (receiverId) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/chatapp/v1/user/notifications",
        { receiverId },
        { withCredentials: true }
      );

      console.log("Friend request sent:", res.data);
      toast.success("Friend request sent");
    } catch (err) {
      console.error(err.response?.data || err.message);

      if (err.response?.status === 409) {
        toast.warning(
          err.response.data.message || "Already friends/request sent"
        );
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  // search form submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    try {
      const res = await axios.get(
        `http://localhost:5000/chatapp/v1/user/search?keyword=${keyword}`,
        { withCredentials: true }
      );

      setResults(res.data.data || []);
      setError("");
    } catch (err) {
      console.error(err.response?.data || err.message);
      setResults([]);
      setError(err.response?.data?.message || "No users found!");
    }
  };

  return (
    <div className="search_box_wrapper">
      <form onSubmit={handleSubmit} className="search_form p-1">
        <input
          type="text"
          placeholder="Search for a friend..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="search_input"
        />
        <button type="submit" className="search_button">
          <FiSearch size={18} color="#fff" />
        </button>
      </form>

      <ul className="search_results mt-2">
        {error && <li className="search_item">{error}</li>}
        {results.length > 0 &&
          results.map((user) => (
            <li
              key={user._id}
              className="search_item d-flex align-items-center justify-content-between "
            >
              <div className="d-flex align-items-center">
                <span
                  className="avatar me-2"
                  style={{
                    width: 35,
                    height: 35,
                    borderRadius: "50%",
                    background: "#ccc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {user.avatar || user.fullname[0]}
                </span>
                <div className="user_info">
                  <div className="fullname" style={{ fontWeight: 500 }}>
                    {user.fullname}
                  </div>
                  <div
                    className="username text-muted"
                    style={{ fontSize: "0.85rem" }}
                  >
                    @{user.username}
                  </div>
                </div>
              </div>
              <button
                className="add_chat_btn"
                onClick={() => handleAddChat(user._id)}
                style={{
                  border: "none",
                  backgroundColor: "#0d6efd",
                  color: "#fff",
                  borderRadius: "50%",
                  width: 30,
                  height: 30,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <FiPlus size={16} />
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
};

export default SearchBox;
