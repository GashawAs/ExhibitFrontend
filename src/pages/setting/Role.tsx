import { GridColDef, DataGrid, GridActionsCellItem } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { getAllRoles, createRole, updateRole, deleteRole, assignPermissionsToRole } from "../../services/RoleService";
import { getPermissions } from "../../services/PermissionService";
import { Dialog, DialogTitle, DialogContent, Button, Box, TextField } from "@mui/material";
import { Delete, Edit, Assignment } from "@mui/icons-material";
import notify from "../../components/notification/notify";

interface RoleModel {
  id: number;
  description: string;
}

interface Permission {
  id: number;
  description: string;
  isSelected?: boolean;
}

const Role = () => {
  const [roles, setRoles] = useState<RoleModel[]>([]);
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newRole, setNewRole] = useState({
    description: ""
  });
  const [editingRole, setEditingRole] = useState<RoleModel | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState({
    description: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await getAllRoles();
      setRoles(response as RoleModel[]);
    } catch (error) {
      console.error("Error fetching roles:", error);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await getPermissions();
      const permissionsData = (response as any).data?.data || (response as any).data || response;
      if (Array.isArray(permissionsData)) {
        setPermissions(permissionsData.map(p => ({ ...p, isSelected: false })));
      }
    } catch (error) {
      console.error("Error fetching permissions:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewRole(prev => ({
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
    setEditingRole(prev => (prev ? {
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
    if (!validateForm(newRole.description)) return;

    try {
      await createRole(newRole);
      fetchData();
      setOpen(false);
      setNewRole({ description: "" });
      notify.success("Successfully Added role");
    } catch (error) {
      console.error("Error adding role:", error);
      notify.error("Error adding role");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole || !validateForm(editingRole.description)) return;

    try {
      await updateRole(editingRole.id, editingRole);
      fetchData();
      setEditOpen(false);
      setEditingRole(null);
      notify.success("Successfully Updated");
    } catch (error) {
      console.error("Error updating role:", error);
      notify.error("Error updating role");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteRole(id);
      fetchData();
      notify.success("Successfully Deleted");
    } catch (error) {
      console.error("Error deleting role:", error);
      notify.error("Error deleting role");
    }
  };

  const handleEditClick = (role: RoleModel) => {
    setEditingRole(role);
    setEditOpen(true);
  };

  const handleAssignClick = async (role: RoleModel) => {
    setSelectedRoleId(role.id);
    await fetchPermissions();
    setAssignModalOpen(true);
  };

  const handlePermissionChange = (permissionId: number, checked: boolean) => {
    setPermissions(permissions.map(permission => {
      if (permission.id === permissionId) {
        return { ...permission, isSelected: checked };
      }
      return permission;
    }));
  };

  const handleSavePermissions = async () => {
    if (!selectedRoleId) return;

    try {
      const selectedPermissions = permissions
        .filter(p => p.isSelected)
        .map(p => p.description);

      await assignPermissionsToRole(selectedRoleId, selectedPermissions);
      setAssignModalOpen(false);
      // notify.success("Permissions assigned successfully");
    } catch (error) {
      console.error("Error assigning permissions");
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80, editable: false },
    { field: 'description', headerName: 'Description', width: 200, editable: true },
    {
      field: 'actions',
      headerName: 'Actions',
      type: 'actions',
      width: 400,
      renderCell: (params) => [
        <GridActionsCellItem
          icon={<Edit />}
          label="Edit"
          onClick={() => handleEditClick(params.row)}
          showInMenu
        />,
        <GridActionsCellItem
          icon={<Delete />}
          label="Delete"
          onClick={() => handleDelete(params.row.id)}
          showInMenu
        />,
        <GridActionsCellItem
          icon={<Assignment />}
          label="Assign Permissions"
          onClick={() => handleAssignClick(params.row)}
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
        }}>Roles</h1>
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
            boxShadow: 'none'
          }}
        >
          Add Role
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
          rows={roles}
          columns={columns}
          loading={loading}
          pageSizeOptions={[5, 10, 25]}
          disableEval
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

      {/* Add Role Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Role</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="description"
              label="Description"
              name="description"
              value={newRole.description}
              onChange={handleInputChange}
              error={Boolean(formErrors.description)}
              helperText={formErrors.description}
            />
              <Button
                onClick={() => setOpen(false)}
                sx={{
                  mr: 2,
                  color: '#6c757d',
                  '&:hover': {
                    backgroundColor: '#f8f9fa'
                  }
                }}
              >
                Cancel
              </Button>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Add Role
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Role</DialogTitle>
        <DialogContent>
          {editingRole && (
            <Box component="form" onSubmit={handleEditSubmit} noValidate sx={{ mt: 1 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="description"
                label="Description"
                name="description"
                value={editingRole.description}
                onChange={handleEditInputChange}
                error={Boolean(formErrors.description)}
                helperText={formErrors.description}
              />
              <Box sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mt: 3,
              pt: 2,
              borderTop: '1px solid #e9ecef'
            }}>
                <Button
                onClick={() => setEditOpen(false)}
                sx={{
                  mr: 2,
                  color: '#6c757d',
                  '&:hover': {
                    backgroundColor: '#f8f9fa'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                 sx={{
                  backgroundColor: '#4CAF50',
                  width:150,
                  height:40,
                  '&:hover': {
                    backgroundColor: '#388E3C'
                  }}}
              >
                Save Changes
              </Button>
            </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign Permissions Dialog */}
      <Dialog
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          style: {
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            maxHeight: '80vh'
          }
        }}
      >
        <DialogTitle sx={{
          backgroundColor: '#f8f9fa',
          borderBottom: '1px solid #e9ecef',
          color: '#2c3e50',
          fontSize: '1.25rem',
          fontWeight: 600
        }}>
          Assign Permissions
        </DialogTitle>
        <DialogContent sx={{
          padding: '24px',
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            width: '8px'
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '4px'
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '4px',
            '&:hover': {
              background: '#555'
            }
          }
        }}>
          <Box sx={{ mt: 2 }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              maxHeight: '60vh',
              overflowY: 'auto',
              padding: '8px'
            }}>
              {permissions.map((permission) => (
                <div key={permission.id} style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  backgroundColor: permission.isSelected ? '#e3f2fd' : '#f8f9fa',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  border: '1px solid #e0e0e0',
                  ':hover': {
                    backgroundColor: '#e3f2fd',
                    borderColor: '#90caf9'
                  }
                }}>
                  <input
                    type="checkbox"
                    checked={permission.isSelected}
                    onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                    style={{
                      marginRight: '12px',
                      cursor: 'pointer',
                      width: '18px',
                      height: '18px'
                    }}
                  />
                  <span style={{
                    color: '#2c3e50',
                    fontSize: '0.95rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>{permission.description}</span>
                </div>
              ))}
            </div>
            <Box sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mt: 3,
              pt: 2,
              borderTop: '1px solid #e9ecef'
            }}>
              <Button
                onClick={() => setAssignModalOpen(false)}
                sx={{
                  mr: 2,
                  color: '#6c757d',
                  '&:hover': {
                    backgroundColor: '#f8f9fa'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSavePermissions}
                sx={{
                  backgroundColor: '#4CAF50',
                  '&:hover': {
                    backgroundColor: '#388E3C'
                  }
                }}
              >
                Save Permissions
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Role;