import { DataGrid, GridColDef } from "@mui/x-data-grid";
import "./dataTable.scss";
import { useState } from "react";
// import { deletecategory } from "../../services/CategoryService";
import Edit from "../edit/Edit";
import { deletecategory } from "../../services/CategoryService";



type Props = {
  columns: GridColDef[];
  rows: object[];
  slug: string;
};


const DataTableCategory = (props: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<object | null>(null);


  // const rowsWithNumbers = props.rows.map((row, index) => ({
  //   ...row,
  // }));
  
  
  const handleDelete = (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this category?");
    if (confirmDelete) 
        deletecategory(id);


            
      };

  const handleEditClick = (row: object) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
  };

  const handleSave = (updatedRow: object) => {
    // Here, you would typically make an API call to update the item
    console.log("Updated Row: ", updatedRow);
    setIsModalOpen(false); // Close modal after save
  };

  const actionColumn: GridColDef = {
    field: "action",
    headerName: "Action",
    width: 100,
    renderCell: (params) => {
      return (
        <div className="action">
          <div className="" onClick={() => handleEditClick(params.row)}>
            <img src="/view.svg" alt="Edit" />
          </div>
          <div className="delete" onClick={() => handleDelete(params.row.id)}>
            <img src="/delete.svg" alt="Delete" />
          </div>
        </div>
      );
    },
  };

  const columnsWithRowNumber: GridColDef[] = [
    
    ...props.columns,
  
    actionColumn,

  ];


  return (
    <div className="dataTable">
      {isModalOpen && selectedRow && (
        <Edit
          slug={props.slug}
          columns={props.columns}
          setOpen={setIsModalOpen}
          selectedRow={selectedRow}
          onSave={handleSave}
        />
      )}
      <DataGrid
        className="dataGrid"
        rows={props.rows}
        style={{ height: 600, width: '80%' }}
      // rows={props.rows}
     //   columns={[...props.columns, actionColumn]}
        // Use rows with numbers
        columns={columnsWithRowNumber}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10 },
          },
        }}
        checkboxSelection
        disableRowSelectionOnClick
        disableColumnFilter
        disableDensitySelector
        disableColumnSelector
      />
    </div>
  );
};

export default DataTableCategory;
