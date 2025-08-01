export interface Policy {
  id: string;
  title: string;
  description: string;
  scopes: string[];
  updateDate: string;
  color: string;
}

export const SAMPLE_POLICIES: Policy[] = [
  {
    id: '1',
    title: 'Customer Data Retention Policy 1',
    description: 'Retain customer-related records for 5 years after the account is closed to comply with regulations.',
    scopes: ['API'],
    updateDate: '23 Nov, 2024',
    color: 'orange'
  },
  {
    id: '2',
    title: 'Marketing Data Usage Policy 2',
    description: 'Guidelines for using customer data for marketing campaigns, ensuring privacy compliance.',
    scopes: ['API'],
    updateDate: '10 Dec, 2024',
    color: 'green'
  },
  {
    id: '3',
    title: 'Employee Data Access Policy 3',
    description: 'Rules for accessing employee information, emphasizing confidentiality and need-to-know basis.',
    scopes: ['API'],
    updateDate: '15 Jan, 2025',
    color: 'blue'
  },
  {
    id: '4',
    title: 'Website Cookie Policy 4',
    description: 'Details on how website cookies are used, user consent requirements, and opt-out options.',
    scopes: ['API'],
    updateDate: '01 Feb, 2025',
    color: 'orange'
  },
  {
    id: '5',
    title: 'Third-Party Data Sharing Policy 5',
    description: 'Regulations for sharing data with external vendors and partners.',
    scopes: ['API'],
    updateDate: '20 Feb, 2025',
    color: 'green'
  },
  {
    id: '6',
    title: 'Data Encryption Standards Policy 6',
    description: 'Mandatory encryption standards for sensitive data at rest and in transit.',
    scopes: ['API'],
    updateDate: '05 Mar, 2025',
    color: 'blue'
  },
  {
    id: '7',
    title: 'Data Backup and Recovery Policy 7',
    description: 'Procedures for regular data backups and disaster recovery planning.',
    scopes: ['API'],
    updateDate: '18 Mar, 2025',
    color: 'orange'
  },
  {
    id: '8',
    title: 'Data Breach Notification Policy 8',
    description: 'Steps to be taken in case of a data breach, including notification procedures.',
    scopes: ['API'],
    updateDate: '01 Apr, 2025',
    color: 'green'
  },
  {
    id: '9',
    title: 'Data Minimization Policy 9',
    description: 'Guidelines for collecting only the necessary data for specific purposes.',
    scopes: ['API'],
    updateDate: '15 Apr, 2025',
    color: 'blue'
  },
  {
    id: '10',
    title: 'Analytics Data Anonymization Policy 10',
    description: 'Methods for anonymizing data used in analytics to protect individual privacy.',
    scopes: ['API'],
    updateDate: '30 Apr, 2025',
    color: 'orange'
  }
];
