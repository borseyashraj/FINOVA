import {
  LayoutDashboard,
  Mic,
  ArrowLeftRight,
  Users,
  Truck,
  FileBarChart,
  Settings,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  Icon: typeof LayoutDashboard;
}

export const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'accountant', label: 'AI Accountant', Icon: Mic },
  { id: 'transactions', label: 'Transactions', Icon: ArrowLeftRight },
  { id: 'customers', label: 'Customers', Icon: Users },
  { id: 'suppliers', label: 'Suppliers', Icon: Truck },
  { id: 'reports', label: 'Reports', Icon: FileBarChart },
  { id: 'settings', label: 'Settings', Icon: Settings },
];
