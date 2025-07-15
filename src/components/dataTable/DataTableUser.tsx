import {
    DataGrid,
    GridColDef,
    GridToolbar,
  } from "@mui/x-data-grid";
  import { Button } from "@mui/material";
  import DetailIcon from "@mui/icons-material/Edit";
  import DeleteIcon from "@mui/icons-material/Delete";
  import "./dataTable.scss";
  import { Link } from "react-router-dom";
  
  type Props = {
    columns: GridColDef[];
    rows: object[];
    slug: string;
    onDelete: (id: string) => void;
    onEdit: (data: object) => void;
  };
  
  const DataTableUser = ({ columns, rows, onDelete, onEdit }: Props) => {
    const actionColumn: GridColDef = {
      field: "actions",
      headerName: "Actions",
      width: 100,
      renderCell: (params) => (
        <div className="action">
          {/* Link for user details page */}
          <Link to={`/profile/${params.row.id}`} style={{
            minWidth: "30px",
            padding: "3px",
          }}>
            <DetailIcon />
          </Link>
  
          {/* Delete button */}
          <Button
            color="error"
            sx={{
              minWidth: "30px",
              padding: "3px",
            }}
            onClick={() => onDelete(params.row.id)}
          >
            <DeleteIcon />
          </Button>
        </div>
      ),
    };
  
    return (
      <div className="dataTable">
        <DataGrid
          className="dataGrid"
          rows={rows}
          columns={[...columns, actionColumn]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 10,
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
      </div>
    );
  };
  
  export default DataTableUser;
  


// import {
//     DataGrid,
//     GridColDef,
//     GridToolbar,
//   } from "@mui/x-data-grid";
//   import { Button } from "@mui/material";
//   import EditIcon from "@mui/icons-material/Edit";
//   import DeleteIcon from "@mui/icons-material/Delete";
//   import "./dataTable.scss";
//   import { Link } from "react-router-dom";
  
//   type Props = {
//     columns: GridColDef[];
//     rows: object[];
//     slug: string;
//     onDelete: (id: string) => void;
//     onEdit: (data: object) => void;
//   };
  
//   const DataTableUser = ({ columns, rows, onDelete, onEdit }: Props) => {
//     const actionColumn: GridColDef = {
//       field: "actions",
//       headerName: "Actions",
//       width: 100,
//       renderCell: (params) => (
//         <div className="action">
//           {/* <Button
//             // variant="outlined"
//             color="primary"
//             sx={{
//               minWidth: "30px", // Reduce button width
//               // height: "30px",   // Reduce button height
//               // border: "1px solid #2196F3",
//               padding: "3px", 
//             }}
//             onClick={() => onEdit(params.row)}
//           >
//             <EditIcon />
//           </Button> */}
//           <Link to ={`/profile`}  sx={{
//               minWidth: "30px", // Reduce button width
//               // height: "30px",   // Reduce button height
//               // border: "1px solid #2196F3",
//               padding: "3px", 
//             }} ><EditIcon /> </Link>
//           <Button
//             // variant="outlined"
//             color="error"
//             sx={{
//               minWidth: "30px",
//               // border: "1px solid #D32F2F", // Red border
//               padding: "3px", // Reduce padding inside button
//             }}
//             onClick={() => onDelete(params.row.id)}
//           >
//             <DeleteIcon />
//           </Button>
//         </div>
//       ),
//     };
  
//     return (
//       <div className="dataTable">
//         <DataGrid
//           className="dataGrid"
//           rows={rows}
//           columns={[...columns, actionColumn]}
//           initialState={{
//             pagination: {
//               paginationModel: {
//                 pageSize: 10,
//               },
//             },
//           }}
//           slots={{ toolbar: GridToolbar }}
//           slotProps={{
//             toolbar: {
//               showQuickFilter: true,
//               quickFilterProps: { debounceMs: 500 },
//             },
//           }}
//           pageSizeOptions={[5, 10]}
//           disableRowSelectionOnClick
//           disableColumnFilter
//           disableDensitySelector
//           disableColumnSelector
//         />
//       </div>
//     );
//   };
  
//   export default DataTableUser;
  

  