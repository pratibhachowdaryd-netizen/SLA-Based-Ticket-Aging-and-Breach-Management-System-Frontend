export const ROLES = { REQUESTER: 'REQUESTER', AGENT: 'AGENT', ADMIN: 'ADMIN' };
export const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', roles: Object.values(ROLES) },
  { label: 'All tickets', path: '/tickets', icon: 'Ticket', roles: [ROLES.ADMIN] },
  { label: 'My tickets', path: '/my-tickets', icon: 'FolderOpen', roles: [ROLES.REQUESTER] },
  { label: 'Assigned tickets', path: '/assigned-tickets', icon: 'ClipboardList', roles: [ROLES.AGENT] },
  { label: 'Create ticket', path: '/tickets/new', icon: 'PlusCircle', roles: [ROLES.REQUESTER] },
  { label: 'SLA configuration', path: '/sla', icon: 'Settings', roles: [ROLES.ADMIN] },
  { label: 'Breached tickets', path: '/breached', icon: 'AlertTriangle', roles: [ROLES.ADMIN, ROLES.AGENT] },
  { label: 'Reports', path: '/reports', icon: 'ChartNoAxesCombined', roles: [ROLES.ADMIN] },
  { label: 'Profile', path: '/profile', icon: 'UserRound', roles: Object.values(ROLES) }
];
