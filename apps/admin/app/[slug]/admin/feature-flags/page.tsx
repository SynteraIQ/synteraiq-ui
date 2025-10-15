/**
 * Feature Flags Admin Page
 * 
 * Manage feature flags with real-time updates and audit logging
 */

import { Metadata } from 'next';
import { FeatureFlagsManagementView } from './views/FeatureFlagsManagementView';

export const metadata: Metadata = {
  title: 'Feature Flags - Admin | SynteraIQ',
  description: 'Manage feature flags and control system features',
};

export default function FeatureFlagsPage() {
  return <FeatureFlagsManagementView />;
}

