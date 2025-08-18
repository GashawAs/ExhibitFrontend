
import { useEffect, useState } from "react";
import Footer from "./components/footer/Footer";
import Navbar from "./components/navbar/Navbar";
import Menu from "./components/menu/Menu";
import Login from "./security/auth/Login";
import Home from "./pages/home/Home";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/global.scss";
import { createBrowserRouter, RouterProvider, Outlet, Navigate, useNavigate } from "react-router-dom";
import RequestList from "./pages/request exhibit/RequestList";
import Role from "./pages/setting/Role";
// import InactiveUserList from "./pages/user/InactiveUserList";
import RegistrationPage from "./security/auth/RegistrationPage";
import UserService from "./security/service/UserService";
import Exhibit from "./pages/exhibit/Exhibit";
import AuditReturnChild from "./pages/audit/AuditReturnChild";
import AuditReturnChildDetail from "./pages/audit/AuditReturnChildDetail";
import AuditTrustReturn from "./pages/audit/AuditTrustReturn";
import AuditTrustReturnDetail from "./pages/audit/AuditTrustReturnDetail";
import Item from "./pages/item/Item";
import AuditExhibit from "./pages/audit/AuditExhibit";
import AuditExhibitChild from "./pages/audit/AuditExhibitChild";
import AuditExhibitChildDetail from "./pages/audit/AuditExhibitChildDetail ";
import AuditExhibitDetail from "./pages/audit/AuditExhibitDetail";
import AuditRequest from "./pages/audit/AuditRequest";
import AuditRequestDetail from "./pages/audit/AuditRequestDetail ";
import AuditReturn from "./pages/audit/AuditReturn";
import AuditReturnDetail from "./pages/audit/AuditReturnDetail ";
import AuditTrust from "./pages/audit/AuditTrust";
import AuditTrustDetail from "./pages/audit/AuditTrustDetail";
import ExhibitReturnList from "./pages/exhibit return/ExhibitReturnList";
import ExhibitReturnsGovernment from "./pages/exhibit return/ExhibitReturnsGovernment";
import ExhibitReturnsPrivate from "./pages/exhibit return/ExhibitReturnsPrivate";
import ExhibitDetail from "./pages/exhibit/ExhibitDetail";
import ExhibitList from "./pages/exhibit/ExhibitList";
import ExhibitRequests from "./pages/request exhibit/ExhibitRequests";
import Address from "./pages/setting/Address";
import Trust from "./pages/trust exhibit/Trust";
import TrustList from "./pages/trust exhibit/TrustList";
import TrustReturn from "./pages/trust exhibit/TrustReturn";
import TrustReturnList from "./pages/trust exhibit/TrustReturnList";
import TrustReturns from "./pages/trust exhibit/TrustReturns";
import Request from "./pages/request exhibit/Request";
import ProfilePage from "./security/userspage/ProfilePage";
import UserList from "./security/userspage/UserList";
import UpdateUser from "./security/userspage/UpdateUser";
import Category from "./pages/category/Category";
import RetrurnList from "./pages/exhibit return/ReturnList";
import ExhibitReturnDetail from "./pages/exhibit return/ExhibitReturnDetail";
import TrustReturnReports from "./pages/reports/TrustReturnReports";
import ExhibitReports from "./pages/reports/ExhibitReports";
import ExhibitRequestReports from "./pages/reports/ExhibitRequestReports";
import ExhibitReturnReports from "./pages/reports/ExhibitReturnReports";
import TrustReports from "./pages/reports/TrustReports";
import Permission from "./pages/setting/Permission";

const ProtectedRoute = ({ children, requiredRoles = [] }: { children: JSX.Element, requiredRoles?: string[] }) => {
  const isAuthenticated = UserService.isAuthenticated();
  const userRole = localStorage.getItem('role') || '';
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
      navigate('/unauthorized');
    }
  }, [isAuthenticated, userRole, navigate, requiredRoles]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

const PublicRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = UserService.isAuthenticated();
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await UserService.getMyProfile(token);
        } catch (error) {
          UserService.logout();
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const Layout = () => {
    if (!UserService.isAuthenticated()) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="main">
        <Navbar />
        <ToastContainer position="top-center" autoClose={2000} />
        <div className="container">
          <div className="menuContainer">
            <Menu />
          </div>
          <div className="contentContainer">
            <Outlet />
          </div>
        </div>
        <Footer />
      </div>
    );
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          path: "/",
          element: <ProtectedRoute><Home /></ProtectedRoute>,
        },      

        // {
        //   path: "/inactiveUsers",
        //   element: <ProtectedRoute requiredRoles={['ADMIN']}><InactiveUserList /></ProtectedRoute>,
        // },

        { 
          path: "/allrequest", 
          element: <ProtectedRoute><RequestList /></ProtectedRoute> 
        },
        {
          path: "/exhibit-registration",
          element: <ProtectedRoute><Exhibit /></ProtectedRoute>,
        },
        // {
        //   path: "/exhibit-audit",
        //   element: <ProtectedRoute><AuditExhibitView /></ProtectedRoute>,
        // },
        {
          path: "/request",
          element: <ProtectedRoute><Request /></ProtectedRoute>,
        },
        {
          path: "/exhibit",
          element: <ProtectedRoute><ExhibitRequests /></ProtectedRoute>,
        },
        {
          path: "/allexhibit",
          element: <ProtectedRoute><ExhibitList /></ProtectedRoute>,
        },
        {
          path: "/exhibits/:id",
          element: <ProtectedRoute><ExhibitDetail /></ProtectedRoute>,
        },      
        {
          path: "/return",
          element: <ProtectedRoute><ExhibitReturnList /></ProtectedRoute>,
        },
         {
          path: "/return-detail/:id",
          element:<ProtectedRoute><ExhibitReturnDetail /></ProtectedRoute>,
        }, 
        {
          path: "/all-exhibit-return",
          element: <ProtectedRoute><RetrurnList/></ProtectedRoute>,
        },
        {
          path: "/private-return",
          element: <ProtectedRoute><ExhibitReturnsPrivate /></ProtectedRoute>,
        },
        {
          path: "/government-return",
          element: <ProtectedRoute><ExhibitReturnsGovernment /></ProtectedRoute>,
        },
        {
          path: "/trustreturn",
          element: <ProtectedRoute><TrustReturn /></ProtectedRoute>,
        },
        {
          path: "/alltrustreturn",
          element: <ProtectedRoute><TrustReturnList /></ProtectedRoute>,
        },
        {
          path: "/trust",
          element: <ProtectedRoute><Trust /></ProtectedRoute>,
        },
        {
          path: "/return-registration",
          element: <ProtectedRoute><TrustReturns /></ProtectedRoute>,
        },
        {
          path: "/allTrust",
          element: <ProtectedRoute><TrustList /></ProtectedRoute>,
        },
        {
          path: "/auditrequest",
          element: <ProtectedRoute><AuditRequest /></ProtectedRoute>,
        },
        {
          path: "/audittrust",
          element: <ProtectedRoute><AuditTrust /></ProtectedRoute>,
        },
        {
          path: "/auditreturn",
          element: <ProtectedRoute><AuditReturn /></ProtectedRoute>,
        },
        {
          path: "/auditexhibit",
          element: <ProtectedRoute><AuditExhibit /></ProtectedRoute>,
        },
        {
          path: "/role",
          element: <ProtectedRoute requiredRoles={['ADMIN']}><Role /></ProtectedRoute>,
        },
        {
          path: "/category",
          element: <ProtectedRoute><Category /></ProtectedRoute>,
        },
        {
          path: "/address",
          element: <ProtectedRoute><Address onAddressChange={() => {}} /></ProtectedRoute>,
        },
        {
          path: "/audit-exhibit-detail/:id",
          element: <ProtectedRoute><AuditExhibitDetail /></ProtectedRoute>,
        },
        {
          path: "/audit-request-detail/:id",
          element: <ProtectedRoute><AuditRequestDetail /></ProtectedRoute>,
        },
        {
          path: "/audit-trust-detail/:id",
          element: <ProtectedRoute><AuditTrustDetail /></ProtectedRoute>,
        },
        {
          path: "/audit-retun-detail/:id",
          element: <ProtectedRoute><AuditReturnDetail /></ProtectedRoute>,
        },
        {
          path: "/auditexhibitchild",
          element: <ProtectedRoute><AuditExhibitChild /></ProtectedRoute>,
        },
        {
          path: "/audit-exhibit-child-detail/:id",
          element: <ProtectedRoute><AuditExhibitChildDetail /></ProtectedRoute>,
        },
        {
          path: "/auditreturnchild",
          element: <ProtectedRoute><AuditReturnChild /></ProtectedRoute>,
        },
        {
          path: "/audit-return-child-detail/:id",
          element: <ProtectedRoute><AuditReturnChildDetail /></ProtectedRoute>,
        },
        {
          path: "/audittrustreturn",
          element: <ProtectedRoute><AuditTrustReturn /></ProtectedRoute>,
        },
        {
          path: "/audit-trust-return-detail/:id",
          element: <ProtectedRoute><AuditTrustReturnDetail /></ProtectedRoute>,
        },
        {
          path: "/item-registration",
          element: <ProtectedRoute><Item /></ProtectedRoute>,
        },
         {
      path: "/profile",
      element: <ProfilePage />
    },
    {
      path: "/update-user/:id",
      element: <UpdateUser />
    },
        {
          path: "/alluser",
          element: <ProtectedRoute><UserList/></ProtectedRoute>,
        },
         {
      path: "/register",
      element: <RegistrationPage />,
    },



    //  Report New
    /////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // {
    //       path: "/report-exhibit234",
    //       element: <ProtectedRoute><ExhibitReport2 /></ProtectedRoute>,
    //     },

        {
          path: "/report-exhibit",
          element: <ProtectedRoute><ExhibitReports /></ProtectedRoute>,
        },
        {
          path: "/report-return",
          element: <ProtectedRoute><ExhibitReturnReports /></ProtectedRoute>,
        },
        {
          path: "/report-request",
          element: <ProtectedRoute><ExhibitRequestReports /></ProtectedRoute>,
        },
         {
          path: "/report-trust",
          element: <ProtectedRoute><TrustReports /></ProtectedRoute>,
        },
        {
      path: "/permission",
      element: <ProtectedRoute><Permission /></ProtectedRoute>,
    }, 
         {
          path: "/report-trust-return",
          element: <ProtectedRoute><TrustReturnReports /></ProtectedRoute>,
        },
        //////////////////////////////////////////////////////////////////////////////////////
      ],
    },
    {
      path: "/login",
      element: <PublicRoute><Login /></PublicRoute>,
    },  
                
    {
      path: "/unauthorized",
      element: <div>You don't have permission to access this page</div>,
    },
  ]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return <RouterProvider router={router} />;
}

