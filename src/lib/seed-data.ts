import { Complaint, Contractor, User, WorkOrder, RepairVerification } from '@/types';

export const INITIAL_USERS: User[] = [
  {
    id: 'USR-ADM-01',
    name: 'K. Rajeshwar Rao (Executive Engineer)',
    email: 'officer@gunturmunicipal.gov.in',
    role: 'municipality',
  },
  {
    id: 'USR-CTR-01',
    name: 'Suresh Reddy (Guntur RoadCare)',
    email: 'contractor@gunturroadcare.in',
    role: 'contractor',
  },
];

export const INITIAL_CONTRACTORS: Contractor[] = [
  {
    id: 'CTR-101',
    name: 'Guntur RoadCare Works',
    gender: 'Male',
    contact: '+91 98480 23456',
    email: 'contractor@gunturroadcare.in',
    area: 'Ward 01 (Arundelpet) & Ward 06 (Brodipet)',
    rating: 4.8,
    active_jobs: 0,
    completed_jobs: 0,
  },
  {
    id: 'CTR-102',
    name: 'Amaravati Civil Roads',
    gender: 'Male',
    contact: '+91 94401 88990',
    email: 'works@deccanroadways.com',
    area: 'Ward 12 (Nallapadu) & Ward 18 (Pattabhipuram)',
    rating: 4.6,
    active_jobs: 0,
    completed_jobs: 0,
  },
  {
    id: 'CTR-103',
    name: 'Krishna Delta Roadworks',
    gender: 'Male',
    contact: '+91 91234 56789',
    email: 'info@urbansurface.in',
    area: 'Ward 27 (Gorantla) & Ward 33 (Mangalagiri Road)',
    rating: 4.7,
    active_jobs: 0,
    completed_jobs: 0,
  },
];

// Clean initial data with zero pre-installed fake complaints
export const INITIAL_COMPLAINTS: Complaint[] = [];
export const INITIAL_WORK_ORDERS: WorkOrder[] = [];
export const INITIAL_VERIFICATIONS: RepairVerification[] = [];
