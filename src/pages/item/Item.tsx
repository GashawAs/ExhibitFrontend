import React, { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import axios from "axios";
import notify from "../../components/notification/notify";

interface Category {
  id: number;
  description: string;
}

interface Item {
  id: number;
  itemname: string;
  category: Category;
}

const Item: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [formData, setFormData] = useState({
    itemname: "",
    categoryid: "",
  });
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token =localStorage.getItem('token')
        const response:any = await axios.get(
          "http://localhost:9191/admin/category/all",
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
        );
        setCategories(response.data.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
        notify.error("Failed to load categories");
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const fetchItems = async () => {
    if (!formData.categoryid) return;
    setItemsLoading(true);
    try {
      const token =localStorage.getItem('token')
      const response:any = await axios.get(
        `http://localhost:9191/admin/item/${formData.categoryid}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
      );
      // Map item names to Item objects with category information
      const itemsWithCategory = response.data.data.map((itemName: string) => ({
        id: Math.random(), // Temporary ID since backend doesn't provide real IDs
        itemname: itemName,
        category: categories.find(cat => cat.id === Number(formData.categoryid))
      }));
      setItems(itemsWithCategory);
    } catch (error) {
      console.error("Error fetching items:", error);
      notify.error("Failed to load items");
    } finally {
      setItemsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.categoryid || !formData.itemname) {
      notify.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(
        "http://localhost:9191/admin/item/add",
        {
          itemname: formData.itemname,
          categoryid: Number(formData.categoryid),
        },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
      );

      if (response.data) {
        notify.success("Item registered successfully!");
        setFormData({ itemname: "", categoryid: "" });
        setIsModalOpen(false);
        fetchItems(); // Refresh the item list
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Registration failed";
      notify.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Item Registration</Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setIsModalOpen(true)}
          >
            Add New Item
          </Button>
        </Box>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>Filter by Category</InputLabel>
          <Select
            value={formData.categoryid}
            label="Filter by Category"
            onChange={(e) => {
              handleChange("categoryid", e.target.value);
              fetchItems();
            }}
            disabled={categoryLoading}
          >
            {categories.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.description}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item Name</TableCell>
                <TableCell>Category</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {itemsLoading ? (
                <TableRow>
                  <TableCell colSpan={2} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : items.length > 0 ? (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.itemname}</TableCell>
                    <TableCell>{item.category?.description}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} align="center">
                    No items found for selected category
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <DialogTitle>Register New Item</DialogTitle>
          <DialogContent>
            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
              <FormControl fullWidth sx={{ mb: 3 }} required>
                <InputLabel id="category-label">Category</InputLabel>
                <Select
                  labelId="category-label"
                  value={formData.categoryid}
                  label="Category"
                  onChange={(e) => handleChange("categoryid", e.target.value)}
                  disabled={categoryLoading}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Item Name"
                value={formData.itemname}
                onChange={(e) => handleChange("itemname", e.target.value)}
                required
                sx={{ mb: 3 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : "Register"}
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Container>
  );
};

export default Item;







// import React, { useState, useEffect } from "react";
// import {
//   Container,
//   Paper,
//   Typography,
//   TextField,
//   MenuItem,
//   Button,
//   CircularProgress,
//   FormControl,
//   InputLabel,
//   Select,
//   Box,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TablePagination,
// } from "@mui/material";
// import axios from "axios";
// import notify from "../../components/notification/notify";

// interface Category {
//   id: number;
//   description: string;
// }

// interface Item {
//   id: number;
//   itemname: string;
//   category: Category;
// }

// const Item: React.FC = () => {
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [items, setItems] = useState<Item[]>([]);
//   const [formData, setFormData] = useState({
//     itemname: "",
//     categoryid: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [categoryLoading, setCategoryLoading] = useState(true);
//   const [itemsLoading, setItemsLoading] = useState(true);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);

//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const response = await axios.get(
//           "http://localhost:9191/category/all"
//         );
//         setCategories(response.data.data);
//       } catch (error) {
//         console.error("Error fetching categories:", error);
//         notify.error("Failed to load categories");
//       } finally {
//         setCategoryLoading(false);
//       }
//     };

//     // const fetchAllItems = async () => {
//     //   try {
//     //     const response = await axios.get(
//     //       "http://localhost:9191/item/all"
//     //     );
//     //     setItems(response.data.data);
//     //   } catch (error) {
//     //     console.error("Error fetching items:", error);
//     //     notify.error("Failed to load items");
//     //   } finally {
//     //     setItemsLoading(false);
//     //   }
//     // };
// const fetchAllItems = async () => {
//   try {
//     const response = await axios.get(
//       "http://localhost:9191/item/all"
//     );
//     // Map items with full category data
//     const itemsWithCategories = response.data.data.map((item: any) => ({
//       ...item,
//       category: categories.find(cat => cat.id === item.category?.id) || { description: 'Unknown' }
//     }));
//     setItems(itemsWithCategories);
//   } catch (error) {
//     console.error("Error fetching items:", error);
//     notify.error("Failed to load items");
//   } finally {
//     setItemsLoading(false);
//   }
// };
//     fetchCategories();
//     fetchAllItems();
//   }, []);

//   // const filteredItems = formData.categoryid
//   //   ? items.filter((item) => item.category.id === Number(formData.categoryid))
//   //   : items;
// const filteredItems = formData.categoryid
//   ? items.filter((item) => item.category?.id === Number(formData.categoryid))
//   : items;
//   const paginatedItems = filteredItems.slice(
//     page * rowsPerPage,
//     page * rowsPerPage + rowsPerPage
//   );

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!formData.categoryid || !formData.itemname) {
//       notify.error("Please fill in all required fields");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await axios.post(
//         "http://localhost:9191/item/add",
//         {
//           itemname: formData.itemname,
//           categoryid: Number(formData.categoryid),
//         }
//       );

//       if (response.data) {
//         notify.success("Item registered successfully!");
//         setItems((prev) => [...prev, response.data.data]);
//         setFormData({ itemname: "", categoryid: "" });
//         setIsModalOpen(false);
//       }
//     } catch (error: any) {
//       const errorMessage =
//         error.response?.data?.message || "Registration failed";
//       notify.error(errorMessage);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id: number) => {
//     try {
//       await axios.delete(
//         `http://localhost:9191/item/${id}/delete`
//       );
//       setItems((prev) => prev.filter((item) => item.id !== id));
//       notify.success("Item deleted successfully");
//     } catch (error) {
//       console.error("Error deleting item:", error);
//       notify.error("Failed to delete item");
//     }
//   };

//   const handleChange = (field: string, value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   return (
//     <Container maxWidth="md" sx={{ mt: 4 }}>
//       <Paper elevation={3} sx={{ p: 4 }}>
//         <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
//           <Typography variant="h4">Item Management</Typography>
//           <Button
//             variant="contained"
//             color="primary"
//             onClick={() => setIsModalOpen(true)}
//           >
//             Add New Item
//           </Button>
//         </Box>

//         <FormControl fullWidth sx={{ mb: 3 }}>
//           <InputLabel>Filter by Category</InputLabel>
//           <Select
//             value={formData.categoryid}
//             label="Filter by Category"
//             onChange={(e) => handleChange("categoryid", e.target.value)}
//             disabled={categoryLoading}
//           >
//             <MenuItem value="">All Categories</MenuItem>
//             {categories.map((category) => (
//               <MenuItem key={category.id} value={category.id}>
//                 {category.description}
//               </MenuItem>
//             ))}
//           </Select>
//         </FormControl>

//         <TableContainer component={Paper}>
//           <Table>
//             <TableHead>
//               <TableRow>
//                 <TableCell>Item Name</TableCell>
//                 <TableCell>Category</TableCell>
//                 <TableCell>Actions</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {itemsLoading ? (
//                 <TableRow>
//                   <TableCell colSpan={3} align="center">
//                     <CircularProgress />
//                   </TableCell>
//                 </TableRow>
//               ) : filteredItems.length > 0 ? (
//                 paginatedItems.map((item) => (
//                   <TableRow key={item.id}>
//                     <TableCell>{item.itemname}</TableCell>
                    
// <TableCell>{item.category?.description || 'N/A'}</TableCell>
//                     {/* <TableCell>{item.category.description}</TableCell> */}
//                     <TableCell>
//                       <Button
//                         variant="contained"
//                         color="error"
//                         onClick={() => handleDelete(item.id)}
//                       >
//                         Delete
//                       </Button>
//                     </TableCell>
//                   </TableRow>
//                 ))
//               ) : (
//                 <TableRow>
//                   <TableCell colSpan={3} align="center">
//                     No items found
//                   </TableCell>
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>
//           <TablePagination
//             rowsPerPageOptions={[5, 10, 25]}
//             component="div"
//             count={filteredItems.length}
//             rowsPerPage={rowsPerPage}
//             page={page}
//             onPageChange={(_, newPage) => setPage(newPage)}
//             onRowsPerPageChange={(e) => {
//               setRowsPerPage(parseInt(e.target.value, 10));
//               setPage(0);
//             }}
//           />
//         </TableContainer>

//         <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)}>
//           <DialogTitle>Register New Item</DialogTitle>
//           <DialogContent>
//             <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
//               <FormControl fullWidth sx={{ mb: 3 }} required>
//                 <InputLabel id="category-label">Category</InputLabel>
//                 <Select
//                   labelId="category-label"
//                   value={formData.categoryid}
//                   label="Category"
//                   onChange={(e) => handleChange("categoryid", e.target.value)}
//                   disabled={categoryLoading}
//                 >
//                   {categories.map((category) => (
//                     <MenuItem key={category.id} value={category.id}>
//                       {category.description}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>

//               <TextField
//                 fullWidth
//                 label="Item Name"
//                 value={formData.itemname}
//                 onChange={(e) => handleChange("itemname", e.target.value)}
//                 required
//                 sx={{ mb: 3 }}
//               />
//             </Box>
//           </DialogContent>
//           <DialogActions>
//             <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
//             <Button
//               onClick={handleSubmit}
//               variant="contained"
//               color="primary"
//               disabled={loading}
//             >
//               {loading ? <CircularProgress size={24} /> : "Register"}
//             </Button>
//           </DialogActions>
//         </Dialog>
//       </Paper>
//     </Container>
//   );
// };

// export default Item;