export default App;


// import { useEffect, useState } from "react";
// import Footer from "./components/footer/Footer";
// import Navbar from "./components/navbar/Navbar";
// import Menu from "./components/menu/Menu";
// import Login from "./security/auth/Login";
// import Home from "./pages/home/Home";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import "./styles/global.scss";
// import { createBrowserRouter, RouterProvider, Outlet, Navigate, useNavigate } from "react-router-dom";
// import RequestList from "./pages/request exhibit/RequestList";
// import Role from "./pages/setting/Role";
// // import InactiveUserList from "./pages/user/InactiveUserList";
// import RegistrationPage from "./security/auth/RegistrationPage";
// import UserService from "./security/service/UserService";
// import Exhibit from "./pages/exhibit/Exhibit";
// import AuditReturnChild from "./pages/audit/AuditReturnChild";
// import AuditReturnChildDetail from "./pages/audit/AuditReturnChildDetail";
// import AuditTrustReturn from "./pages/audit/AuditTrustReturn";
// import AuditTrustReturnDetail from "./pages/audit/AuditTrustReturnDetail";
// import Item from "./pages/item/Item";
// import AuditExhibit from "./pages/audit/AuditExhibit";
// import AuditExhibitChild from "./pages/audit/AuditExhibitChild";
// import AuditExhibitChildDetail from "./pages/audit/AuditExhibitChildDetail ";
// import AuditExhibitDetail from "./pages/audit/AuditExhibitDetail";
// import AuditRequest from "./pages/audit/AuditRequest";
// import AuditRequestDetail from "./pages/audit/AuditRequestDetail ";
// import AuditReturn from "./pages/audit/AuditReturn";
// import AuditReturnDetail from "./pages/audit/AuditReturnDetail ";
// import AuditTrust from "./pages/audit/AuditTrust";
// import AuditTrustDetail from "./pages/audit/AuditTrustDetail";
// import ExhibitReturnList from "./pages/exhibit return/ExhibitReturnList";
// import ExhibitReturnsGovernment from "./pages/exhibit return/ExhibitReturnsGovernment";
// import ExhibitReturnsPrivate from "./pages/exhibit return/ExhibitReturnsPrivate";
// import ExhibitDetail from "./pages/exhibit/ExhibitDetail";
// import ExhibitList from "./pages/exhibit/ExhibitList";
// import ExhibitRequests from "./pages/request exhibit/ExhibitRequests";
// import Address from "./pages/setting/Address";
// import Trust from "./pages/trust exhibit/Trust";
// import TrustList from "./pages/trust exhibit/TrustList";
// import TrustReturn from "./pages/trust exhibit/TrustReturn";
// import TrustReturnList from "./pages/trust exhibit/TrustReturnList";
// import TrustReturns from "./pages/trust exhibit/TrustReturns";
// import Request from "./pages/request exhibit/Request";
// import ProfilePage from "./security/userspage/ProfilePage";
// import UserList from "./security/userspage/UserList";
// import UpdateUser from "./security/userspage/UpdateUser";
// import Category from "./pages/category/Category";
// import RetrurnList from "./pages/exhibit return/ReturnList";
// import ExhibitReturnDetail from "./pages/exhibit return/ExhibitReturnDetail";
// import TrustReturnReports from "./pages/reports/TrustReturnReports";
// import ExhibitReports from "./pages/reports/ExhibitReports";
// import ExhibitRequestReports from "./pages/reports/ExhibitRequestReports";
// import ExhibitReturnReports from "./pages/reports/ExhibitReturnReports";
// import TrustReports from "./pages/reports/TrustReports";
// import Permission from "./pages/setting/Permission";

