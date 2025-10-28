// this const is used to define the roles of the users in the app and is used in the UsersForm component
// ! If client needs to add more roles, then use the Role table in the database: It is aready created, only needs the relationship with the User table
// ! Administrador --> id = 0
// ! Vendedor --> id = 1
type Roles = {
  value: string;
  label: string;
};

export const roles: Roles[] = [
  { value: "Administrador", label: "Administrador" },
  { value: "Vendedor", label: "Vendedor" },
];

// this companies are for user select the reports logo
export const companies = [
  {
    name: "PEM",
    value: "PEM",
  },
  {
    name: "PUBLIEST",
    value: "PUBLIEST",
  },
];

export const breadcrumbsPaths = {
  customers: "/dashboard/customers",
  contracts: "/dashboard/customers/contracts",
  routes: "/dashboard/customers/contracts/routes",
  reportGenerate: "/dashboard/customers/contracts/routes/report/generate",
  reportUpdate: "/dashboard/customers/contracts/routes/report/update",
};

// Admin paths
export const adminRoutes = [
  "/dashboard/customers",
  "/dashboard/sellers",
  "/dashboard/users",
];
// Seller paths
export const sellerRoutes = ["/dashboard/seller-routes"];

// 2 images sizes for the reports for 3 pages both of them by a one dailyreport updated.
export const SIZE_IMAGES5X3 = 15;
export const SIZE_IMAGES9X3 = 9;

// default Password for the users
export const defaultPassword = "12345678";
// this address is by default for every seller. Don't save it in the DB, only put it in the signature seller's report
export const defaulAddress =
  "1ra calle “A 0-26 Zona 9, Quetzaltenango, Guatemala";
