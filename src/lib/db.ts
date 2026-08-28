import fs from 'fs';
import path from 'path';
import {
  Complaint,
  Contractor,
  DashboardStats,
  RepairVerification,
  User,
  WorkOrder,
} from '@/types';
import {
  INITIAL_COMPLAINTS,
  INITIAL_CONTRACTORS,
  INITIAL_USERS,
  INITIAL_VERIFICATIONS,
  INITIAL_WORK_ORDERS,
} from './seed-data';

interface DatabaseSchema {
  users: User[];
  complaints: Complaint[];
  contractors: Contractor[];
  workOrders: WorkOrder[];
  verifications: RepairVerification[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

function ensureDataDirectory(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): DatabaseSchema {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(DB_FILE)) {
      const initial: DatabaseSchema = {
        users: INITIAL_USERS,
        complaints: INITIAL_COMPLAINTS,
        contractors: INITIAL_CONTRACTORS,
        workOrders: INITIAL_WORK_ORDERS,
        verifications: INITIAL_VERIFICATIONS,
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }

    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(content) as DatabaseSchema;
    const existingContractors = new Map(parsed.contractors.map((contractor) => [contractor.id, contractor]));
    parsed.contractors = INITIAL_CONTRACTORS.slice(0, 3).map((seedContractor) => ({
      ...seedContractor,
      ...existingContractors.get(seedContractor.id),
      gender: existingContractors.get(seedContractor.id)?.gender || seedContractor.gender,
    }));
    return parsed;
  } catch (error) {
    console.error('Error reading database file, returning initial seed:', error);
    return {
      users: INITIAL_USERS,
      complaints: INITIAL_COMPLAINTS,
      contractors: INITIAL_CONTRACTORS,
      workOrders: INITIAL_WORK_ORDERS,
      verifications: INITIAL_VERIFICATIONS,
    };
  }
}

export function writeDatabase(data: DatabaseSchema): void {
  try {
    ensureDataDirectory();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database file:', error);
  }
}

export function resetDatabase(): DatabaseSchema {
  const initial: DatabaseSchema = {
    users: INITIAL_USERS,
    complaints: INITIAL_COMPLAINTS,
    contractors: INITIAL_CONTRACTORS,
    workOrders: INITIAL_WORK_ORDERS,
    verifications: INITIAL_VERIFICATIONS,
  };
  writeDatabase(initial);
  return initial;
}

// Database query helpers
export const db = {
  getComplaints: (): Complaint[] => {
    return readDatabase().complaints;
  },

  getComplaintById: (id: string): Complaint | undefined => {
    return readDatabase().complaints.find((c) => c.id === id);
  },

  addComplaint: (complaint: Complaint): Complaint => {
    const data = readDatabase();
    data.complaints.unshift(complaint);
    writeDatabase(data);
    return complaint;
  },

  updateComplaint: (id: string, updates: Partial<Complaint>): Complaint | null => {
    const data = readDatabase();
    const index = data.complaints.findIndex((c) => c.id === id);
    if (index === -1) return null;

    data.complaints[index] = {
      ...data.complaints[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    writeDatabase(data);
    return data.complaints[index];
  },

  getContractors: (): Contractor[] => {
    return readDatabase().contractors;
  },

  getContractorById: (id: string): Contractor | undefined => {
    return readDatabase().contractors.find((c) => c.id === id);
  },

  getWorkOrders: (contractorId?: string): WorkOrder[] => {
    const orders = readDatabase().workOrders;
    if (contractorId) {
      return orders.filter((o) => o.contractor_id === contractorId);
    }
    return orders;
  },

  addWorkOrder: (workOrder: WorkOrder): WorkOrder => {
    const data = readDatabase();
    data.workOrders.unshift(workOrder);

    // Update contractor active jobs count
    const contractor = data.contractors.find((c) => c.id === workOrder.contractor_id);
    if (contractor) {
      contractor.active_jobs += 1;
    }

    writeDatabase(data);
    return workOrder;
  },

  updateWorkOrder: (id: string, updates: Partial<WorkOrder>): WorkOrder | null => {
    const data = readDatabase();
    const index = data.workOrders.findIndex((w) => w.id === id);
    if (index === -1) return null;

    data.workOrders[index] = {
      ...data.workOrders[index],
      ...updates,
    };

    if (updates.status === 'Completed') {
      const contractor = data.contractors.find(
        (c) => c.id === data.workOrders[index].contractor_id
      );
      if (contractor && contractor.active_jobs > 0) {
        contractor.active_jobs -= 1;
        contractor.completed_jobs += 1;
      }
    }

    writeDatabase(data);
    return data.workOrders[index];
  },

  getVerifications: (): RepairVerification[] => {
    return readDatabase().verifications;
  },

  addVerification: (verification: RepairVerification): RepairVerification => {
    const data = readDatabase();
    data.verifications.unshift(verification);
    writeDatabase(data);
    return verification;
  },

  getStats: (): DashboardStats => {
    const complaints = readDatabase().complaints;
    const totalComplaints = complaints.length;
    const pendingReview = complaints.filter(
      (c) => c.status === 'Submitted' || c.status === 'Under Review'
    ).length;
    const highSeverity = complaints.filter((c) => c.severity === 'HIGH').length;
    const inRepair = complaints.filter(
      (c) => c.status === 'Assigned' || c.status === 'Repairing'
    ).length;
    const completedRepairs = complaints.filter((c) => c.status === 'Completed').length;
    const waterloggingIncidents = complaints.filter((c) => c.defect_type === 'Waterlogging').length;

    return {
      totalComplaints,
      pendingReview,
      highSeverity,
      inRepair,
      completedRepairs,
      avgResolutionDays: 1.8,
      waterloggingIncidents,
    };
  },
};
