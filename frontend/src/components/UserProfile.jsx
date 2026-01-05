import React, { useEffect, useState } from "react";
import axios from "axios";

import { useNavigate } from "react-router-dom";
import useUser from "../contexts/user/useUser";

import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

const UserProfile = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useUser();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [openNotification, setOpenNotification] = useState(false);

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));

  // Dialog close handlers
  const handleLogoutClose = () => setOpen(false);
  const handleNotificationClose = () => setOpenNotification(false);

  // get notifications of friend requests
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/chatapp/v1/user/notifications",
          { withCredentials: true }
        );
        setNotifications(res.data.data || []);
      } catch (error) {
        console.error(error.response?.data || error.message);
      }
    };

    fetchNotifications();
  }, [user]);

  // accept friend request handler
  const handleAccept = async (requestId) => {
    try {
      await axios.post(
        `http://localhost:5000/chatapp/v1/user/notifications/${requestId}/accept`,
        {},
        { withCredentials: true }
      );

      setNotifications((prev) => prev.filter((note) => note._id !== requestId));
    } catch (error) {
      console.error(error.response?.data || error.message);
    }
  };

  // Reject friend request handler
  const handleReject = async (requestId) => {
    try {
      await axios.delete(
        `http://localhost:5000/chatapp/v1/users/notifications/${requestId}`,
        { withCredentials: true }
      );

      setNotifications((prev) => prev.filter((note) => note._id !== requestId));
    } catch (error) {
      console.error(error.response?.data || error.message);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/chatapp/v1/auth/logout",
        {},
        { withCredentials: true }
      );

      console.log(res.data);
    } catch (error) {
      console.error("Logout Failed !", error.response?.data || error.message);
    } finally {
      logoutUser();
      setOpen(false);
      navigate("/login");
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="userProfile py-4">
      {/* user-details */}
      <div className="d-flex align-items-center">
        <div className="avatar fs-5">{user.avatar}</div>
        <h5
          className="ms-2 my-0 text-capitalize"
          style={{ color: "var(--secondary-color)" }}
        >
          {user.fullname}
        </h5>
      </div>

      {/* user-access-control */}
      <menu className="list-unstyled d-flex flex-column px-2 mt-5">
        <li>
          <button>create group +</button>
        </li>
        <li>
          <button>change password</button>
        </li>
        <li>
          <button>change avatar</button>
        </li>
        <li>
          <button>change username</button>
        </li>
        <li>
          <Button
            className="text-success justify-content-between m-0 p-0"
            variant="outlined"
            onClick={() => setOpenNotification(true)}
          >
            notifications{" "}
            <span className="notification-counts">{notifications.length}</span>
          </Button>
          <Dialog
            fullScreen={fullScreen}
            open={openNotification}
            onClose={handleNotificationClose}
            className="notification-dialog"
          >
            <DialogTitle className="notification-dialog-title text-center fw-bold">
              Manage Your Notifications
            </DialogTitle>

            <DialogContent className="notification-dialog-content">
              <ul className="list-unstyled m-0 p-0">
                {notifications.map((note) => (
                  <li key={note._id} className="mb-3">
                    {/* Notification row */}
                    <div className="d-flex flex-column align-items-center justify-content-between">
                      <div className="d-flex align-items-center ">
                        <span className="avatar">
                          {note.sender.fullname[0].toUpperCase()}
                        </span>

                        <span className="ms-2">
                          <span className="fw-semibold text-capitalize">
                            {note.sender.fullname}
                          </span>
                          <span className="ms-1">
                            sent you a friend request.
                          </span>
                        </span>
                      </div>

                      {/* Actions */}
                      <DialogActions className="p-0">
                        <Button
                          size="small"
                          className="bg-danger text-white"
                          onClick={() => handleReject(note._id)}
                        >
                          Reject
                        </Button>

                        <Button
                          size="small"
                          className="bg-success text-white"
                          onClick={() => handleAccept(note._id)}
                        >
                          Accept
                        </Button>
                      </DialogActions>
                    </div>
                  </li>
                ))}
              </ul>
            </DialogContent>
          </Dialog>
        </li>

        <li>
          <Button
            className="text-danger justify-content-start m-0 p-0"
            variant="outlined"
            onClick={() => setOpen(true)}
          >
            Logout
          </Button>
        </li>
      </menu>

      <Dialog
        fullScreen={fullScreen}
        open={open}
        onClose={handleLogoutClose}
        className="logout-dialog"
      >
        <DialogTitle className="logout-dialog-title">
          Confirm Logout
        </DialogTitle>

        <DialogContent className="logout-dialog-content">
          <DialogContentText>
            Are you sure you want to logout?
          </DialogContentText>
        </DialogContent>

        <DialogActions className="logout-dialog-actions">
          <Button onClick={handleLogoutClose}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleLogout}
            autoFocus
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default UserProfile;
