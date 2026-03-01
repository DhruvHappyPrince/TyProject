
import type { Project, User, ClientRequest, ChatMessage } from './types';
import { PlaceHolderImages } from './placeholder-images';

export const users: User[] = [
  { id: 'user-1', name: 'Dhruv Rajput', email: 'dhruv9rajput@gmail.com', avatarUrl: PlaceHolderImages[5].imageUrl, role: 'Manager' },
  { id: 'user-2', name: 'Alisha Sharma', email: 'scrummaster@agilewise.com', avatarUrl: PlaceHolderImages[0].imageUrl, role: 'Scrum Master' },
  { id: 'user-3', name: 'Ben Carter', email: 'dev1@agilewise.com', avatarUrl: PlaceHolderImages[1].imageUrl, role: 'Developer' },
  { id: 'user-4', name: 'Chloe Davis', email: 'dev2@agilewise.com', avatarUrl: PlaceHolderImages[3].imageUrl, role: 'Developer' },
  { id: 'user-5', name: 'Frank Miller', email: 'client@company.com', avatarUrl: PlaceHolderImages[4].imageUrl, role: 'Client' },
];

export const projects: Project[] = [
  {
    id: 'agileflow-01',
    name: 'AgileFlow',
    description: 'A robust, web-based project management ecosystem engineered specifically to uphold the integrity of the Scrum framework by enforcing its core principles and ceremonies.',
    startDate: '2024-07-01',
    endDate: '2024-09-30',
    ownerId: 'user-1',
    keyFeatures: ['Role-Based Workspaces', 'Real-time Kanban Board', 'Automated Empirical Metrics', 'Centralized Artifact Management'],
    team: users.filter(u => u.id !== 'user-5'), // Everyone except the other client
    currentSprintId: 'sprint-1',
    activities: [
      { id: 'act-1', userId: 'user-1', userName: 'Dhruv Rajput', action: 'created the project', timestamp: '2024-07-01T10:00:00Z' },
      { id: 'act-2', userId: 'user-3', userName: 'Ben Carter', action: 'moved "Setup Firebase Authentication" to Done', timestamp: '2024-07-02T14:30:00Z' },
    ],
    sprints: [
      {
        id: 'sprint-1',
        name: 'Sprint 1 - Core Features',
        startDate: '2024-07-01',
        endDate: '2024-07-14',
        goal: 'Implement core authentication and backlog management features.',
        issues: [
          { id: 'issue-1', key: 'AG-1', summary: 'Setup Firebase Authentication', description: 'Integrate Firebase for user login and registration.', priority: 'High', status: 'Done', assigneeId: 'user-3', storyPoints: 5 },
          { id: 'issue-2', key: 'AG-2', summary: 'Create Product Backlog UI', description: 'Develop the UI for creating and viewing backlog items.', priority: 'High', status: 'Done', assigneeId: 'user-4', storyPoints: 8 },
          { id: 'issue-3', key: 'AG-3', summary: 'Develop Kanban Board UI Shell', description: 'Create the basic structure for the Kanban board with columns.', priority: 'Medium', status: 'In Progress', assigneeId: 'user-3', storyPoints: 5 },
          { id: 'issue-4', key: 'AG-4', summary: 'API for story point estimation', description: 'Backend endpoint to add/update story points.', priority: 'Medium', status: 'To Do', storyPoints: 3 },
          { id: 'issue-5', key: 'AG-5', summary: 'Design database schema', description: 'Design the initial database schema for projects, users, and issues.', priority: 'High', status: 'Done', assigneeId: 'user-2', storyPoints: 3 },
          { id: 'issue-6', key: 'AG-6', summary: 'User profile page', description: 'Allow users to view and edit their profiles.', priority: 'Low', status: 'Review', assigneeId: 'user-4', storyPoints: 2 },
        ],
        status: 'Active',
      },
    ],
    backlog: [
        { id: 'issue-7', key: 'AG-7', summary: 'Implement Burndown Chart', description: 'Use Chart.js to render the burndown chart.', priority: 'High', status: 'To Do', storyPoints: 8 },
        { id: 'issue-8', key: 'AG-8', summary: 'Implement Velocity Chart', description: 'Use Chart.js to render the velocity chart.', priority: 'High', status: 'To Do', storyPoints: 5 },
    ]
  },
  {
    id: 'e-commerce-platform-02',
    name: 'E-commerce Platform',
    description: 'A new online marketplace for handmade crafts.',
    startDate: '2024-07-10',
    endDate: '2024-10-10',
    ownerId: 'user-1',
    keyFeatures: ['Product listings', 'Shopping cart', 'Stripe integration'],
    team: [users[0], users[2], users[4]],
    currentSprintId: 'sprint-3',
    activities: [],
     sprints: [
      {
        id: 'sprint-3',
        name: 'Sprint 1 - MVP',
        startDate: '2024-07-10',
        endDate: '2024-07-24',
        goal: 'Launch the MVP with basic product browsing and checkout.',
        issues: [],
        status: 'Active',
      }
    ],
    backlog: []
  },
  {
    id: 'client-test-project',
    name: 'Skyline Architecture',
    description: 'A high-end architectural visualization platform for urban planning and client reviews.',
    startDate: '2024-08-01',
    endDate: '2024-12-31',
    ownerId: 'user-2',
    keyFeatures: ['3D Model Viewer', 'Annotation System', 'Version History', 'Export to PDF'],
    team: [
      { id: 'user-2', name: 'Alisha Sharma', email: 'scrummaster@agilewise.com', avatarUrl: PlaceHolderImages[0].imageUrl, role: 'Scrum Master' },
      { id: 'user-3', name: 'Ben Carter', email: 'dev1@agilewise.com', avatarUrl: PlaceHolderImages[1].imageUrl, role: 'Developer' },
      { id: 'user-1', name: 'Dhruv Rajput', email: 'dhruv9rajput@gmail.com', avatarUrl: PlaceHolderImages[5].imageUrl, role: 'Client' },
    ],
    currentSprintId: 'sprint-client-1',
    activities: [],
    sprints: [
      {
        id: 'sprint-client-1',
        name: 'Sprint 1 - Foundation',
        startDate: '2024-08-01',
        endDate: '2024-08-14',
        goal: 'Setup the base 3D engine and initial UI.',
        issues: [],
        status: 'Active',
      }
    ],
    backlog: []
  },
  {
    id: 'quantum-ai-03',
    name: 'Quantum AI Research',
    description: 'Developing next-generation quantum computing algorithms for real-time data analysis and cryptographic simulation.',
    startDate: '2024-09-01',
    endDate: '2025-03-31',
    ownerId: 'user-2',
    keyFeatures: ['Quantum Simulation', 'Algorithm Optimization', 'Real-time Telemetry', 'Secure Channel Protocol'],
    team: [
      { id: 'user-2', name: 'Alisha Sharma', email: 'scrummaster@agilewise.com', avatarUrl: PlaceHolderImages[0].imageUrl, role: 'Manager' },
      { id: 'user-1', name: 'Dhruv Rajput', email: 'dhruv9rajput@gmail.com', avatarUrl: PlaceHolderImages[5].imageUrl, role: 'Developer' },
      { id: 'user-3', name: 'Ben Carter', email: 'dev1@agilewise.com', avatarUrl: PlaceHolderImages[1].imageUrl, role: 'Tester' },
    ],
    currentSprintId: 'sprint-q-1',
    activities: [
        { id: 'act-q1', userId: 'user-2', userName: 'Alisha Sharma', action: 'created the research workspace', timestamp: '2024-09-01T10:00:00Z' }
    ],
    sprints: [
      {
        id: 'sprint-q-1',
        name: 'Sprint 1 - Theoretical Foundation',
        startDate: '2024-09-01',
        endDate: '2024-09-14',
        goal: 'Establish core mathematical models for quantum interference simulation.',
        issues: [
          { id: 'q-issue-1', key: 'QAI-1', summary: 'Implement Qubit Simulation Layer', description: 'Create a basic simulator for up to 5 qubits using local CPU resources.', priority: 'High', status: 'In Progress', assigneeId: 'user-1', storyPoints: 8 },
          { id: 'q-issue-2', key: 'QAI-2', summary: 'Define Error Correction Protocol', description: 'Draft the initial specification for Shor\'s algorithm implementation.', priority: 'Medium', status: 'To Do', storyPoints: 13 },
        ],
        status: 'Active',
      }
    ],
    backlog: [
        { id: 'q-issue-3', key: 'QAI-3', summary: 'Visualizer for Quantum State', description: 'Build a React-based visualizer for Bloch spheres.', priority: 'Low', status: 'To Do', storyPoints: 5 }
    ]
  },
];

