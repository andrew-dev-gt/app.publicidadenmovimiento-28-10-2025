export interface EditableUser {
  name: string;
  lastname: string;
  email: string;
  phone?: string;
  position?: string;
  linkedin?: string;
  password?: string;
  active?: boolean;
  role?: string;
  status?: boolean;
}

export interface EditableCustomer {
  name: string;
  representative?: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
}

// interface Report {
//   id: number;
//   // Otras propiedades de Report
// }

export type Images = {
  id: number;
  image_url: string;
  name: string;
  dailyreportId: number;
  createdAt: Date;
  updatedAt: Date;
};

export interface DailyReport {
  id: number;
  code: string;
  location: string;
  stats_persons: number;
  stats_motorcycles: number;
  stats_cars: number;
  report: [];
  reportId: number;
  images: [];
  date: Date;
  createdAt: Date;
  updatedAt: Date;

  name: string; // ! i got a dude with this property (DailyreportImageUploader.tsx)
  route: {
    user: {
      email: string;

      name: string;

      lastname: string;
    };
  };
}

export type DailyReportWithImages = {
  id: number;
  code: string;
  location: string;
  stats_persons: number;
  stats_motorcycles: number;
  stats_cars: number;
  reportId: number;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
  images: {
    id: number;
    image_url: string;
    name: string;
    dailyreportId: number;
    createdAt: Date;
    updatedAt: Date;
  }[];
};

// Create new Customer contract
export interface ContractInterface {
  name: string;
  startDate: Date | "";
  endDate: Date;
}

export type RouteFullType = {
  id: number;
  code: string;
  name: string;
  contract: {
    id: number;
    code: string;
    name: string;
    customer: {
      name: string;
    };
  };
  user: {
    name: string;
    lastname: string;
  };
  company: string; // Mantén como any si no conoces su estructura
  contractId: number;
  reports: ReportType; // any[]; // Mantén como any[] si no conoces su estructura
  userId: number;
  createdAt: Date;
};

// to save the report in the report public page
export type ReportType = {
  code: string;
  name: string;
  route: {
    name: string;
    user: {
      name: string;
      lastname: string;
      email: string;
      phone: string | null;
      linkedin: string | null;
      position: string | null;
    };
    company: string;
    contract: {
      name: string;
      customer: {
        name: string;
        logo_url: string | null;
      };
    };
  };
  dailyreport: DailyReportWithImages[];
  // Array<{
  //   id: number;
  //   images: Array<{
  //     id: number;
  //     image_url: string;
  //     name: string;
  //     dailyreportId: number;
  //     createdAt: Date;
  //     updatedAt: Date;
  //   }>;
  // }>
};
