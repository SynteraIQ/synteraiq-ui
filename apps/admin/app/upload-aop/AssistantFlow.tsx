'use client';

import { Flow, FlowHeader } from '@synteraiq/design-system';
import React from 'react';
import { navigationFlowOptions } from '../../shared/flows/NavigationFlow';

export default function AssistantFlow() {
  return (
    <div className="space-y-3">
      <Flow options={navigationFlowOptions} />
    </div>
  );
}