export const clientRequests: ClientRequest[] = [
    { id: 'req-1', projectId: 'agileflow-01', description: 'Add a dark mode toggle to the UI.', status: 'Pending', requestedBy: 'user-5', date: '2024-07-05' },
    { id: 'req-2', projectId: 'agileflow-01', description: 'Can we integrate with GitHub issues?', status: 'Pending', requestedBy: 'user-5', date: '2024-07-08' },
    { id: 'req-3', projectId: 'client-test-project', description: 'Need support for 4K texture rendering.', status: 'Pending', requestedBy: 'user-1', date: '2024-08-05' },
    { id: 'req-4', projectId: 'client-test-project', description: 'Add a measuring tool for the 3D viewer.', status: 'Approved', requestedBy: 'user-1', date: '2024-08-02' },
];

export const chatMessages: { [projectId: string]: ChatMessage[] } = {
  'agileflow-01': [
    { id: 'msg-1', userId: 'user-2', message: 'Daily stand-up in 5 minutes, everyone!', timestamp: '2024-07-09T09:00:00Z' },
    { id: 'msg-2', userId: 'user-3', message: '@Chloe Davis How is the backlog UI coming along?', timestamp: '2024-07-09T10:30:00Z' },
    { id: 'msg-3', userId: 'user-4', message: 'Almost done, just fixing a small bug on mobile view.', timestamp: '2024-07-09T10:32:00Z' },
    { id: 'msg-4', userId: 'user-1', message: 'Team, please review the new client request for GitHub integration. We need to estimate its impact.', timestamp: '2024-07-09T11:00:00Z' },
  ],
  'client-test-project': [
    { id: 'msg-c1', userId: 'user-2', message: 'Welcome to the Skyline Architecture portal!', timestamp: '2024-08-01T09:00:00Z' },
    { id: 'msg-c2', userId: 'user-1', message: 'Thanks Alisha, looking forward to the first 3D previews.', timestamp: '2024-08-01T09:15:00Z' },
  ],
  'quantum-ai-03': [
    { id: 'msg-q1', userId: 'user-2', message: 'Team, the qubits are behaving weirdly today.', timestamp: '2024-09-02T09:00:00Z' },
    { id: 'msg-q2', userId: 'user-1', message: 'I am checking the entanglement logic now.', timestamp: '2024-09-02T09:05:00Z' },
  ]
};
