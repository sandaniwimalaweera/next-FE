export interface DataModel {
  id: string;
  version: string;
  title: string;
  description: string;
}

export const SAMPLE_DATA_MODELS: DataModel[] = [
  {
    version: '1.0.0',
    id: '10001',
    title: 'Customer Profile Model',
    description: 'Comprehensive model for customer demographic and behavioral data including personal information, preferences, and interaction history.'
  },
  {
    version: '1.0.0',
    id: '10002',
    title: 'Product Catalog Model',
    description: 'Structured model for product information including categories, specifications, pricing, and inventory data.'
  },
  {
    version: '1.0.0',
    id: '10003',
    title: 'Transaction History Model',
    description: 'Detailed model for tracking customer transactions, payment methods, and purchase history.'
  },
  {
    version: '1.0.0',
    id: '10004',
    title: 'User Activity Model',
    description: 'Model capturing user interactions, session data, and engagement metrics across platforms.'
  },
  {
    version: '1.0.0',
    id: '10005',
    title: 'Inventory Management Model',
    description: 'Model for tracking stock levels, warehouse locations, and supply chain data.'
  },
  {
    version: '1.0.0',
    id: '10006',
    title: 'Marketing Campaign Model',
    description: 'Model for campaign performance metrics, target audience data, and marketing channel analytics.'
  },
  {
    version: '1.0.0',
    id: '10007',
    title: 'Customer Support Model',
    description: 'Model for tracking support tickets, customer inquiries, and resolution metrics.'
  },
  {
    version: '1.0.0',
    id: '10008',
    title: 'Financial Transaction Model',
    description: 'Model for financial data including transactions, balances, and payment processing information.'
  },
  {
    version: '1.0.0',
    id: '10009',
    title: 'User Authentication Model',
    description: 'Model for user credentials, access levels, and security-related data.'
  },
  {
    version: '1.0.0',
    id: '10010',
    title: 'Analytics Dashboard Model',
    description: 'Model for business intelligence data including KPIs, metrics, and performance indicators.'
  }
]; 