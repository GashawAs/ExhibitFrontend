import "./role.scss"
import { GridColDef} from "@mui/x-data-grid";


import { useEffect, useState } from "react";
// import { getAllRole } from "../../services/RoleServices";
import DataTable from "../../components/dataTable/DataTableRole";
import AddRole from "../../components/add/AddRole";
import { getAllRole } from "../../services/RoleService";


interface RoleModel { 
  id:number ;
  description:string;
  
  
} 

//const users: any [] =getAllUsers();

const columns: GridColDef<(typeof rows)[number]>[] = [
  {field: 'id', headerName: 'id',  width: 80 ,editable: false,},
  {field: 'description', headerName: 'description',  width: 130, editable: true,},
  {field: 'resourcename', headerName: 'resourceName',  width: 130, editable: true,},
  {field: 'privilegename', headerName: 'privilegeName',  width: 130, editable: true,},
];




const Role = () => {
  const [roles, setRoles] = useState<RoleModel[]>([]);
  const [open, setOpen] = useState(false);

  const fetchData = async () => {
    try {
      const fetchedRoles= await getAllRole();  // Fetch users data
      setRoles(fetchedRoles.data);  // Set the fetched data to state
    } catch (error) {
      console.error("Error fetching category:", error);
    }
  };
 
  const handleRoleAdded = () => {
    fetchData();  // Refresh the user list after adding a new user
  };

  useEffect(() => {
    fetchData();  // Call the fetch function
  }, []); 

  
  return (
    <div className="role">
      <div className="info">
        <h1>Roles</h1>
        <button onClick={()=>setOpen(true)}>Add Role</button>
      </div>

      <DataTable slug="role" columns={columns} rows={roles}/>

      {open && (
                <AddRole
                slug="role" 
                columns={columns} 
                setOpen={setOpen}
                onUserAdded={handleRoleAdded}
                />)}
    </div>
  )
}

export default Role