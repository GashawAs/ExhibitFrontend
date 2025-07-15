







 
  
  // export interface ExhibitChildAudit {
  //   exhibitchild_id_new: number;
  //   chassis_number_new: string;
  //   description_new: string;
  //   model_new: string;
  //   motor_number_new: string;
  //   received_amount_new: number;
  //   status_new: string;
  //   suspectfname_new: string;
  //   suspectlname_new: string;
  //   suspectmname_new: string;
  //   unit_new: string;
  //   category_id_new: number;
  //   exhibit_id_new: number;
  //   // Old values
  //   exhibitchild_id_old: number;
  //   chassis_number_old: string;
  //   description_old: string;
  //   model_old: string;
  //   motor_number_old: string;
  //   received_amount_old: number;
  //   status_old: string;
  //   suspectfname_old: string;
  //   suspectlname_old: string;
  //   suspectmname_old: string;
  //   unit_old: string;
  //   category_id_old: number;
  //   exhibit_id_old: number;
  //   currentuser: string;
  //   machinename: string;
  //   action: string;
  //   actiondate: string;
  // }
  
  export interface RequestAudit  {
    requestid_new: number;
    cr_new: string;
    daily_ref_new: string;
    description_new: string;
    investigation_office_new: string;
    request_date_new: Date;
    status_new: string;
    // Old values
    requestid_old: number;
    cr_old: string;
    daily_ref_old: string;
    description_old: string;
    investigation_office_old: string;
    request_date_old: Date;
    status_old: string;
    currentuser: string;
    machinename: string;
    action: string;
    actiondate: string;
  }
  


  // export const getAuditorExhibitById = async (id: string): Promise<ExhibitAudit | null> => {
  //   try {
  //     const response: any = await axios.get(`${API_URL}/auditExhibit/exhibit/${id}`);
  //     console.error('data fetching audit by audit ID:', response.data.data);
  //     return response.data.data;      
  //   } catch (error) {
  //     console.error('Error fetching exhibit by request ID:', error);
  //     throw error;
  //   }
  // };