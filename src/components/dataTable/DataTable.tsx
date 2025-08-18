import { useState } from "react";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import { Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ExhibitRequest } from "../../services/RequestServices";
import "./dataTable.scss";
// import { Edit, Update } from "@mui/icons-material";
import notify from "../notification/notify";
import DeleteModal from "../notification/DeleteModal";
import { Delete, Edit,  } from "@mui/icons-material";

type Props = {
  columns: GridColDef[];
  rows: object[];
  onDelete: (id: string) => void;
  // onEdit: (request: ExhibitRequest | ExhibitTrust) => void;
  onEdit: (request: ExhibitRequest) => void;
};

const DataTable = ({ columns, rows, onDelete, onEdit }: Props) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDeleteConfirm = () => {
    if (deleteId) {
      onDelete(deleteId);
      notify.success("Item deleted successfully!");
      setDeleteId(null);
    }
  };

  // const actionColumn: GridColDef = {
  //   field: "actions",
  //   headerName: "Actions",
  //   width: 150,
  //   renderCell: (params) => (
      
  //     <span>
  //       <Button
  //         onClick={() => onEdit(params.row)}
  //         variant="contained"
  //         style={{
  //           padding: "4px 8px",
  //           borderRadius: "12px",
  //           fontSize: "0.5rem",
  //           background: "#12314d",
  //           color: "#e8cd89",
  //         }}
  //         color="success"
  //         size="small"
  //       >
  //         <Update />
  //       </Button>

  //       <Button
  //         onClick={() => setDeleteId(params.row.id)}
  //         variant="contained"
  //         color="error"
  //         size="small"
  //         style={{
  //           padding: "4px 8px",
  //           borderRadius: "12px",
  //           fontSize: "0.75rem",
  //           background: "none",
  //         }}
  //       >
  //         <DeleteIcon color="error" />
  //       </Button>
  //     </span>
  //   ),
  // };

  const actionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  width: 120, // Reduced from 150 to fit smaller buttons
  renderCell: (params) => (
    <span>
      <Button
        onClick={() => onEdit(params.row)}
        variant="contained"
        // icon={<Edit />}
        style={{
          padding: "2px 4px",
          minWidth: "40px",
          borderRadius: "4px",
          fontSize: "0.7rem",
          background: "#12314d",
          color: "#e8cd89",
        }}
        color="success"
        size="small"
      >
        <Edit style={{ fontSize: "1rem" }} />
        {/* <Update style={{ fontSize: "1rem" }} /> */}
      </Button>

      <Button
        onClick={() => setDeleteId(params.row.id)}
        variant="contained"
        color="error"
        size="small"
        style={{
          padding: "2px 4px",
          minWidth: "40px",
          borderRadius: "4px",
          fontSize: "0.7rem",
          background: "none",
        }}
      >
        <Delete style={{ fontSize: "1.2rem" }} color="error" />
      </Button>
    </span>
  ),
};
  return (
    <div>
      <DataGrid
        className="dataTable"
        rows={rows}
        columns={[...columns, actionColumn]}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 5,
            },
          },
        }}
        slots={{ toolbar: GridToolbar }}
        slotProps={{
          toolbar: {
            showQuickFilter: true,
            quickFilterProps: { debounceMs: 500 },
          },
        }}
        pageSizeOptions={[5, 10]}
        disableRowSelectionOnClick
        disableColumnFilter
        disableDensitySelector
        disableColumnSelector

         sx={{         
              fontFamily: "'Inter', sans-serif",
              "& .MuiDataGrid-columnHeaders": { 
                fontSize:"14px" ,             
                fontWeight: 600,
              },
              "& .MuiDataGrid-cell": {
                border: "none",
                padding: "12px 16px",
                fontSize: "0.875rem",
                color: "#475569",
                "&:focus": { outline: "none" },
              },
              "& .MuiDataGrid-iconButtonContainer": {
                display: "none",
              },
              "& .MuiDataGrid-columnSeparator": {
                display: "none",
              },
            }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default DataTable;
