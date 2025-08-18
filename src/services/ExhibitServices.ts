import axios from "axios";
import notify from "../components/notification/notify";

const API_URL = "http://localhost:9191/adminuser";

export interface ChildExhibit {
  exhibitId: string;
  suspectFName: string;
  suspectMName: string;
  suspectLName: string;
  itemname: string;
  description: string;
  catDesc: string;
  model: string;
  receivedAmount: number;
  motorNumber: string;
  chassisNumber: string;
  unit: string;
  status: string;  
  id?: string; // Auto-generated ID
}
export interface exhibitRequestModel {  
  id: String;
  dailyRef: String;
  description: String;
}

export interface catgoryModel {
  id: String;
  description: String;
}

export interface requestExhibit {
  description: String;
  dailyRef: String;
  requestDate: Date;
  InvestigationOffice: String;
  cr: String;
  status: String;
}
export interface Exhibits {
  id: string;
  description: string;
  requestId: string;
  registrationNumber: string;
  investigatorFName: string;
  investigatorMName: string;
  investigatorLName: string;
  receiverFName: string;
  receiverMName: string;
  receiverLName: string;
  receiptNo: string;
  exhibitDate: string;
  status: string;
}

export const getAllExhibits = async (): Promise<Exhibits[]> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

console.log("token",token)
console.log("Role:",role)
    // Return early if not admin
    if (role !== "ADMIN" || !token) {
      const errorMessage = "Only Admin can access this page pls!!!";
      notify.error(errorMessage); // Show notification first
    }
    const response: any = await axios.get(`${API_URL}/exhibits/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    return response.data.data || [];
  } catch (error) {
    console.error("Error fetching exhibits:", error);
    return [];
  }
};

export const getExhibitById = async (id: string) => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (role !== "ADMIN" || !token) {
      const errorMessage = "Only Admin can access this page pls!!!";
      notify.error(errorMessage); // Show notification first
    }
    const response = await fetch(`${API_URL}/exhibits/exhibit?id=${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching exhibit by ID:", error);
    throw error;
  }
};

export const getChildExhibitsByExhibitId = async (
  exhibitId: string
): Promise<ChildExhibit[]> => {
  try {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (role !== "ADMIN" || !token) {
      const errorMessage = "Only Admin can access this page pls!!!";
      notify.error(errorMessage); // Show notification first
    }
    const response: any = await axios.get(
      `${API_URL}/exhibitChild/${exhibitId}/byexhibit`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data.data || [];
  } catch (error) {
    console.error(
      `Error fetching child exhibits for parent ID ${exhibitId}:`,
      error
    );
    return [];
  }
};