// // Import the new auth hook
// import { useAuth } from "./security/hooks/useAuth";

// const ProtectedRoute = ({ 
//   children, 
//   requiredRoles = [], 
//   requiredPermissions = [] 
// }: { 
//   children: JSX.Element, 
//   requiredRoles?: string[],
//   requiredPermissions?: string[] 
// }) => {
//   const { isAuthenticated, hasAnyRole, hasAnyPermission } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (!isAuthenticated()) {
//       navigate('/login');
//       return;
//     }

//     if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
//       navigate('/unauthorized');
//       return;
//     }

//     if (requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
//       navigate('/unauthorized');
//     }
//   }, [isAuthenticated, hasAnyRole, hasAnyPermission, navigate, requiredRoles, requiredPermissions]);

//   if (!isAuthenticated()) {
//     return <Navigate to="/login" replace />;
//   }

//   if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
//     return <Navigate to="/unauthorized" replace />;
//   }

//   if (requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
//     return <Navigate to="/unauthorized" replace />;
//   }

//   return children;
// };

// const PublicRoute = ({ children }: { children: JSX.Element }) => {
//   const isAuthenticated = UserService.isAuthenticated();
  
//   if (isAuthenticated) {
//     return <Navigate to="/" replace />;
//   }
  
//   return children;
// };

