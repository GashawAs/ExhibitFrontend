import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UserService from "../service/UserService";
import {
  Box,
  Button,
  Grid,
  Paper,
  TextField,
  Typography,
  Alert,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Avatar,
} from "@mui/material";
import Address from "../../pages/setting/Address";

interface User {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: string;
  phonenumber: string;
  address: string;
  status: string;
  role: string;
  createdDate: string;
  imageFile: File | null;
  imagePreview: string;
}

interface ValidationErrors {
  name?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phonenumber?: string;
  address?: string;
}

const roles = [
  { value: "USER", label: "User" },
  { value: "ADMIN", label: "Admin" },
  //  { value: "AUDITOR", label: "Auditor" },
    // { value: "REQUESTOR", label: "Requestor" },
    // { value: "EXHIBITOR", label: "Exhibitor" }
];

const genders = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Other", label: "Other" },
];

function RegistrationPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userData, setUserData] = useState<User>({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "Male",
    phonenumber: "",
    address: "",
    status: "active",
    role: "USER",
    createdDate: new Date().toISOString().split("T")[0],
    imageFile: null,
    imagePreview: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");

  // Real-time validation functions
  const validateName = (name: string): boolean => {
    return /^[a-zA-Z\s]*$/.test(name); // Only letters and spaces allowed
  };

  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Don't show error when empty
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password: string): boolean => {
    if (!password) return true; // Don't show error when empty
    return password.length >= 6;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    if (!phone) return true; // Don't show error when empty
    return /^\d{0,15}$/.test(phone); // Allows empty or up to 15 digits
  };

  // Handle name change with validation
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (validateName(value)) {
      setUserData((prev) => ({ ...prev, name: value }));
      setErrors((prev) => ({ ...prev, name: undefined }));
    } else {
      setErrors((prev) => ({
        ...prev,
        name: "Only letters and spaces allowed",
      }));
    }
  };

  // Handle email change with validation
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserData((prev) => ({ ...prev, email: value }));

    if (!validateEmail(value)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email" }));
    } else {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  };

  // Handle password change with validation
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserData((prev) => ({ ...prev, password: value }));

    if (!validatePassword(value)) {
      setErrors((prev) => ({
        ...prev,
        password: "Minimum 6 characters required",
      }));
    } else {
      setErrors((prev) => ({ ...prev, password: undefined }));

      // Validate confirm password if it's not empty
      if (userData.confirmPassword && value !== userData.confirmPassword) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "Passwords don't match",
        }));
      } else if (userData.confirmPassword) {
        setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      }
    }
  };

  // Handle phone number change with validation
  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Only allow numbers
    if (/^\d*$/.test(value)) {
      setUserData((prev) => ({ ...prev, phonenumber: value }));

      // Validate length only when not empty
      if (value) {
        if (value.length < 10 || value.length > 15) {
          setErrors((prev) => ({
            ...prev,
            phonenumber: "Phone number must be 10-15 digits",
          }));
        } else {
          setErrors((prev) => ({ ...prev, phonenumber: undefined }));
        }
      } else {
        setErrors((prev) => ({ ...prev, phonenumber: undefined }));
      }
    }
    // If input contains non-digits, don't update the value
  };

  // Handle confirm password change with validation
  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setUserData((prev) => ({ ...prev, confirmPassword: value }));

    if (value !== userData.password) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Passwords don't match",
      }));
    } else {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof ValidationErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUserData((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleAddressSelect = (deptId: string) => {
    setSelectedDeptId(deptId);
    setUserData((prev) => ({
      ...prev,
      address: deptId,
    }));
    if (errors.address) {
      setErrors((prev) => ({ ...prev, address: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!userData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!userData.username.trim()) {
      newErrors.username = "Username is required";
    }

    if (!userData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(userData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!userData.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(userData.password)) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!userData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (userData.password !== userData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!userData.phonenumber.trim()) {
      newErrors.phonenumber = "Phone number is required";
    } else if (!validatePhoneNumber(userData.phonenumber)) {
      newErrors.phonenumber =
        "Please enter a valid phone number (up to 15 digits)";
    }

    if (!userData.address.trim()) {
      newErrors.address = "Address is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("name", userData.name);
      formData.append("username", userData.username);
      formData.append("email", userData.email);
      formData.append("password", userData.password);
      formData.append("gender", userData.gender);
      formData.append("phonenumber", userData.phonenumber);
      formData.append("address", userData.address);
      formData.append("status", userData.status);
      formData.append("role", userData.role);
      formData.append("createdDate", userData.createdDate);

      if (userData.imageFile) {
        formData.append("imageFile", userData.imageFile);
      }

      const response = await UserService.register(formData);

      if (response.statusCode === 200) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/alluser", {
            state: {
              successMessage: "Registration successful! Please login.",
            },
          });
        }, 1500);
      } else {
        setError(response.message || "Registration failed");
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      setError(error.message || "An error occurred during registration");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Paper elevation={3} sx={{ p: 2, color: "#12314d" }}>
        <Typography component="h1" variant="h5" align="center">
          User Registration
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Registration successful! Redirecting to login...
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={3}>
            {/* Left Column */}
            <Grid item xs={12} md={3}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Avatar
                  src={userData.imagePreview}
                  sx={{ width: 150, height: 150, mb: 2 }}
                />
                <Button
                  variant="contained"
                  component="label"
                  sx={{
                    bgcolor: "#12314d",
                    color: "#e8cd89",
                  }}
                >
                  Upload Profile Image
                  <input
                    type="file"
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Full Name"
                name="name"
                value={userData.name}
                onChange={handleNameChange}
                required
                margin="normal"
                error={!!errors.name}
                helperText={errors.name || "Letters and spaces only"}
              />

              <TextField
                fullWidth
                label="Username"
                name="username"
                value={userData.username}
                onChange={handleInputChange}
                required
                margin="normal"
                error={!!errors.username}
                helperText={errors.username}
              />

              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={userData.email}
                onChange={handleEmailChange}
                required
                margin="normal"
                error={!!errors.email}
                helperText={errors.email || "example@domain.com"}
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                value={userData.password}
                onChange={handlePasswordChange}
                required
                margin="normal"
                error={!!errors.password}
                helperText={errors.password || "Minimum 6 characters"}
                inputProps={{
                  autoComplete: "new-password",
                }}
              />

              <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={userData.confirmPassword}
                onChange={handleConfirmPasswordChange}
                required
                margin="normal"
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
              />
            </Grid>

            <Grid item xs={12} md={5}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Gender</InputLabel>
                <Select
                  name="gender"
                  value={userData.gender}
                  label="Gender"
                  onChange={handleSelectChange}
                >
                  {genders.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Phone Number"
                name="phonenumber"
                value={userData.phonenumber}
                onChange={handlePhoneNumberChange}
                required
                margin="normal"
                error={!!errors.phonenumber}
                helperText={errors.phonenumber || "10-15 digits"}
                inputProps={{
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  maxLength: 15,
                }}
              />

              <FormControl fullWidth margin="normal" required>
                <InputLabel>Role</InputLabel>
                <Select
                  name="role"
                  value={userData.role}
                  label="Role"
                  onChange={handleSelectChange}
                >
                  {roles.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                margin="normal"
                required
                error={!!errors.address}
              >
                <TextField
                  label="Address"
                  name="address"
                  value={selectedDeptId}
                  onChange={handleInputChange}
                  required
                  error={!!errors.address}
                  helperText={errors.address}
                />
                <Address onAddressChange={handleAddressSelect} />
              </FormControl>
            </Grid>
          </Grid>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            sx={{
              bgcolor: "#12314d",
              color: "#e8cd89",
              mt: 1,
              mb: 2,
              width: 300,
              ml: 50,
              borderRadius: 2,
            }}
            disabled={isLoading}
          >
            {isLoading ? "Registering..." : "Register"}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default RegistrationPage;

// import { useState, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import UserService from "../service/UserService";
// import {
//   Box,
//   Button,
//   Grid,
//   Paper,
//   TextField,
//   Typography,
//   Alert,
//   MenuItem,
//   FormControl,
//   InputLabel,
//   Select,
//   Avatar,
// } from "@mui/material";
// import Address from "../../pages/setting/Address";

// interface User {
//   name: string;
//   username: string;
//   email: string;
//   password: string;
//   confirmPassword: string;
//   gender: string;
//   phonenumber: string;
//   address: string;
//   status: string;
//   role: string;
//   createdDate: string;
//   imageFile: File | null;
//   imagePreview: string;
// }

// const roles = [
//   { value: "USER", label: "User" },
//   { value: "ADMIN", label: "Admin" },
// ];

// const genders = [
//   { value: "Male", label: "Male" },
//   { value: "Female", label: "Female" },
//   { value: "Other", label: "Other" },
// ];

// function RegistrationPage() {
//   const navigate = useNavigate();
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [userData, setUserData] = useState<User>({
//     name: "",
//     username: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     gender: "Male",
//     phonenumber: "",
//     address: "",
//     status: "active",
//     role: "user",
//     createdDate: new Date().toISOString().split("T")[0],
//     imageFile: null,
//     imagePreview: "",
//   });
//   const [error, setError] = useState<string>("");
//   const [success, setSuccess] = useState<boolean>(false);
//   const [isLoading, setIsLoading] = useState<boolean>(false);

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setUserData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSelectChange = (e: any) => {
//     const { name, value } = e.target;
//     setUserData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files && e.target.files[0]) {
//       const file = e.target.files[0];
//       setUserData((prev) => ({
//         ...prev,
//         imageFile: file,
//         imagePreview: URL.createObjectURL(file),
//       }));
//     }
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsLoading(true);
//     setError("");
//     setSuccess(false);

//     // Password confirmation check
//     if (userData.password !== userData.confirmPassword) {
//       setError("Passwords do not match");
//       setIsLoading(false);
//       return;
//     }

//     try {
//       // Create FormData for the request
//       const User = new FormData();
//       User.append("name", userData.name);
//       User.append("username", userData.username);
//       User.append("email", userData.email);
//       User.append("password", userData.password);
//       User.append("gender", userData.gender);
//       User.append("phonenumber", userData.phonenumber);
//       User.append("address", userData.address);
//       User.append("status", userData.status);
//       User.append("role", userData.role);
//       User.append("createdDate", userData.createdDate);

//       if (userData.imageFile) {
//         User.append("imageFile", userData.imageFile);
//       }

//       const response = await UserService.register(User);

//       if (response.statusCode === 200) {
//         setSuccess(true);
//         setTimeout(() => {
//           navigate("/alluser", {
//             state: {
//               successMessage: "Registration successful! Please login.",
//             },
//           });
//         }, 1500);
//       } else {
//         setError(response.message || "Registration failed");
//       }
//     } catch (error: any) {
//       console.error("Registration error:", error);
//       setError(error.message || "An error occurred during registration");
//     } finally {
//       setIsLoading(false);
//     }
//   };
//   const [selectedDeptId, setSelectedDeptId] = useState<string>("");

//   // Handle the change in Address component
//   const handleAddressSelect = (deptId: string) => {
//     setSelectedDeptId(deptId); // Store selected DeptId from Address component
//     setUserData((preUserData) => ({
//       ...preUserData,
//       address: deptId, // Set the selected DeptId to the address field
//     }));
//   };

//   return (
//     <Box
//       sx={{
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//       }}
//     >
//       <Paper elevation={3} sx={{ p: 2, color: "#12314d" }}>
//         <Typography component="h1" variant="h5" align="center">
//           User Registration
//         </Typography>

//         {error && (
//           <Alert severity="error" sx={{ mb: 3 }}>
//             {error}
//           </Alert>
//         )}

//         {success && (
//           <Alert severity="success" sx={{ mb: 3 }}>
//             Registration successful! Redirecting to login...
//           </Alert>
//         )}

//         <Box component="form" onSubmit={handleSubmit} noValidate>
//           <Grid container spacing={3}>
//             {/* Left Column */}
//             <Grid item xs={12} md={3}>
//               <Box
//                 sx={{
//                   display: "flex",
//                   flexDirection: "column",
//                   alignItems: "center",
//                   mb: 2,
//                 }}
//               >
//                 <Avatar
//                   src={userData.imagePreview}
//                   sx={{ width: 150, height: 150, mb: 2 }}
//                 />
//                 <Button
//                   variant="contained"
//                   component="label"
//                   sx={{
//                     bgcolor: "#12314d",
//                     color: "#e8cd89",
//                   }}
//                 >
//                   Upload Profile Image
//                   <input
//                     type="file"
//                     hidden
//                     ref={fileInputRef}
//                     onChange={handleFileChange}
//                     accept="image/*"
//                   />
//                 </Button>
//               </Box>
//             </Grid>
//             <Grid item xs={12} md={3}>
//               <TextField
//                 fullWidth
//                 label="Full Name"
//                 name="name"
//                 value={userData.name}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//               />

//               <TextField
//                 fullWidth
//                 label="Username"
//                 name="username"
//                 value={userData.username}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//               />
//               <TextField
//                 fullWidth
//                 label="Email Address"
//                 name="email"
//                 type="email"
//                 value={userData.email}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//                 inputProps={{
//                   autoComplete: "new-email",
//                 }}
//               />
//               <TextField
//                 fullWidth
//                 label="Password"
//                 name="password"
//                 type="password"
//                 value={userData.password}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//                 inputProps={{
//                   autoComplete: "new-password",
//                 }}
//               />

//               <TextField
//                 fullWidth
//                 label="Confirm Password"
//                 name="confirmPassword"
//                 type="password"
//                 value={userData.confirmPassword}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//               />
//             </Grid>

//             <Grid item xs={12} md={5}>
//               <FormControl fullWidth margin="normal" required>
//                 <InputLabel>Gender</InputLabel>
//                 <Select
//                   name="gender"
//                   value={userData.gender}
//                   label="Gender"
//                   onChange={handleSelectChange}
//                 >
//                   {genders.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>

//               <TextField
//                 fullWidth
//                 label="Phone Number"
//                 name="phonenumber"
//                 value={userData.phonenumber}
//                 onChange={handleInputChange}
//                 required
//                 margin="normal"
//               />
//               {/* <FormControl fullWidth margin="normal" required>
//                 <InputLabel>Status</InputLabel>
//                 <Select
//                   name="status"
//                   value={userData.status}
//                   label="Status"
//                   onChange={handleSelectChange}
//                 >
//                   {statuses.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl> */}
//               <FormControl fullWidth margin="normal" required>
//                 <InputLabel>Role</InputLabel>
//                 <Select
//                   name="role"
//                   value={userData.role}
//                   label="Role"
//                   onChange={handleSelectChange}
//                 >
//                   {roles.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>

//               <TextField
//                 fullWidth
//                 label="Address"
//                 name="address"
//                 value={selectedDeptId}
//                 onChange={handleInputChange}
//                 required
//               />
//               <Address onAddressChange={handleAddressSelect} />
//             </Grid>
//           </Grid>

//           <Button
//             type="submit"
//             fullWidth
//             variant="contained"
//             color="primary"
//             size="large"
//             sx={{
//               bgcolor: "#12314d",
//               color: "#e8cd89",
//               mt: 1,
//               mb: 2,
//               width: 300,
//               ml: 50,
//               borderRadius: 2,
//             }}
//             disabled={isLoading}
//           >
//             {isLoading ? "Registering..." : "Register"}
//           </Button>
//         </Box>
//       </Paper>
//     </Box>
//   );
// }

// export default RegistrationPage;
