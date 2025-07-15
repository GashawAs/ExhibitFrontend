import React, { useState, useEffect } from "react";
import "./edit.scss";
import { GridColDef } from "@mui/x-data-grid";

type Props = {
  slug: string;
  columns: GridColDef[];
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedRow: object; 
  onSave: (updatedRow: object) => void;
};

const Edit = (props: Props) => {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    setFormData(props.selectedRow); // Populate form fields with selected row data
  }, [props.selectedRow]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData: any) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // // Send the updated data back to the parent via onSave
    // props.onSave(formData);
    console.log(formData)
  };

  return (
    <div className="edit">
      <div className="modal">
        <span className="close" onClick={() => props.setOpen(false)}>
          X
        </span>
        <h1>Edit {props.slug}</h1>
        <form onSubmit={handleSubmit}>
          {props.columns
            .filter((item) => item.field !== "id" && item.field !== "img")
            .map((column) => (
              <div className="item" key={column.field}>
                <label>{column.headerName}</label>
                <input
                  type="text"
                  name={column.field}
                  value={formData[column.field] || ""}
                  placeholder={column.headerName}
                  onChange={handleChange}
                />
              </div>
            ))}
          <button type="submit">Save</button>
        </form>
      </div>
    </div>
  );
};

export default Edit;
