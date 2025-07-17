



import axios from "axios";
export const BASE_URL = "http://localhost:9191/adminuser";

export interface Exhibit {
  id: string;
  registrationNumber: string;
  receiptNo: string;
  requestId: string;
  description: string;
  investigatorFName: string;
  investigatorMName: string;
  investigatorLName: string;
  receiverFName: string;
  receiverMName: string;
  receiverLName: string;
  exhibitDate: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChildExhibit {
  receivedAmount: number;
  id: string;
  childId: string;
  unit?: string;
  status: string;
  itemname?: string;
  returnId?: string;
  suspectFName?: string;
  suspectMName?: string;
  suspectLName?: string;
  catDesc?: string;
  description?: string;
  model?: string;
  returnAmount?: number;
  motorNumber?: string;
  chassisNumber?: string;
}

export interface ExhibitReturn {
  id: string;
  description: string;
  receivername: string;
  address: string;
  kebele: string;
  returntype: string;
  organizationname: string;
  deligationno: string;
  witness: string;
  phoneNo: string;
  returndate: string;
  profession: string;
  exhibitId: string;
  isdeligated: boolean;
  returnedby: string;
  returnedtype: string;
  status:string;
}

export interface ExhibitReturnChild {
  id: string;
  description: string;
  catDesc: string;
  itemname: string;  
  itemModel: string;
  returnAmount: number;
  recievedamount: number;
  motorNumber: string;
  chassisNumber: string;
  exhibitChildId: string;
  measurement: string;
  returnId: string;
}

// Get exhibit by ID
export const getExhibitById = async (
  exhibitId: string
): Promise<Exhibit | null> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(
      `${BASE_URL}/exhibits/${exhibitId}/exhibit`,{
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
    );
    return response.data.data || null;
  } catch (err: any) {
    throw new Error(err.response?.data?.message || "Error fetching exhibit");
  }
};

// Get all exhibits
export const getAllExhibits = async (): Promise<Exhibit[]> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(`${BASE_URL}/exhibits/all`,{
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    return response.data.data || [];
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Error fetching exhibits");
  }
};

// Get child exhibits by parent ID
export const getChildExhibitsByExhibitId = async (
  exhibitId: string
): Promise<ChildExhibit[]> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(
      `${BASE_URL}/exhibitChild/${exhibitId}/byexhibit`,{
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
    );
    return response.data.data || [];
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error fetching child exhibits"
    );
  }
};

// Create return exhibit (parent)
export const createReturnExhibit = async (
  returnData: Partial<ExhibitReturn>
): Promise<ExhibitReturn> => {
  try {
    const token =localStorage.getItem('token')
    console.log("Creating return exhibit with data:", returnData); // Log the data being sent
    const response: any = await axios.post(
      `${BASE_URL}/exhibitReturn/add?exhibitId=${returnData.exhibitId}`,
      returnData,{
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
    );
    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error creating return exhibit"
    );
  }
};

export const addChildReturnExhibit = async (
  returnId: string,
  childReturn: ChildExhibit
): Promise<ExhibitReturnChild> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.post<ExhibitReturnChild>(
      `${BASE_URL}/returnChild/addChild`,
      childReturn,
      {
        params: { ExhibitReturnId: returnId },
        headers: {
          'Authorization': `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error updating exhibit status"
    );
  }
};


// Get all return exhibits
export const getAllReturnExhibits = async (): Promise<ExhibitReturn[]> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(`${BASE_URL}/exhibitReturn/all`,{
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    return response.data.data || [];
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error fetching return exhibits"
    );
  }
};

// Get return exhibit by ID
export const getReturnExhibitById = async (
  id: string
): Promise<ExhibitReturn | null> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(`${BASE_URL}/exhibitReturn/${id}`,{
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error fetching return exhibit"
    );
  }
};

// Get child return exhibits by parent return ID
export const getChildReturnExhibitsByReturnId = async (
  returnId: string
): Promise<ExhibitReturnChild[]> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.get(
      `${BASE_URL}/exhibitReturn/${returnId}/children`,{
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
    );
    return response.data.data || [];
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error fetching child return exhibits"
    );
  }
};

export const getSumOfChildReturn = async (childId: string): Promise<string> => {
  try {
    const token =localStorage.getItem('token')
    const response = await axios.get<string>(
      `${BASE_URL}/returnChild/getSum?id=${childId}`,{
        headers: {
          'Authorization': `Bearer ${token}`,          
        }
      }
    );
    console.log("Get Sum Of Retrun Amount:", response.data.data);
    return response.data.data;
  } catch (error: any) {
    console.error("Error fetching child return sum:", error);
    return '';
  }
};
export const updateChildExhibitStatus: any = async (
  childId: string,
  status: string
): Promise<ChildExhibit> => {
  try {
    const token = localStorage.getItem('token');
    const response: any = await axios.put(
      `http://localhost:9191/adminuser/exhibitChild/${childId}/status?newStatus=${status}`,
      {}, // empty body
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error updating exhibit status"
    );
  }
};
// Update exhibit status
export const updateExhibitStatus: any = async (
  exhibitId: string,
  status: string
): Promise<Exhibit> => {
  try {
    const token =localStorage.getItem('token')
    const response: any = await axios.put(
      `${BASE_URL}/exhibits/${exhibitId}/status?newStatus=${status}`,
      {}, // empty body
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Error updating exhibit status"
    );
  }
};
