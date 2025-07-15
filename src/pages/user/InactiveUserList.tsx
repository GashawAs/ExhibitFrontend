// import { useState, useEffect } from "react";
// // import { Button, TextField } from "@mui/material";
// import { GridColDef } from "@mui/x-data-grid";
// import "./userList.scss";
// import { deleteUser,  getAllInactiveUsers,   User } from "../../services/userService";
// import DataTableUser from "../../components/dataTable/DataTableUser";
// import { Typography } from "@mui/material";

// const columns: GridColDef[] = [
//   { field: "id", headerName: "ID", width: 50 },
//   {
//     field: "imageBase64",
//     headerName: "Image",
//     width: 80,
//     renderCell: (params) => (
//       <img
//         src={params.value || "/avator.png"} // Use default if null
//         width={50}
//         height={50}
//         style={{ borderRadius: "50%", objectFit: "cover" }}
//         alt="User"
//       />
//     ),
//   },
//   { field: "fullName", headerName: "Full Name", width: 100 },  
//   { field: "gender", headerName: "Gender", width: 80 },
//   { field: "userName", headerName: "User Name", width: 100 },
//   { field: "phoneNumber", headerName: "Phone Number", width: 100 },
//   { field: "email", headerName: "Email", width: 150 },
//    { field: "address", headerName: "Address", width: 100 },
//   { field: "status", headerName: "Status", width: 100 },
//   { field: "role", headerName: "Role", width: 80 },
//   { field: "createdDate", headerName: "Created Date", width: 50 },
// ];

// const InactiveUserList = () => {
//   const [users, setUsers] = useState<User[]>([]);
//   const [selectedUser, setSelectedUser] = useState<User | null>(null);
//   const [open, setOpen] = useState(false);
//   // const [imageFile, setImageFile] = useState<File | null>(null);

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const fetchUsers = async () => {
//     try {
//       const data = await getAllInactiveUsers();
//       setUsers(data);
//     } catch (error) {
//       console.error("Failed to fetch users", error);
//     }
//   };

//   const handleEdit = (user: User) => {
//     setSelectedUser(user);
//     setOpen(true);
//   };

//   const handleDelete = async (id: string) => {
    
//     try {
//       await deleteUser(id);
     
//       setUsers(users.filter((user) => user.id !== id));
//     } catch (error) {
//       console.error("Error deleting user", error);
//     }
//   };

//   return (
//     <div >
//       <Typography variant="h5" align='center' color="#12314d">All Users</Typography>
//       <DataTableUser slug="user" columns={columns} rows={users} onDelete={handleDelete} onEdit={handleEdit} />
//     </div>
//   );
// };

// export default InactiveUserList;