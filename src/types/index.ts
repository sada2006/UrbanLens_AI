export type UserRole = 'citizen' | 'municipality' | 'contractor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type DefectType = 'Pothole' | 'Road Crack' | 'Waterlogging' | 'Roadside Trash' | 'Surface Damage' | 'Other';
export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Assigned'
  | 'Repairing'
  | 'Completed'
  | 'Rejected';

export interface BoundingBox {
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  width: number; // percentage
  height: number; // percentage
}

export interface PriorityBreakdown {
  severityScore: number;
  recurrenceScore: number;
  waterloggingScore: number;
  roadImportanceScore: number;
  reasons: string[];
}

export interface Complaint {
  id: string;
  user_id: string;
  citizen_name: string;
  citizen_phone?: string;
  image_url: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  ward: string;
  municipality_hub?: string;
  assigned_councillor?: string;
  municipal_officer?: string;
  recommended_contractor_id?: string;
  recommended_contractor_name?: string;
  defect_type: DefectType;
  severity: SeverityLevel;
  ai_confidence: number;
  ai_reason: string;
  bounding_box?: BoundingBox;
  priority_score: number;
  priority_breakdown: PriorityBreakdown;
  is_duplicate?: boolean;
  duplicate_of_id?: string;
  duplicate_distance_meters?: number;
  status: ComplaintStatus;
  assigned_contractor_id?: string;
  assigned_contractor_name?: string;
  work_order_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Contractor {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  contact: string;
  email: string;
  area: string;
  rating: number;
  active_jobs: number;
  completed_jobs: number;
}

export type WorkOrderStatus = 'Assigned' | 'Accepted' | 'Repairing' | 'Completed' | 'Failed';

export interface WorkOrder {
  id: string;
  complaint_id: string;
  contractor_id: string;
  status: WorkOrderStatus;
  assigned_at: string;
  started_at?: string;
  completed_at?: string;
  notes?: string;
  completion_image?: string;
}

export interface RepairVerification {
  id: string;
  work_order_id: string;
  complaint_id: string;
  before_image: string;
  after_image: string;
  verification_result: 'VERIFIED' | 'REINSPECTION_REQUIRED';
  verification_confidence: number;
  surface_smoothness_score: number;
  ai_assessment: string;
  reason: string;
  created_at: string;
}

export interface DashboardStats {
  totalComplaints: number;
  pendingReview: number;
  highSeverity: number;
  inRepair: number;
  completedRepairs: number;
  avgResolutionDays: number;
  waterloggingIncidents: number;
}
