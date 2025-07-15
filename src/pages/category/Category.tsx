import "./category.scss";
import { GridColDef } from "@mui/x-data-grid";
import DataTable from "../../components/dataTable/DataTableCategory";
import { useEffect, useState } from "react";

import { getAllCategory } from "../../services/CategoryService";
import AddCategory from "../../components/add/Addcategory";


interface CategoryModel {
  id: number;
  description: string;
}


const columns: GridColDef[] = [
  { field: "id", headerName: "id", width: 80, editable: false },
  {
    field: "description",
    headerName: "description",
    width: 100,
    editable: true,
  },
];

const Category = () => {
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [open, setOpen] = useState(false);

  const fetchData = async () => {
    try {
      const response: any = await getAllCategory(); // Fetch users data
      setCategories(response.data); // Set the fetched data to state
    } catch (error) {
      console.error("Error fetching category:", error);
    }
  };

  const handleCategoryAdded = () => {
    fetchData(); // Refresh the user list after adding a new user
  };

  useEffect(() => {
    fetchData(); // Call the fetch function
  }, []);

  return (
    <div className="category">
      <div className="info">
        <h1>Categories</h1>
        <button onClick={() => setOpen(true)}>Add category</button>
      </div>

      <DataTable slug="category" columns={columns} rows={categories} />

      {open && (
        <AddCategory
          slug="category"
          columns={columns}
          setOpen={setOpen}
          onCategoryAdded={handleCategoryAdded}
        />
      )}
    </div>
  );
};

export default Category;
