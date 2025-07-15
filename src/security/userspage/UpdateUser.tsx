import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios, { AxiosError } from "axios";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  MenuItem,
  Avatar,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Save,
  Cancel,
  Email,
  Person,
  Person as PersonIcon,
  Phone,
  Lock,
} from "@mui/icons-material";
import notify from "../../components/notification/notify";
import Address from "../../pages/setting/Address";

interface UserData {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
  gender: string;
  phonenumber: string;
  address: string;
  role: string;
  imageBase64?: string;
  imageFile?: File | null;
  imagePreview?: string;
}

const API_BASE_URL = "http://localhost:9191";

const UpdateUser: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentRole, setCurrentRole] = useState<string>("");

  const [userData, setUserData] = useState<UserData>({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    phonenumber: "",
    address: "",
    role: "",
    imageFile: null,
    imagePreview: "",
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");

  const handleAddressSelect = (deptId: string) => {
    setSelectedDeptId(deptId); // Store selected DeptId from Address component
    setUserData((preUserData) => ({
      ...preUserData,
      address: deptId, // Set the selected DeptId to the address field
    }));
  };
  useEffect(() => {
    const role = localStorage.getItem("role");
    setCurrentRole(role || "");

    if (id) {
      fetchUserDataById(id);
    }
  }, [id]);

  const fetchUserDataById = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      // const role = localStorage.getItem('role');

      if (!token) {
        navigate("/login");
        return;
      }

      // if (role !== 'ADMIN') {
      //   const errorMessage = 'Only admin can access this page';
      //   notify.error(errorMessage);
      //   setTimeout(() => navigate(-1), 1500);
      //   return;
      // }

      const response: any = await axios.get(
        `${API_BASE_URL}/adminuser/get-users/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const user =
        response.data.ourUsers || response.data.User || response.data;
      setUserData({
        name: user.name || user.fullName || "",
        username: user.username || "",
        email: user.email || "",
        password: "", // Don't pre-fill password for security
        confirmPassword: "",
        gender: user.gender || "",
        phonenumber: user.phonenumber || "",
        address: user.address || "",
        role: user.role || "",
        imageBase64: user.imageBase64 || "",
        imagePreview: user.imageBase64 || "",
      });
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error("Error fetching user data:", axiosError);

      if (axiosError.response?.status === 401) {
        navigate("/login");
      } else {
        setError(
          axiosError.response?.data?.message || "Failed to load user data"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData((prevUserData) => ({
      ...prevUserData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      if (!id) {
        setError("User ID is missing");
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      // Check if passwords match if they're being changed
      if (userData.password && userData.password !== userData.confirmPassword) {
        setError("Passwords do not match");
        return;
      }

      // Create FormData for the request
      const formData = new FormData();
      formData.append("name", userData.name);
      formData.append("username", userData.username);
      formData.append("email", userData.email);
      if (userData.password) {
        formData.append("password", userData.password);
      }
      formData.append("gender", userData.gender);
      formData.append("phonenumber", userData.phonenumber);
      formData.append("address", userData.address);
      formData.append("role", userData.role);

      // Only append image if a new one was selected
      if (userData.imageFile) {
        formData.append("imageFile", userData.imageFile);
      } else if (userData.imageBase64) {
        // If no new image but existing one, send the existing image data
        formData.append("imageBase64", userData.imageBase64);
      }

      await axios.put(`${API_BASE_URL}/admin/update/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess(true);
      notify.success("User updated successfully!");
      setTimeout(() => {
        navigate("/alluser");
      }, 1500);
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error("Error updating user profile:", axiosError);
      const errorMessage =
        axiosError.response?.data?.message || "Failed to update user";
      setError(errorMessage);
      notify.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        setUserData((prev) => ({
          ...prev,
          imageFile: file,
          imagePreview: URL.createObjectURL(file),
          imageBase64: reader.result as string,
        }));
      };

      reader.readAsDataURL(file);
    }
  };

  const handleCloseSnackbar = () => {
    setError(null);
    setSuccess(false);
  };

  const roles = [
    { value: "ADMIN", label: "Admin" },
    { value: "USER", label: "User" },
  ];

  const genders = [
    { value: "MALE", label: "Male" },
    { value: "FEMALE", label: "Female" },
    { value: "OTHER", label: "Other" },
  ];

  if (loading && !userData.name) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        p: 2,
        borderRadius: 3,
      }}
    >
      {/* <Paper elevation={3} sx={{
        maxWidth: 1000,
        p: 1,
        borderRadius: 3,
      }}> */}
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ fontWeight: "bold", color: "#12314d" }}
        >
          Update User
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 1,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 1,
            }}
          >
            <Avatar
              src={userData.imagePreview || userData.imageBase64}
              sx={{ width: 120, height: 120, mb: 2 }}
            >
              {userData.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h6" color="#12314d">
              {userData.name}
            </Typography>
            {/* <Typography variant="body2" color="#12314d">
                {userData.username}
              </Typography> */}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Button
              variant="contained"
              component="label"
              fullWidth
              sx={{ bgcolor: "#12314d", color: "#e8cd89" }}
            >
              {userData.imageFile ? "Change Image" : "Upload New Image"}
              <input
                type="file"
                hidden
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
              />
            </Button>
            {userData.imageBase64 && !userData.imageFile && (
              <Typography variant="caption" sx={{ mt: 1, color: "#12314d" }}>
                Current image will be kept
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ flex: 4 }}>
          <form onSubmit={handleSubmit}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 3,
              }}
            >
              <TextField
                label="Full Name"
                name="name"
                value={userData.name}
                onChange={handleInputChange}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person />
                    </InputAdornment>
                  ),
                }}
              />

              {currentRole === "ADMIN" && (
                <TextField
                  label="Username"
                  name="username"
                  value={userData.username}
                  onChange={handleInputChange}
                  required
                  fullWidth
                  // disabled={currentRole!=='ADMIN'}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
              <TextField
                label="Email"
                name="email"
                type="email"
                value={userData.email}
                onChange={handleInputChange}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Phone Number"
                name="phonenumber"
                value={userData.phonenumber}
                onChange={handleInputChange}
                fullWidth
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                name="password"
                type="password"
                value={userData.password}
                onChange={handleInputChange}
                fullWidth
                placeholder="Leave blank to keep current password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  ),
                }}
                // helperText="Leave blank to keep current password"
              />

              <TextField
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={userData.confirmPassword}
                onChange={handleInputChange}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock />
                    </InputAdornment>
                  ),
                }}
                helperText={
                  userData.password ? "Confirm your new password" : ""
                }
              />

              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  label="Gender"
                  name="gender"
                  value={userData.gender}
                  onChange={(e) =>
                    setUserData({ ...userData, gender: e.target.value })
                  }
                  required
                >
                  {genders.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {currentRole === "ADMIN" && (
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    label="Role"
                    name="role"
                    value={userData.role}
                    onChange={(e) =>
                      setUserData({ ...userData, role: e.target.value })
                    }
                    required
                  >
                    {roles.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
              {currentRole === "ADMIN" && (
                <TextField
                  fullWidth
                  label="Address"
                  name="address"
                  disabled
                  value={selectedDeptId}
                  onChange={handleInputChange}
                  required
                />
              )}
              {currentRole === "ADMIN" && (
                <Address onAddressChange={handleAddressSelect} />
              )}
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 2,
                mt: 4,
              }}
            >
              <Button
                variant="outlined"
                startIcon={<Cancel />}
                onClick={() => navigate(-1)}
                sx={{ minWidth: 120, color: "RED" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<Save />}
                disabled={loading}
                sx={{ minWidth: 120, bgcolor: "#12314d", color: "#e8cd89" }}
              >
                {loading ? <CircularProgress size={24} /> : "Update"}
              </Button>
            </Box>
          </form>
        </Box>
      </Box>
      {/* </Paper> */}

      <Snackbar
        open={success}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          sx={{ width: "100%" }}
        >
          User updated successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UpdateUser;
