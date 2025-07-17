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
          "http://localhost:9191/adminuser/category/all",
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
        `http://localhost:9191/adminuser/item/${formData.categoryid}`,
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