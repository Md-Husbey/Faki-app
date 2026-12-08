// Domain model for Laundry Love.
// Everything the app persists lives in AppData, so a cloud backend only has to
// store and return this one document (or map it onto tables 1:1).

export type Role = 'wife' | 'husband';

export const CATEGORIES = [
  'Shirt',
  'T-Shirt',
  'Pant',
  'Jeans',
  'Panjabi',
  'Saree',
  'Dress',
  'Salwar Kameez',
  'Lungi',
  'Towel',
  'Bedsheet',
  'Pillow Cover',
  'Blanket',
  'Other',
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Dirtiness =
  | 'very_clean'
  | 'slightly_dirty'
  | 'normal_dirty'
  | 'very_dirty'
  | 'extremely_dirty';

export type WashMethod = 'machine' | 'hand' | 'dry';

export type ItemStatus =
  | 'added'
  | 'waiting'
  | 'washing'
  | 'washed'
  | 'drying'
  | 'ironing'
  | 'ready'
  | 'delivered';

export interface ActivityEntry {
  id: string;
  at: string; // ISO datetime
  status: ItemStatus;
  progress: number; // 0-100
  method: WashMethod;
  note?: string;
}

export interface ClothItem {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  dirtiness: Dirtiness;
  price: number; // BDT per piece
  method: WashMethod;
  instructions: string;
  photo?: string; // compressed data URL
  createdAt: string; // ISO date the item was added (user editable)
  updatedAt: string;
  status: ItemStatus;
  progress: number; // cleanliness progress 0-100
  cancelled: boolean;
  deliveredAt?: string;
  history: ActivityEntry[];
}

export interface Review {
  id: string;
  itemId: string;
  rating: number; // 1-5
  cleanliness: number; // 0-100
  remainingDirt: Dirtiness;
  comment: string;
  photo?: string;
  createdAt: string;
  wifeReply?: string;
  resolved: boolean; // wife marked the feedback as handled
}

export type AdjustmentType = 'charge' | 'discount';

export interface Adjustment {
  id: string;
  type: AdjustmentType;
  label: string;
  amount: number;
  date: string;
}

export type PaymentMethod = 'cash' | 'bank' | 'bkash' | 'nagad' | 'other';
export type PaymentStatus = 'confirmed' | 'pending' | 'rejected';

export interface Payment {
  id: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  reference: string;
  note: string;
  status: PaymentStatus;
  recordedBy: Role;
  createdAt: string;
}

export interface Message {
  id: string;
  from: Role;
  text: string;
  tone?: string;
  createdAt: string;
}

/** Which items count towards the bill. Cancelled items are never billed. */
export type BillingRule = 'all' | 'completed' | 'delivered';

export interface Settings {
  wifeName: string;
  husbandName: string;
  husbandPhone: string; // for WhatsApp share (optional)
  billingRule: BillingRule;
  dueDays: number; // balance unpaid for longer than this is overdue
  wifePhoto?: string; // profile photo (compressed data URL), optional
  husbandPhoto?: string;
}

/** A "pay off the due by washing clothes" deal between wife and husband. */
export type WorkStatus =
  | 'proposed' // wife sent the offer
  | 'accepted' // husband said yes
  | 'agreed' // wife confirmed the terms: husband is working
  | 'reported' // husband says the work is done
  | 'verified' // wife checked it: value counts as paid
  | 'declined' // husband said no (jokingly)
  | 'change_requested' // husband wants different terms
  | 'pay_instead' // husband will pay money instead
  | 'cancelled'; // wife withdrew the offer

export type WorkMethod = 'machine' | 'hand';

export interface WorkTask {
  id: string;
  label: string;
  done: boolean;
}

export interface WorkDeal {
  id: string;
  tasks: WorkTask[];
  method: WorkMethod;
  rateMachine: number; // BDT per piece washed by machine
  rateHand: number; // BDT per piece washed by hand (worth more)
  deadline: string; // YYYY-MM-DD
  note: string; // wife's message with the offer
  reply?: string; // husband's answer when he declines or asks for a change
  status: WorkStatus;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

export interface AppData {
  version: number;
  items: ClothItem[];
  reviews: Review[];
  adjustments: Adjustment[];
  payments: Payment[];
  messages: Message[];
  workDeals: WorkDeal[];
  settings: Settings;
}
