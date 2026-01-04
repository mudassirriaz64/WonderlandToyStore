import { useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSidebar } from "../../context/SidebarContext";
import {
  MdDashboard,
  MdInventory,
  MdShoppingCart,
  MdPeople,
  MdCategory,
  MdMoreHoriz,
  MdTrendingUp,
  MdLocalOffer,
  MdFlashOn,
  MdNotifications,
} from "react-icons/md";

const AppSidebar = () => {
  const {
    isExpanded,
    isMobileOpen,
    isHovered,
    setIsHovered,
    closeMobileSidebar,
  } = useSidebar();
  const location = useLocation();

  const isActive = useCallback(
    (path) => location.pathname === path,
    [location.pathname]
  );

  // Simplified menu items for toy store admin
  const menuItems = [
    {
      icon: <MdDashboard />,
      name: "Dashboard",
      path: "/admin/dashboard",
    },
    {
      icon: <MdCategory />,
      name: "Collections",
      path: "/admin/collections",
    },
    {
      icon: <MdInventory />,
      name: "Products",
      path: "/admin/products",
    },
    {
      icon: <MdShoppingCart />,
      name: "Orders",
      path: "/admin/orders",
    },
    {
      icon: <MdPeople />,
      name: "Users",
      path: "/admin/users",
    },
    {
      icon: <MdTrendingUp />,
      name: "Analytics",
      path: "/admin/analytics",
    },
    {
      icon: <MdLocalOffer />,
      name: "Coupons",
      path: "/admin/coupons",
    },
    {
      icon: <MdFlashOn />,
      name: "Sales",
      path: "/admin/sales",
    },
    {
      icon: <MdNotifications />,
      name: "Notifications",
      path: "/admin/notifications",
    },
  ];

  const renderMenuItem = (item, index) => {
    const isItemActive = isActive(item.path);

    return (
      <li key={item.name || index}>
        <Link
          to={item.path}
          onClick={closeMobileSidebar}
          className={`menu-item group ${
            isItemActive ? "menu-item-active" : "menu-item-inactive"
          }`}
        >
          <span
            className={`menu-item-icon-size ${
              isItemActive ? "menu-item-icon-active" : "menu-item-icon-inactive"
            }`}
          >
            {item.icon}
          </span>
          {(isExpanded || isHovered || isMobileOpen) && (
            <span className="menu-item-text">{item.name}</span>
          )}
        </Link>
      </li>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobileSidebar}
        />
      )}
      <aside
        className={`fixed flex flex-col top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
                    ${
                      isExpanded || isMobileOpen
                        ? "w-[290px]"
                        : isHovered
                        ? "w-[290px]"
                        : "w-[90px]"
                    }
                    ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
                    lg:translate-x-0 lg:static lg:h-full`}
        onMouseEnter={() => !isExpanded && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Navigation */}
        <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar py-6">
          <nav className="space-y-6">
            {/* MENU Section */}
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 font-semibold ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "MENU"
                ) : (
                  <MdMoreHoriz className="size-6" />
                )}
              </h2>
              <ul className="flex flex-col gap-1">
                {menuItems.map(renderMenuItem)}
              </ul>
            </div>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;
