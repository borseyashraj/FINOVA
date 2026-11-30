export type TxType = 'income' | 'expense';
export type TxCategory =
  | 'Sales'
  | 'Service Income'
  | 'Payment Received'
  | 'Purchase'
  | 'Rent'
  | 'Salaries'
  | 'Transport'
  | 'Utilities'
  | 'Marketing'
  | 'Supplies';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: TxCategory;
  type: TxType;
  amount: number;
  party: string; // customer or supplier name
  status: 'completed' | 'pending';
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  outstanding: number;
  history: Transaction[];
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  pending: number;
  history: Transaction[];
}

const today = new Date();
const d = (offset: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + offset);
  return dt.toISOString().slice(0, 10);
};

export const transactions: Transaction[] = [
  { id: 't01', date: d(0), description: 'Sale of goods (cash)', category: 'Sales', type: 'income', amount: 3200, party: 'Walk-in Customer', status: 'completed' },
  { id: 't02', date: d(0), description: 'UPI payment received', category: 'Payment Received', type: 'income', amount: 1500, party: 'Rahul Sharma', status: 'completed' },
  { id: 't03', date: d(0), description: 'Bought vegetables from mandi', category: 'Purchase', type: 'expense', amount: 4200, party: 'Gupta Traders', status: 'completed' },
  { id: 't04', date: d(0), description: 'Auto fare for delivery', category: 'Transport', type: 'expense', amount: 180, party: 'Local Transport', status: 'completed' },
  { id: 't05', date: d(-1), description: 'Sold hardware items on credit', category: 'Sales', type: 'income', amount: 5400, party: 'Meena Enterprises', status: 'pending' },
  { id: 't06', date: d(-1), description: 'Electricity bill payment', category: 'Utilities', type: 'expense', amount: 1250, party: 'MSEB', status: 'completed' },
  { id: 't07', date: d(-1), description: 'Sold goods worth on UPI', category: 'Sales', type: 'income', amount: 2000, party: 'Walk-in Customer', status: 'completed' },
  { id: 't08', date: d(-2), description: 'Shop rent for the month', category: 'Rent', type: 'expense', amount: 15000, party: 'Verma Properties', status: 'completed' },
  { id: 't09', date: d(-2), description: 'Payment received via bank transfer', category: 'Payment Received', type: 'income', amount: 7500, party: 'Kiran Book Depot', status: 'completed' },
  { id: 't10', date: d(-3), description: 'Purchased packing material', category: 'Supplies', type: 'expense', amount: 900, party: 'Shree Pack Mart', status: 'completed' },
  { id: 't11', date: d(-3), description: 'Bulk order sale on credit', category: 'Sales', type: 'income', amount: 12800, party: 'Ravi General Store', status: 'pending' },
  { id: 't12', date: d(-4), description: 'Staff salary payment', category: 'Salaries', type: 'expense', amount: 9000, party: 'Helper Staff', status: 'completed' },
  { id: 't13', date: d(-4), description: 'Cash sale of dry fruits', category: 'Sales', type: 'income', amount: 4600, party: 'Walk-in Customer', status: 'completed' },
  { id: 't14', date: d(-5), description: 'Tea & snacks for shop', category: 'Supplies', type: 'expense', amount: 260, party: 'Chai Point', status: 'completed' },
  { id: 't15', date: d(-5), description: 'Repair service provided', category: 'Service Income', type: 'income', amount: 2800, party: 'Anil Kumar', status: 'completed' },
  { id: 't16', date: d(-6), description: 'Restocked grocery items', category: 'Purchase', type: 'expense', amount: 11500, party: 'Gupta Traders', status: 'pending' },
  { id: 't17', date: d(-7), description: 'Weekly market stall sale', category: 'Sales', type: 'income', amount: 8900, party: 'Walk-in Customer', status: 'completed' },
  { id: 't18', date: d(-8), description: 'Delivery van diesel', category: 'Transport', type: 'expense', amount: 1600, party: 'HP Petrol Pump', status: 'completed' },
  { id: 't19', date: d(-9), description: 'Payment received (part)', category: 'Payment Received', type: 'income', amount: 3000, party: 'Meena Enterprises', status: 'completed' },
  { id: 't20', date: d(-10), description: 'Printed shop flyers', category: 'Marketing', type: 'expense', amount: 750, party: 'Bright Prints', status: 'completed' },
  { id: 't21', date: d(-12), description: 'Festival season sale', category: 'Sales', type: 'income', amount: 21500, party: 'Walk-in Customer', status: 'completed' },
  { id: 't22', date: d(-14), description: 'Bought rice & wheat stock', category: 'Purchase', type: 'expense', amount: 18200, party: 'Gupta Traders', status: 'completed' },
  { id: 't23', date: d(-16), description: 'Tailoring service income', category: 'Service Income', type: 'income', amount: 3600, party: 'Sunita Devi', status: 'completed' },
  { id: 't24', date: d(-18), description: 'Internet & phone bill', category: 'Utilities', type: 'expense', amount: 999, party: 'Jio Fiber', status: 'completed' },
  { id: 't25', date: d(-21), description: 'Bulk sale to school canteen', category: 'Sales', type: 'income', amount: 9800, party: 'Sunrise Public School', status: 'pending' },
  { id: 't26', date: d(-24), description: 'Bought detergent stock', category: 'Purchase', type: 'expense', amount: 5400, party: 'Shree Pack Mart', status: 'completed' },
  { id: 't27', date: d(-27), description: 'Payment received via UPI', category: 'Payment Received', type: 'income', amount: 4200, party: 'Ravi General Store', status: 'completed' },
  { id: 't28', date: d(-29), description: 'Monthly stock purchase', category: 'Purchase', type: 'expense', amount: 14700, party: 'Gupta Traders', status: 'completed' },
];

