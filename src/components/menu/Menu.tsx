
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { menu as staticMenu } from "../../data";
import "./menu.scss";

const Menu = () => {
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [filteredMenu, setFilteredMenu] = useState(staticMenu);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const role = localStorage.getItem("role")?.toLowerCase() || "";
    setUserRole(role);

    // Filter menu items based on user role
    const filtered = staticMenu.filter(menuSection => {
      // For sections that don't specify roles, only show to admin
      const sectionHasRoles = menuSection.listItems.some(item => item.roles);
      if (!sectionHasRoles && role !== "admin") return false;

      // Filter out sections where none of the items are accessible
      const hasAccessibleItems = menuSection.listItems.some(item => {
        // If no roles specified, only admin can access
        if (!item.roles) return role === "admin";
        // Check if user's role is in the allowed roles
        return item.roles.map(r => r.toLowerCase()).includes(role);
      });

      return hasAccessibleItems;
    });

    setFilteredMenu(filtered);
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
      {filteredMenu.map(item => {
        // Filter list items based on user role
        const accessibleItems = item.listItems.filter(listItem => {
          if (!listItem.roles) return userRole === "admin";
          return listItem.roles.map(r => r.toLowerCase()).includes(userRole);
        });

        // Don't render section if no accessible items
        if (accessibleItems.length === 0) return null;

        return (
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
              {openMenu === item.id && accessibleItems.map(listItem => (
                <Link 
                  to={listItem.url} 
                  className="listItem" 
                  key={listItem.id}
                  onClick={() => setOpenMenu(null)}
                >
                  <img src={listItem.icon} alt={listItem.title} />
                  <span className="listItemTitle">{listItem.title}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Menu;

