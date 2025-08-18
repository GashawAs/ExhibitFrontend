import { useState, useEffect } from "react";
import "./navbar.scss";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  MenuItem,
  IconButton,
  Avatar,
  Typography,
  Dialog,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import UserService from "../../security/service/UserService";
import axios from "axios";

const Navbar = () => {
  const [username, setUsername] = useState("User");
  const [avatar, setAvatar] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const { name, photoUrl } = JSON.parse(storedUser);
          setUsername(name || "User");
          setAvatar(photoUrl || generateAvatar(name || "U"));
        }

        const response = await axios.get(
          "http://localhost:9191/adminuser/get-profile",
          {
            headers: { Authorization: `Bearer ${token}`, 
            "Content-Type": "application/json"            
            },
          }
        );

        const userData = response.data?.ourUsers;
        console.log("User data from API:", userData);

        const extractedName = extractUserName(userData);
        const extractedPhoto = userData.imageBase64 || generateAvatar(extractedName);

        setUsername(extractedName);
        setAvatar(extractedPhoto);

        localStorage.setItem(
          "user",
          JSON.stringify({
            name: extractedName,
            photoUrl: extractedPhoto,
          })
        );
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const { name, photoUrl } = JSON.parse(storedUser);
          setUsername(name || "User");
          setAvatar(photoUrl || generateAvatar(name || "U"));
        }
      }
    };

    fetchUserData();
  }, []);

  const extractUserName = (userData: any): string => {
    return (
      userData?.name ||
      userData?.username ||
      userData?.fullName ||
      userData?.user?.name ||
      "User"
    );
  };

  const generateAvatar = (name: string): string => {
    const initials = name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
    return `https://ui-avatars.com/api/?name=${initials}&background=random&size=128`;
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    UserService.logout();
    navigate("/login");
    handleMenuClose();
  };

  return (
    <div className="navbar">
      <div className="logo">
        <img src="police.png" alt="Police Logo" />
      </div>
      <Typography variant="h4" color="#e8cd89">
        Ethiopian Federal Police Crime Investigation Exhibit System
      </Typography>

      <div className="icons">
        <div className="notification">
          <img src="/notifications.svg" alt="Notifications" />
          <span>3</span>
        </div>

        <div className="user" color="#e8cd89">
          <div onClick={() => setOpenDialog(true)} style={{ cursor: "pointer" }}>
            <Avatar
            
              alt={username}
              src={avatar}
              sx={{ width: 32, height: 32, textDecoration:"#e8cd89" }}
              onError={() => setAvatar(generateAvatar(username))}
            >
              {!avatar && username.charAt(0).toUpperCase()}
            </Avatar>
          </div>
          <span>{username}</span>
        </div>

        <IconButton
          onClick={handleMenuOpen}
          size="small"
          sx={{ ml: 2 }}
          aria-controls="settings-menu"
          aria-haspopup="true"
        >
          <SettingsIcon className="icon" sx={{ color: "white" }} />
        </IconButton>

        <Menu
          id="settings-menu"
          anchorEl={anchorEl}
          keepMounted
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            elevation: 0,
            sx: {
              overflow: "visible",
              filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
              mt: 1.5,
              "& .MuiAvatar-root": {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              "&:before": {
                content: '""',
                display: "block",
                position: "absolute",
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: "background.paper",
                transform: "translateY(-50%) rotate(45deg)",
                zIndex: 0,
              },
            },
          }}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
        >
          <MenuItem
            onClick={() => {
              navigate("/profile");
              handleMenuClose();
            }}
          >
            Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              navigate("/settings");
              handleMenuClose();
            }}
          >
            Settings
          </MenuItem>
          <MenuItem onClick={handleLogout}>Logout</MenuItem>
        </Menu>
      </div>

      {/* Image Expansion Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm">
        <div style={{ padding: "10px", textAlign: "center" }}>
          <img
            src={avatar}
            alt="Full Size"
            style={{ maxWidth: "100%", height: "200px", borderRadius: "10px" }}
            onError={() => setAvatar(generateAvatar(username))}
          />
          <Typography variant="h6" sx={{ mt: 2 }}>
            {username}
          </Typography>
        </div>
      </Dialog>
    </div>
  );
};

export default Navbar;
