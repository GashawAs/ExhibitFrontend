import { GridColDef, DataGrid, GridActionsCellItem } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { getPermissions, addPermission, updatePermission, deletePermission } from "../../services/PermissionService";
import { Dialog, DialogTitle, DialogContent, Button, Box, TextField } from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import notify from "../../components/notification/notify";

interface PermissionModel {
  id: number;
  description: string;
}

const Permission = () => {
  const [permissions, setPermissions] = useState<PermissionModel[]>([]);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newPermission, setNewPermission] = useState({
    description: ""
  });
  const [editingPermission, setEditingPermission] = useState<PermissionModel | null>(null);
  const [formErrors, setFormErrors] = useState({
    description: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await getPermissions();
      const permissionsData = (response as any).data?.data || (response as any).data || response;
      
      if (Array.isArray(permissionsData)) {
        setPermissions(permissionsData);
      } else {
        console.error("Unexpected data format:", permissionsData);
        setPermissions([]);
      }
    } catch (error) {
      console.error("Error fetching permissions:", error);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewPermission(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors.description) {
      setFormErrors(prev => ({
        ...prev,
        description: ""
      }));
    }
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditingPermission(prev => (prev ? {
      ...prev,
      [name]: value
    } : null));
  };

  const validateForm = (description: string) => {
    let valid = true;
    const newErrors = { description: "" };

    if (!description.trim()) {
      newErrors.description = "Description is required";
      valid = false;
    }

    setFormErrors(newErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(newPermission.description)) return;

    try {
      await addPermission(newPermission);
      fetchData();
      setOpen(false);
      setNewPermission({ description: "" });
      notify.success("Sucessfully Added permission")
    } catch (error) {
      console.error("Error adding permission:", error);
      notify.error("Error adding permission")
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPermission || !validateForm(editingPermission.description)) return;

    try {
      await updatePermission(editingPermission.id, editingPermission);
      fetchData();
      setEditOpen(false);
      setEditingPermission(null);
       notify.success("Successfully Updated")
    } catch (error) {
      console.error("Error updating permission:", error);
      notify.error("Error Updating permission")
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePermission(id);
      fetchData();
      notify.success("Successfully Deleted")
    } catch (error) {
      console.error("Error deleting permission:", error);
      notify.error("Error deleting permission")
    }
  };

  const handleEditClick = (permission: PermissionModel) => {
    setEditingPermission(permission);
    setEditOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80, editable: false },
    { field: 'description', headerName: 'Description', width: 200, editable: true },
    {
      field: 'actions',
      headerName: 'Actions',
      type: 'actions',
      width: 250,
      renderCell: (params) => [
        <GridActionsCellItem
          icon={<Edit />}
          label="Edit"          
          onClick={() => handleEditClick(params.row)}
          showInMenu
        />,
        <GridActionsCellItem
          icon={<Delete/>}
          label="Delete"
          onClick={() => handleDelete(params.row.id)}
          showInMenu
        />,
      ],
    },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#f5f5f5',
      minHeight: '100vh'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{
          margin: 0,
          color: '#333',
          fontSize: '24px',
          fontWeight: '600'
        }}>Permissions</h1>
        <Button
          variant="contained"
          onClick={() => setOpen(true)}
          style={{
            backgroundColor: '#4CAF50',
            color: 'white',
            textTransform: 'none',
            fontWeight: '600',
            padding: '8px 16px',
            borderRadius: '4px',
            boxShadow: 'none',
            ':hover': {              
              backgroundColor: '#388E3C'
            }
          }}
        >
          Add Permission
        </Button>
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        height: '500px'
      }}>
        <DataGrid
          rows={permissions}
          columns={columns}
          loading={loading}
          pageSizeOptions={[5, 10, 25]}
          // checkboxSelection
          disableEval
        //  disableRowSelectionOnClick
        //  disableColumnFilter

          getRowId={(row) => row.id}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f0f0f0',
              fontSize: '14px',
              fontWeight: '600',
              
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #f0f0f0',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#f9f9f9'
            }
          }}
        />
      </div>

      {/* Add Permission Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '8px',
            padding: '20px'
          }
        }}
      >
        <DialogTitle style={{
          fontSize: '20px',
          fontWeight: '600',
          padding: '0 0 16px 0',
          borderBottom: '1px solid #eee'
        }}>
          Add New Permission
        </DialogTitle>
        <DialogContent style={{ padding: '20px 0' }}>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              margin="normal"
              label="Description"
              name="description"
              value={newPermission.description}
              onChange={handleInputChange}
              error={Boolean(formErrors.description)}
              helperText={formErrors.description}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '4px'
                }
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <Button
                onClick={() => setOpen(false)}
                sx={{
                  mr: 2,
                  color: '#666',
                  textTransform: 'none',
                  fontWeight: '600',
                  ':hover': {
                    backgroundColor: '#f0f0f0'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                sx={{
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  textTransform: 'none',
                  fontWeight: '600',
                  ':hover': {
                    backgroundColor: '#388E3C'
                  }
                }}
              >
                Add Permission
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Edit Permission Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '8px',
            padding: '20px'
          }
        }}
      >
        <DialogTitle style={{
          fontSize: '20px',
          fontWeight: '600',
          padding: '0 0 16px 0',
          borderBottom: '1px solid #eee'
        }}>
          Edit Permission
        </DialogTitle>
        <DialogContent style={{ padding: '20px 0' }}>
          {editingPermission && (
            <Box component="form" onSubmit={handleEditSubmit} noValidate>
              <TextField
                fullWidth
                margin="normal"
                label="Description"
                name="description"
                value={editingPermission.description}
                onChange={handleEditInputChange}
                error={Boolean(formErrors.description)}
                helperText={formErrors.description}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '4px'
                  }
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  onClick={() => setEditOpen(false)}
                  sx={{
                    mr: 2,
                    color: '#666',
                    textTransform: 'none',
                    fontWeight: '600',
                    ':hover': {
                      backgroundColor: '#f0f0f0'
                    }
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: '600',
                    ':hover': {
                      backgroundColor: '#388E3C'
                    }
                  }}
                >
                  Save Changes
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Permission;