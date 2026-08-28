const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const INITIAL_DATA = {
  users: [
    {
      id: 'USR-ADM-01',
      name: 'K. Rajeshwar Rao (Executive Engineer)',
      email: 'officer@ghmc.gov.in',
      role: 'municipality',
    },
    {
      id: 'USR-CTR-01',
      name: 'Suresh Reddy (Apex Infra)',
      email: 'contractor@apexinfra.in',
      role: 'contractor',
    },
  ],
  contractors: [
    {
      id: 'CTR-101',
      name: 'Apex Infrastructure & Paving Corp',
      contact: '+91 98480 23456',
      email: 'contractor@apexinfra.in',
      area: 'Ward 12 (Jubilee Enclave) & Ward 15 (Madhapur)',
      rating: 4.8,
      active_jobs: 0,
      completed_jobs: 0,
    },
    {
      id: 'CTR-102',
      name: 'Deccan Roadways & Civils Ltd',
      contact: '+91 94401 88990',
      email: 'works@deccanroadways.com',
      area: 'Ward 08 (Banjara Hills) & Ward 07 (Begumpet)',
      rating: 4.6,
      active_jobs: 0,
      completed_jobs: 0,
    },
    {
      id: 'CTR-103',
      name: 'Urban Surface Dynamics Tech',
      contact: '+91 91234 56789',
      email: 'info@urbansurface.in',
      area: 'Ward 04 (Charminar Old City) & Ward 19',
      rating: 4.7,
      active_jobs: 0,
      completed_jobs: 0,
    },
  ],
  complaints: [],
  workOrders: [],
  verifications: [],
};

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), 'utf-8');
console.log('✓ UrbanLens Engine: Database initialized with clean zero-data at:', DB_FILE);
