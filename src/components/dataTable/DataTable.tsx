import { useState } from "react";
import { DataGrid, GridColDef, GridToolbar } from "@mui/x-data-grid";
import { Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ExhibitRequest } from "../../services/RequestServices";
import "./dataTable.scss";
import { Update } from "@mui/icons-material";
import notify from "../notification/notify";
import DeleteModal from "../notification/DeleteModal";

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

  const actionColumn: GridColDef = {
    field: "actions",
    headerName: "Actions",
    width: 150,
    renderCell: (params) => (
      <>
        <Button
          onClick={() => onEdit(params.row)}
          variant="contained"
          style={{
            background: "#12314d",
            color: "#e8cd89",
          }}
          color="success"
          size="small"
        >
          <Update />
        </Button>

        <Button
          onClick={() => setDeleteId(params.row.id)}
          variant="contained"
          color="error"
          size="small"
          style={{
            background: "none",
          }}
        >
          <DeleteIcon color="error" />
        </Button>
      </>
    ),
  };

  return (
    <div>
      <DataGrid
        className="dataTable"
        sx={{ background: "white" }}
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
