import axios from "axios";
const API_URL = "http://localhost:9191/adminuser/trustReturn";
export interface TrustReturn {
  id: string;
  receiverFirstName: string;
  receiverLastName: string;
  registrationNumber: string;
  returnedDate: string;
  itemName: string;
  itemId: string;
  itemAmount: string;
  trustExhibitId: string;
  status: string;
  description: string;
}
export interface TrustExhibit {
  id: string;
  ownerFname: string;
  ownerLname: string;
  registrationNumber: string;
  registeredDate: string;
  itemName: string;
  itemId: string;
  itemAmount: string;
  status: string;
  description: string;
  investigationOffice: string;
}
export const getAllTrustReturns = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(`${API_URL}/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};
export const getAllTrustExhibit = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(`${API_URL}/allReturnTrust`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};
export const getAllTrustReturn = async () => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get(`${API_URL}/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    console.error("Error fetching exhibit requests:", error);
    throw error;
  }
};
export const addTrustReturn = async (
  trustExhibitId: string,
  trustReturn: TrustReturn
) => {
  const token = localStorage.getItem("token");
  const response = await fetch(
    `${API_URL}/add?trustExhibitId=${trustExhibitId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(trustReturn), // Send the trustReturn object
    }
  );

  if (!response.ok) {
    const errorText = await response.text(); // Get the error message from the response
    console.error("Error response:", errorText);
    throw new Error("Failed to add trust return");
  }
  return await response.json();
};
export const getTrustReturnByTrustExhibitId = async (
  trustExhibitId: string
): Promise<TrustReturn | null> => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.get<TrustReturn>(
      `${API_URL}/trusts/${trustExhibitId}/trusts`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data || null;
  } catch (error) {
    console.error("Error fetching exhibit by request ID:", error);
    throw error;
  }
};
// Update an exhibit request
export const updateTrustExhibit = async (
  id: string,
  requestData: TrustReturn
) => {
  try {
    const token = localStorage.getItem("token");
    const response = await axios.put(`${API_URL}/${id}/update`, requestData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    console.error("Error updating exhibit request:", error);
    throw error;
  }
};
export const updateStatus = async (id: string, newStatus: string) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_URL}/${id}/status?newStatus=${newStatus}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) throw new Error("Failed to update status");

    const updatedTrust = await response.json();
    console.log("Status updated successfully:", updatedTrust);
  } catch (error) {
    console.error("Error updating status:", error);
  }
};
// Delete an exhibit request
export const deleteReturn = async (id: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this user?"
  );
  if (!confirmed) {
    window.location.reload();
    return false;
  }
  try {
    const token = localStorage.getItem("token");
    await axios.delete(`${API_URL}/${id}/delete`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    // window.location.reload(); // Reload the page
    return true;
  } catch (error) {
    console.error("Error deleting exhibit request:", error);
    throw error;
  }
};
