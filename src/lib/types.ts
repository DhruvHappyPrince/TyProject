
export type UserRole = 'Manager' | 'Scrum Master' | 'Developer' | 'Client' | 'Tester' | 'QA' | 'QC';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
}

export interface ConnectionRequest {
  id: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  senderAvatar: string;
  senderEmail: string;
  status: 'pending' | 'accepted' | 'rejected';
  timestamp: string;
}

export interface Issue {
  id: string;
  key: string;
  summary: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'To Do' | 'In Progress' | 'Review' | 'Done';
  assigneeId?: string;
  storyPoints?: number;
  sprintId?: string; // Links issue to a specific sprint
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}

export interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  goal: string;
  issues: Issue[];
  status: 'Planned' | 'Active' | 'Completed';
}

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  ownerId: string; // The Project Creator (Manager)
  keyFeatures: string[];
  team: User[];
  sprints: Sprint[];
  backlog: Issue[];
  currentSprintId: string;
  activities?: ActivityLog[];
}

export interface ClientRequest {
  id: string;
  projectId: string;
  description: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedBy: string; // User ID
  date: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  message: string;
  timestamp: string;
}
