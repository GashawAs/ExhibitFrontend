export const menu = [
  {
    id: 1,
    title: "Dashboard",
    listItems: [
      {
        id: 1,
        title: "Dashboard",
        url: "/",
        icon: "home.svg",
        roles: ["admin", "exhibitor", "user"] // Specify allowed roles
      },
    ],
  },
  {
    id: 2,
    title: "Users",
    listItems: [
      {
        id: 1,
        title: "Register User",
        url: "/register",
        icon: "user.svg",
        roles: [ "admin", "user"]
      },
      {
        id: 2,
        title: "Active Users",
        url: "/alluser",
        icon: "user.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 3,
        title: "Inactive Users",
        url: "/inactiveUsers",
        icon: "user.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },

  //////
  {
    id: 3,
    title: "Request Exhibit",
    listItems: [
      {
        id: 1,
        title: "Register Request",
        url: "/request",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "All Requests",
        url: "/allrequest",
        icon: "chart.svg",
        roles: [ "admin", "user"]
      },
    ],
  },

  /////////////
  {
    id: 4,
    title: "Exhibit",
    listItems: [
      {
        id: 1,
        title: "Exhibit Registration",
        url: "/exhibit",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "All Exhibit",
        url: "/allexhibit",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  /////////////
  {
    id: 5,
    title: "Exhibit Return",
    listItems: [
      {
        id: 1,
        title: "Return Registration",
        url: "/return",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "All Exhibit Return",
        url: "/all-exhibit-return",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  //////////////////////
  {
    id: 6,
    title: "Trust Exhibit",
    listItems: [
      {
        id: 1,
        title: "Trust Register",
        url: "/trust",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "Trust Return",
        url: "/trustreturn",
        icon: "element.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 3,
        title: "All Trust",
        url: "allTrust",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 4,
        title: "Returned Trusts",
        url: "alltrustreturn",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  {
    id: 7,
    title: "Audit Report",
    listItems: [
      {
        id: 1,
        title: "Audit Request",
        url: "/auditrequest",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "Audit Exhibit",
        url: "/auditexhibit",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 3,
        title: "Audit Trust",
        url: "/audittrust",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 4,
        title: "Audit Return",
        url: "/auditreturn",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 5,
        title: "Audit Exhibit Child",
        url: "/auditexhibitchild",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 6,
        title: "Audit Return Child",
        url: "/auditreturnchild",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 7,
        title: "Audit Trust Return",
        url: "/audittrustreturn",
        icon: "chart.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  {
    id: 8,
    title: "Report",
    listItems: [
      {
        id: 1,
        title: "Exhibit Request",
        url: "/report-request",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "Exhibit Report",
        url: "/report-exhibit",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 3,
        title: "Exhibit Return",
        url: "/report-return",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 4,
        title: "Trust Report",
        url: "/report-trust",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 5,
        title: "Trust Return Report",
        url: "/report-trust-return",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 6,
        title: "Item Report",
        url: "/item-report",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  {
    id: 9,
    title: "Setting",
    listItems: [
      {
        id: 1,
        title: "Role",
        url: "/role",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 2,
        title: "Permission",
        url: "/permission",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 3,
        title: "Category",
        url: "/category",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
      {
        id: 4,
        title: "Item",
        url: "/item-registration",
        icon: "setting.svg",
        roles: ["admin", "exhibitor", "user"]
      },
    ],
  },
  // {
  // id: 10,
  // title: "User Management",
  // listItems: [
  //   {
  //     id: 1,
  //     title: "Role Management",
  //     url: "/role-management",
  //     icon: "setting.svg",
  //   },
  //   {
  //     id: 2,
  //     title: "Permission Management",
  //     url: "/permission-management",
  //     icon: "setting.svg",
  //   },
  //   {
  //     id: 3,
  //     title: "Resource Management",
  //     url: "/resources",
  //     icon: "setting.svg",
  //   },
  // ],
  // },
];

export const chartBoxUser = {
  title: "Total Suspects",
  number: "11.238",
};

export const chartBoxConversion = {
  title: "Registered Exhibit",
  number: "226",
};

export const chartBoxProduct = {
  title: "Total Return Exhibit",
  number: "28",
};

export const chartBoxRevenue = {
  title: "Total Trust",
  number: "56.432",
};

export const barChartBoxVisit = {
  title: "Items Stored With Trust",
  number: 46763,
};

export const barChartBoxRevenue = {
  title: "Profit Earned",
  color: "#8884d8",
};
