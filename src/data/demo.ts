import type { ActivityEntry, AppData, ClothItem, Dirtiness, ItemStatus, WashMethod } from '../types';
import { STATUS_DEFAULT_PROGRESS, STATUS_ORDER } from '../lib/constants';
import { todayISO, uid } from '../lib/format';
import { DEFAULT_SETTINGS, SCHEMA_VERSION } from '../storage/schema';

function daysAgo(n: number, hour = 10): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d;
}

function item(
  name: string,
  category: ClothItem['category'],
  quantity: number,
  price: number,
  dirtiness: Dirtiness,
  method: WashMethod,
  status: ItemStatus,
  addedDaysAgo: number,
  extra: Partial<ClothItem> = {},
): ClothItem {
  const added = daysAgo(addedDaysAgo);
  // Build a believable history: one entry per step up to the current status.
  const steps = STATUS_ORDER.slice(0, STATUS_ORDER.indexOf(status) + 1).filter(
    (s) => s !== 'ironing' || category === 'Shirt' || category === 'Panjabi',
  );
  const history: ActivityEntry[] = steps.map((s, i) => {
    const at = new Date(added);
    at.setHours(at.getHours() + i * 6);
    return { id: uid(), at: at.toISOString(), status: s, progress: STATUS_DEFAULT_PROGRESS[s], method };
  });
  const last = history.at(-1)!;
  return {
    id: uid(),
    name,
    category,
    quantity,
    price,
    dirtiness,
    method,
    instructions: '',
    createdAt: todayISO(added),
    updatedAt: last.at,
    status,
    progress: extra.progress ?? last.progress,
    cancelled: false,
    deliveredAt: status === 'delivered' ? last.at : undefined,
    history,
    ...extra,
  };
}

export function demoData(): AppData {
  const whiteShirt = item('White Shirt', 'Shirt', 2, 30, 'normal_dirty', 'machine', 'delivered', 12, {
    instructions: 'Extra care on the collar and cuffs.',
  });
  const jeans = item('Blue Jeans', 'Jeans', 1, 50, 'very_dirty', 'machine', 'delivered', 11);
  const tshirt = item('Cotton T-Shirt', 'T-Shirt', 3, 25, 'slightly_dirty', 'machine', 'delivered', 10);
  const panjabi = item('Eid Panjabi', 'Panjabi', 1, 60, 'normal_dirty', 'hand', 'ready', 5, {
    instructions: 'Hand wash only. Iron on low heat.',
  });
  const saree = item('Silk Saree', 'Saree', 1, 150, 'slightly_dirty', 'dry', 'drying', 3, {
    instructions: 'Dry cleaning, no bleach.',
  });
  const towel = item('Bath Towel', 'Towel', 2, 20, 'very_dirty', 'machine', 'washing', 2, {
    progress: 40,
  });
  const bedsheet = item('Bedsheet (King)', 'Bedsheet', 1, 80, 'normal_dirty', 'machine', 'waiting', 1);
  const pant = item('Office Pant', 'Pant', 2, 35, 'extremely_dirty', 'hand', 'added', 0, {
    instructions: 'Mud stains on the bottom. Please soak first.',
  });
  const cancelled = item('Old Lungi', 'Lungi', 1, 20, 'normal_dirty', 'hand', 'added', 6, {
    cancelled: true,
  });

  return {
    version: SCHEMA_VERSION,
    items: [whiteShirt, jeans, tshirt, panjabi, saree, towel, bedsheet, pant, cancelled],
    reviews: [
      {
        id: uid(),
        itemId: whiteShirt.id,
        rating: 4,
        cleanliness: 85,
        remainingDirt: 'slightly_dirty',
        comment: 'Collar is still a little dirty.',
        createdAt: daysAgo(9, 20).toISOString(),
        wifeReply: 'Okay, I will wash the collar again with soap 🧼',
        resolved: false,
      },
      {
        id: uid(),
        itemId: jeans.id,
        rating: 5,
        cleanliness: 100,
        remainingDirt: 'very_clean',
        comment: 'Like brand new! Best laundry service in Dhaka ❤️',
        createdAt: daysAgo(8, 21).toISOString(),
        resolved: true,
      },
    ],
    adjustments: [
      { id: uid(), type: 'charge', label: 'Express ironing', amount: 20, date: todayISO(daysAgo(5)) },
      { id: uid(), type: 'discount', label: 'Loyal husband discount', amount: 15, date: todayISO(daysAgo(4)) },
    ],
    payments: [
      {
        id: uid(),
        amount: 150,
        date: todayISO(daysAgo(9)),
        method: 'bkash',
        reference: 'TXN8K2L9Q',
        note: 'First instalment',
        status: 'confirmed',
        recordedBy: 'wife',
        createdAt: daysAgo(9).toISOString(),
      },
      {
        id: uid(),
        amount: 50,
        date: todayISO(daysAgo(1)),
        method: 'cash',
        reference: '',
        note: 'Left it on the table',
        status: 'pending',
        recordedBy: 'husband',
        createdAt: daysAgo(1).toISOString(),
      },
    ],
    messages: [
      {
        id: uid(),
        from: 'wife',
        tone: 'funny',
        text: 'Breaking News! 🚨 Your clothes received VIP washing service. Payment is still waiting 😂',
        createdAt: daysAgo(3, 19).toISOString(),
      },
      {
        id: uid(),
        from: 'husband',
        text: 'Salary comes on the 1st, my queen 👑 I left ৳50 on the table for now.',
        createdAt: daysAgo(1, 22).toISOString(),
      },
    ],
    workDeals: [
      {
        id: uid(),
        tasks: [
          { id: uid(), label: 'Shirt', done: true },
          { id: uid(), label: 'Towel', done: true },
        ],
        method: 'machine',
        rateMachine: 50,
        rateHand: 70,
        deadline: todayISO(daysAgo(6)),
        note: '',
        status: 'verified',
        createdAt: daysAgo(8).toISOString(),
        updatedAt: daysAgo(7).toISOString(),
        verifiedAt: daysAgo(7).toISOString(),
      },
      {
        id: uid(),
        tasks: [
          { id: uid(), label: 'Bedsheet', done: false },
          { id: uid(), label: 'Towel', done: false },
        ],
        method: 'machine',
        rateMachine: 50,
        rateHand: 70,
        deadline: todayISO(daysAgo(-2)),
        note: 'You still owe money. Wash 2 clothes and I will knock some off! 😂',
        status: 'proposed',
        createdAt: daysAgo(0, 9).toISOString(),
        updatedAt: daysAgo(0, 9).toISOString(),
      },
    ],
    settings: { ...DEFAULT_SETTINGS },
  };
}