// function App() {
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     const checkAuth = async () => {
//       const token = localStorage.getItem('token');
//       if (token) {
//         try {
//           await UserService.getMyProfile(token);
//         } catch (error) {
//           UserService.logout();
//         }
//       }
//       setIsLoading(false);
//     };

//     checkAuth();
//   }, []);

//   const Layout = () => {
//     if (!UserService.isAuthenticated()) {
//       return <Navigate to="/login" replace />;
//     }

//     return (
//       <div className="main">
//         <Navbar />
//         <ToastContainer position="top-center" autoClose={2000} />
//         <div className="container">
//           <div className="menuContainer">
//             <Menu />
//           </div>
//           <div className="contentContainer">
//             <Outlet />
//           </div>
//         </div>
//         <Footer />
//       </div>
//     );
//   };

//   const router = createBrowserRouter([
//     {
//       path: "/",
//       element: <Layout />,
//       children: [
//         {
//           path: "/",
//           element: <ProtectedRoute><Home /></ProtectedRoute>,
//         },      

//         // {
//         //   path: "/inactiveUsers",
//         //   element: <ProtectedRoute requiredRoles={['ADMIN']}><InactiveUserList /></ProtectedRoute>,
//         // },

//         { 
//           path: "/allrequest", 
//           element: <ProtectedRoute requiredPermissions={["VIEW_REQUESTS"]}><RequestList /></ProtectedRoute> 
//         },
//         {
//           path: "/exhibit-registration",
//           element: <ProtectedRoute requiredPermissions={["CREATE_EXHIBIT"]}><Exhibit /></ProtectedRoute>,
//         },
//         // {
//         //   path: "/exhibit-audit",
//         //   element: <ProtectedRoute><AuditExhibitView /></ProtectedRoute>,
//         // },
//         {
//           path: "/request",
//           element: <ProtectedRoute requiredPermissions={["CREATE_REQUEST"]}><Request /></ProtectedRoute>,
//         },
//         {
//           path: "/exhibit",
//           element: <ProtectedRoute requiredPermissions={["VIEW_EXHIBITS"]}><ExhibitRequests /></ProtectedRoute>,
//         },
//         {
//           path: "/allexhibit",
//           element: <ProtectedRoute requiredPermissions={["VIEW_EXHIBITS"]}><ExhibitList /></ProtectedRoute>,
//         },
//         {
//           path: "/exhibits/:id",
//           element: <ProtectedRoute><ExhibitDetail /></ProtectedRoute>,
//         },      
//         {
//           path: "/return",
//           element: <ProtectedRoute><ExhibitReturnList /></ProtectedRoute>,
//         },
//          {
//           path: "/return-detail/:id",
//           element:<ProtectedRoute><ExhibitReturnDetail /></ProtectedRoute>,
//         }, 
//         {
//           path: "/all-exhibit-return",
//           element: <ProtectedRoute><RetrurnList/></ProtectedRoute>,
//         },
//         {
//           path: "/private-return",
//           element: <ProtectedRoute><ExhibitReturnsPrivate /></ProtectedRoute>,
//         },
//         {
//           path: "/government-return",
//           element: <ProtectedRoute><ExhibitReturnsGovernment /></ProtectedRoute>,
//         },
//         {
//           path: "/trustreturn",
//           element: <ProtectedRoute><TrustReturn /></ProtectedRoute>,
//         },
//         {
//           path: "/alltrustreturn",
//           element: <ProtectedRoute><TrustReturnList /></ProtectedRoute>,
//         },
//         {
//           path: "/trust",
//           element: <ProtectedRoute><Trust /></ProtectedRoute>,
//         },
//         {
//           path: "/return-registration",
//           element: <ProtectedRoute><TrustReturns /></ProtectedRoute>,
//         },
//         {
//           path: "/allTrust",
//           element: <ProtectedRoute><TrustList /></ProtectedRoute>,
//         },
//         {
//           path: "/auditrequest",
//           element: <ProtectedRoute><AuditRequest /></ProtectedRoute>,
//         },
//         {
//           path: "/audittrust",
//           element: <ProtectedRoute><AuditTrust /></ProtectedRoute>,
//         },
//         {
//           path: "/auditreturn",
//           element: <ProtectedRoute><AuditReturn /></ProtectedRoute>,
//         },
//         {
//           path: "/auditexhibit",
//           element: <ProtectedRoute><AuditExhibit /></ProtectedRoute>,
//         },
//         {
//           path: "/role",
//           element: <ProtectedRoute requiredRoles={['ADMIN']}><Role /></ProtectedRoute>,
//         },
//         {
//           path: "/category",
//           element: <ProtectedRoute><Category /></ProtectedRoute>,
//         },
//         {
//           path: "/address",
//           element: <ProtectedRoute><Address onAddressChange={() => {}} /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-exhibit-detail/:id",
//           element: <ProtectedRoute><AuditExhibitDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-request-detail/:id",
//           element: <ProtectedRoute><AuditRequestDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-trust-detail/:id",
//           element: <ProtectedRoute><AuditTrustDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-retun-detail/:id",
//           element: <ProtectedRoute><AuditReturnDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/auditexhibitchild",
//           element: <ProtectedRoute><AuditExhibitChild /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-exhibit-child-detail/:id",
//           element: <ProtectedRoute><AuditExhibitChildDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/auditreturnchild",
//           element: <ProtectedRoute><AuditReturnChild /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-return-child-detail/:id",
//           element: <ProtectedRoute><AuditReturnChildDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/audittrustreturn",
//           element: <ProtectedRoute><AuditTrustReturn /></ProtectedRoute>,
//         },
//         {
//           path: "/audit-trust-return-detail/:id",
//           element: <ProtectedRoute><AuditTrustReturnDetail /></ProtectedRoute>,
//         },
//         {
//           path: "/item-registration",
//           element: <ProtectedRoute><Item /></ProtectedRoute>,
//         },
//          {
//       path: "/profile",
//       element: <ProfilePage />
//     },
//     {
//       path: "/update-user/:id",
//       element: <UpdateUser />
//     },
//         {
//           path: "/alluser",
//           element: <ProtectedRoute><UserList/></ProtectedRoute>,
//         },
//          {
//       path: "/register",
//       element: <RegistrationPage />,
//     },



//     //  Report New
//     /////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//     // {
//     //       path: "/report-exhibit234",
//     //       element: <ProtectedRoute><ExhibitReport2 /></ProtectedRoute>,
//     //     },

//         {
//           path: "/report-exhibit",
//           element: <ProtectedRoute><ExhibitReports /></ProtectedRoute>,
//         },
//         {
//           path: "/report-return",
//           element: <ProtectedRoute><ExhibitReturnReports /></ProtectedRoute>,
//         },
//         {
//           path: "/report-request",
//           element: <ProtectedRoute><ExhibitRequestReports /></ProtectedRoute>,
//         },
//          {
//           path: "/report-trust",
//           element: <ProtectedRoute><TrustReports /></ProtectedRoute>,
//         },
//         {
//       path: "/permission",
//       element: <ProtectedRoute><Permission /></ProtectedRoute>,
//     }, 
//          {
//           path: "/report-trust-return",
//           element: <ProtectedRoute><TrustReturnReports /></ProtectedRoute>,
//         },
//         //////////////////////////////////////////////////////////////////////////////////////
//       ],
//     },
//     {
//       path: "/login",
//       element: <PublicRoute><Login /></PublicRoute>,
//     },  
                
//     {
//       path: "/unauthorized",
//       element: <div>You don't have permission to access this page</div>,
//     },
//   ]);

//   if (isLoading) {
//     return <div>Loading...</div>;
//   }

//   return <RouterProvider router={router} />;
// }

// export default App;