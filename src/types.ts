export type Role = 'SUPER_ADMIN' | 'MANAGER' | 'EMPLOYEE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'CLARIFICATION_REQUESTED';

export interface Department {
  id: number;
  name: string;
  description?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  departmentId: number | null;
  department?: Department | null;
  company?: { id: number; name: string } | null;
  profileImageUrl?: string | null;
  isActive?: boolean;
}

export interface TaskAttachment {
  id: number;
  filePath: string;
  originalName: string;
  mimeType: string;
}

export interface TaskReport {
  id: number;
  workCarriedOut: string;
  activitiesCompleted: string;
  challengesEncountered?: string | null;
  statusAtReport: string;
  startedAt: string;
  completedAt?: string | null;
  submittedAt: string;
  attachments: TaskAttachment[];
}

export interface TaskReview {
  id: number;
  action: string;
  comments?: string | null;
  reviewedAt: string;
  reviewer: { id: number; name: string } | null;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  departmentId: number;
  department: Department;
  assignedBy: { id: number; name: string; email: string } | null;
  assignedTo: { id: number; name: string; email: string } | null;
  assignedDate: string;
  dueAt: string;
  priority: Priority;
  clientName?: string | null;
  referenceNumber?: string | null;
  status: TaskStatus;
  reports: TaskReport[];
  reviews: TaskReview[];
}

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedTaskId?: number | null;
  createdAt: string;
}
