import React from 'react';
import { render, screen } from '@testing-library/react';
import { DonutChart } from './DonutChart';

const mockData = [
  { name: 'In Progress', value: 3 },
  { name: 'Completed', value: 2 },
  { name: 'Pending', value: 1 }
];

describe('DonutChart', () => {
  it('renders center text correctly', () => {
    render(
      <DonutChart
        data={mockData}
        centerText={{
          value: 6,
          label: 'Total'
        }}
        height={300}
      />
    );

    // Check if center text is rendered
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
  });

  it('renders without center text', () => {
    render(
      <DonutChart
        data={mockData}
        height={300}
      />
    );

    // Should not have center text
    expect(screen.queryByText('Total')).not.toBeInTheDocument();
  });

  it('renders with custom colors', () => {
    const customColors = ['#FF0000', '#00FF00', '#0000FF'];
    
    render(
      <DonutChart
        data={mockData}
        colors={customColors}
        centerText={{
          value: 6,
          label: 'Total'
        }}
        height={300}
      />
    );

    expect(screen.getByText('6')).toBeInTheDocument();
  });
}); 