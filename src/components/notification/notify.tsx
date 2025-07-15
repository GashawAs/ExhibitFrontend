// import { toast } from "react-toastify";


// const notify = {
//   success: (message: string) => toast.success(message),
//   error: (message: string) => toast.error(message),
//   info: (message: string) => toast.info(message),
//   warning: (message: string) => toast.warning(message),
//   loading: (message: string) => toast.loading(message),
  
// };

// export default notify;
import { toast } from "react-toastify";

const notify = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  info: (message: string) => toast.info(message),
  warning: (message: string) => toast.warning(message),
  loading: (message: string, promise: Promise<any>) => 
    toast.promise(promise, {
      pending: message,
      success: "Request completed successfully!",
      error: "Error processing request."
    })
};

export default notify;
