
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { menu as staticMenu } from "../../data";
// import UserService from "../../service/UserService";
import "./menu.scss";

const Menu = () => {
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [filteredMenu, setFilteredMenu] = useState(staticMenu);
  const [userRole, setUserRole] = useState<string | null>(null);

useEffect(() => {
  const role = localStorage.getItem("role");
  setUserRole(role);

  if (role === "USER") {
    setFilteredMenu(staticMenu.filter(item => 
      
      item.id !== 2 && // Users
      // item.id !== 6 && // Audit Report
      item.id !== 7 && // Report
      item.id !== 8  &&    // Setting
      item.id !== 9  
    ));
  } else if (role === "ADMIN") {
    
    setFilteredMenu(staticMenu); // Explicitly show all for ADMIN
  } else {
    // Handle other roles if needed
    setFilteredMenu(staticMenu.filter(item => 
      item.id !==1 &&
      item.id !==2 &&
      item.id !==3 &&
      item.id!==4 &&
      item.id!==5 &&
      item.id!==6 &&
      item.id!==7 &&
      item.id!==8 &&
      item.id!==9
    ));
  }
}, []);
  const toggleMenu = (id: number) => {
    setOpenMenu(openMenu === id ? null : id);
  };

  // Show loading state while checking role
  if (userRole === null) {
    return <div className="menu loading">Loading menu...</div>;
  }

  return (
    <div className="menu">
      {filteredMenu.map(item => (
        <div className="item" key={item.id}>
          <button
            className="title"
            onClick={() => toggleMenu(item.id)}
            aria-expanded={openMenu === item.id}
            aria-controls={`menu-${item.id}`}
          >
            {item.title}
          </button>
          <div
            id={`menu-${item.id}`}
            className={`listItems ${openMenu === item.id ? "open" : ""}`}
            role="region"
            aria-hidden={openMenu !== item.id}
          >
            {openMenu === item.id && item.listItems.map(listItem => (
              <Link 
                to={listItem.url} 
                className="listItem" 
                key={listItem.id}
                onClick={() => setOpenMenu(null)} // Close menu when item is selected
              >
                <img src={listItem.icon} alt={listItem.title} />
                <span className="listItemTitle">{listItem.title}</span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Menu;