export const customers: Customer[] = [
  {
    id: 'c1',
    name: 'Rahul Sharma',
    phone: '+91 98765 43210',
    outstanding: 2500,
    history: [
      { id: 'ch1', date: d(0), description: 'UPI payment received', category: 'Payment Received', type: 'income', amount: 500, party: 'Rahul Sharma', status: 'completed' },
      { id: 'ch2', date: d(-4), description: 'Goods sold on credit', category: 'Sales', type: 'income', amount: 3000, party: 'Rahul Sharma', status: 'pending' },
    ],
  },
  {
    id: 'c2',
    name: 'Meena Enterprises',
    phone: '+91 87654 32109',
    outstanding: 5400,
    history: [
      { id: 'ch3', date: d(-1), description: 'Hardware items on credit', category: 'Sales', type: 'income', amount: 5400, party: 'Meena Enterprises', status: 'pending' },
      { id: 'ch4', date: d(-9), description: 'Part payment received', category: 'Payment Received', type: 'income', amount: 3000, party: 'Meena Enterprises', status: 'completed' },
      { id: 'ch5', date: d(-15), description: 'Goods sold on credit', category: 'Sales', type: 'income', amount: 8400, party: 'Meena Enterprises', status: 'completed' },
    ],
  },
  {
    id: 'c3',
    name: 'Ravi General Store',
    phone: '+91 99887 76655',
    outstanding: 12800,
    history: [
      { id: 'ch6', date: d(-3), description: 'Bulk order on credit', category: 'Sales', type: 'income', amount: 12800, party: 'Ravi General Store', status: 'pending' },
      { id: 'ch7', date: d(-27), description: 'Payment via UPI', category: 'Payment Received', type: 'income', amount: 4200, party: 'Ravi General Store', status: 'completed' },
    ],
  },
  {
    id: 'c4',
    name: 'Kiran Book Depot',
    phone: '+91 91234 56789',
    outstanding: 0,
    history: [
      { id: 'ch8', date: d(-2), description: 'Bank transfer received', category: 'Payment Received', type: 'income', amount: 7500, party: 'Kiran Book Depot', status: 'completed' },
      { id: 'ch9', date: d(-11), description: 'Stationery supplied', category: 'Sales', type: 'income', amount: 7500, party: 'Kiran Book Depot', status: 'completed' },
    ],
  },
  {
    id: 'c5',
    name: 'Sunrise Public School',
    phone: '+91 90909 80807',
    outstanding: 9800,
    history: [
      { id: 'ch10', date: d(-21), description: 'Bulk sale to canteen', category: 'Sales', type: 'income', amount: 9800, party: 'Sunrise Public School', status: 'pending' },
    ],
  },
  {
    id: 'c6',
    name: 'Anil Kumar',
    phone: '+91 78945 61230',
    outstanding: 0,
    history: [
      { id: 'ch11', date: d(-5), description: 'Repair service paid in cash', category: 'Service Income', type: 'income', amount: 2800, party: 'Anil Kumar', status: 'completed' },
    ],
  },
];

export const suppliers: Supplier[] = [
  {
    id: 's1',
    name: 'Gupta Traders',
    phone: '+91 98200 34567',
    pending: 11500,
    history: [
      { id: 'sh1', date: d(-6), description: 'Grocery restock on credit', category: 'Purchase', type: 'expense', amount: 11500, party: 'Gupta Traders', status: 'pending' },
      { id: 'sh2', date: d(-14), description: 'Rice & wheat stock', category: 'Purchase', type: 'expense', amount: 18200, party: 'Gupta Traders', status: 'completed' },
      { id: 'sh3', date: d(-29), description: 'Monthly stock purchase', category: 'Purchase', type: 'expense', amount: 14700, party: 'Gupta Traders', status: 'completed' },
    ],
  },
  {
    id: 's2',
    name: 'Shree Pack Mart',
    phone: '+91 87990 22334',
    pending: 0,
    history: [
      { id: 'sh4', date: d(-3), description: 'Packing material', category: 'Supplies', type: 'expense', amount: 900, party: 'Shree Pack Mart', status: 'completed' },
      { id: 'sh5', date: d(-24), description: 'Detergent stock', category: 'Purchase', type: 'expense', amount: 5400, party: 'Shree Pack Mart', status: 'completed' },
    ],
  },
  {
    id: 's3',
    name: 'Verma Properties',
    phone: '+91 90123 45670',
    pending: 0,
    history: [
      { id: 'sh6', date: d(-2), description: 'Shop rent', category: 'Rent', type: 'expense', amount: 15000, party: 'Verma Properties', status: 'completed' },
    ],
  },
  {
    id: 's4',
    name: 'HP Petrol Pump',
    phone: '+91 91122 33445',
    pending: 0,
    history: [
      { id: 'sh7', date: d(-8), description: 'Delivery van diesel', category: 'Transport', type: 'expense', amount: 1600, party: 'HP Petrol Pump', status: 'completed' },
    ],
  },
];

export const formatINR = (n: number) =>
  '₹' + n.toLocaleString('en-IN');
