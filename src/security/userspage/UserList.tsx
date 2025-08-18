import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserService from "../service/UserService";
import {
  Button,
  Typography,
  Avatar,
  CircularProgress,
  Alert,
  Paper,
  Box,
  TextField,
  IconButton,
} from "@mui/material";
import { Delete, Edit, Add, Search, Clear } from "@mui/icons-material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import notify from "../../components/notification/notify";

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  gender: string;
  phonenumber: string;
  address: string;
  // status: string | null;
  role: string;
  createdDate: string;
  imageFileName?: string;
  imageBase64?: string;
}

function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        notify.error("No authentication token found");
        navigate("/login");
        return;
      }

      const response = await UserService.getAllUsers(token);
      const validatedUsers = response.ourUsersList?.map(validateUser) || [];
      setUsers(validatedUsers);
      setFilteredUsers(validatedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to fetch users. Please try again.");
      notify.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const validateUser = (user: any): User => ({
    id: user.id || "",
    name: user.name || "Unknown",
    username: user.username || "",
    email: user.email || "",
    gender: user.gender || "Unknown",
    phonenumber: user.phonenumber || "",
    address: user.address || "",
    // status: user.status || null,
    role: user.role || "user",
    createdDate: user.createdDate || new Date().toISOString(),
    imageFileName: user.imageFileName,
    imageBase64: user.imageBase64,
  });

  const deleteUser = async (userId: number) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this user?"
      );
      if (!confirmDelete) return;

      const token = localStorage.getItem("token");
      if (!token) {
        notify.error("No authentication token found");
        return;
      }

      await UserService.deleteUser(userId, token);
      notify.success("User deleted successfully");
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("Failed to delete user. Please try again.");
      notify.error("Failed to delete user");
    }
  };

  // const getRoleColor = (role: string): string => {
  //   const roleValue = role?.toLowerCase() || "user";
  //   switch (roleValue) {
  //     case "admin":
  //       return "#1976d2";
  //     case "user":
  //       return "#4caf50";
  //     default:
  //       return "#9e9e9e";
  //   }
  // };

  const getRoleColor = (role: any) => {
  if (!role) return "gray";

  // If role is an object, extract the string
  const roleStr = typeof role === "string" ? role : role.description ?? "";

  switch (roleStr.toLowerCase()) {
    case "admin":
      return "red";
    case "user":
      return "blue";
    case "manager":
      return "green";
    default:
      return "gray";
  }
};

  
  const filterUsers = () => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.id.toString().includes(term) ||
        user.name.toLowerCase().includes(term) ||
        user.username.toLowerCase().includes(term) ||
        user.phonenumber.toLowerCase().includes(term)
    );

    setFilteredUsers(filtered);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    {
      field: "image",
      headerName: "Image",
      width: 80,
      renderCell: (params) => (
        <Avatar src={params.row.imageBase64} sx={{ width: 50, height: 50 }}>
          {params.row.name.charAt(0).toUpperCase()}
        </Avatar>
      ),
      sortable: false,
    },
    { field: "name", headerName: "Name", width: 150 },
    { field: "username", headerName: "Username", width: 100 },
    { field: "email", headerName: "Email", width: 150 },
    { field: "phonenumber", headerName: "Phone", width: 150 },
    // {
    //   field: "role",
    //   headerName: "Role",
    //   width: 100,
    //   renderCell: (params) => (
    //     <span
    //       style={{
    //         color: getRoleColor(params.value),
    //         fontWeight: "bold",
    //         textTransform: "capitalize",
    //       }}
    //     >
    //       {params.value}
    //     </span>
    //   ),
    // },
    {
  field: "role",
  headerName: "Role",
  flex: 1,
  renderCell: (params) => {
    const roleValue = typeof params.value === "string" 
      ? params.value 
      : params.value?.description; // if role is object
    return (
      <span style={{ color: getRoleColor(roleValue) }}>
        {roleValue}
      </span>
    );
  }
},

    { field: "address", headerName: "Address", width: 100 },
    {
      field: "actions",
      headerName: "Actions",
      width: 200,
      renderCell: (params) => (
        <>
          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<Delete />}
            onClick={() => deleteUser(params.row.id)}
            sx={{ mr: 1 }}
          >
            Delete
          </Button>
          <Button
            component={Link}
            to={`/update-user/${params.row.id}`}
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<Edit />}
          >
            Edit
          </Button>
        </>
      ),
      sortable: false,
    },
  ];

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "200px",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
        <Button onClick={fetchUsers} color="error" sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 2,
        backgroundColor: "#f5f5f5",
        minHeight: "80vh",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: "bold", color: "#12314d" }}>
          Users Management
        </Typography>

        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <TextField
            placeholder="Search"
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ width: "100", mb: 4 }}
            InputProps={{
              startAdornment: <Search />,
              endAdornment: searchTerm && (
                <IconButton onClick={clearSearch} size="small">
                  <Clear />
                </IconButton>
              ),
            }}
          />

          <Button
            variant="contained"
            onClick={() => navigate("/register")}
            sx={{
              height: "40px",
              width: "auto",
              color: "#e8cd89",
              background: "#12314d",
            }}
          >
            <Add />
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          height: "calc(100vh - 220px)",
          width: "100%",
          backgroundColor: "white",
          borderRadius: 1,
          boxShadow: 1,
        }}
      >
        <DataGrid
          rows={filteredUsers}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 10, page: 0 },
            },
          }}
          pageSizeOptions={[5, 10, 20]}
          disableRowSelectionOnClick
          sx={{
            "& .MuiDataGrid-columnHeaders": {
              // backgroundColor: "#f0f0f0",
              bgcolor: "#12314d",
              // color: "#e8cd89",
              fontSize: "14px",
              fontWeight: "bold",
            },
            "& .MuiDataGrid-cell": {
              padding: "8px",
            },
            "& .MuiDataGrid-cell:last-child": {
              textAlign: "right",
            },
          }}
        />
      </Box>
    </Paper>
  );
}

export default UserList;
