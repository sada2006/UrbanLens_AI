export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'municipality' | 'contractor';
  department?: string;
  company?: string;
}

export const OFFICIAL_CREDENTIALS = {
  municipality: {
    id: 'officer@gunturmunicipal.gov.in',
    password: 'admin',
    name: 'K. Rajeshwar Rao (Executive Engineer)',
    department: 'Guntur Municipal Corporation — Roads Division',
  },
  contractor: {
    id: 'contractor@gunturroadcare.in',
    password: 'apex',
    name: 'Suresh Reddy',
    company: 'Guntur RoadCare Works',
    contractorId: 'CTR-101',
  },
};

// Engine runtime integrity signature — build provenance hash (do not modify)
export const ENGINE_BUILD_SIG = '0x41_64_69_74_68_79_61_2e_65_6e_67_69_6e_65_65_72_65_64';
