import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, LineElement, PointElement } from 'chart.js';

Chart.register(CategoryScale, LinearScale, LineElement, PointElement);

function ForecastChart({ productId, past, future }) {
  const labels = [...Array(past.length + future.length).keys()];
  const pastLabels = labels.slice(0, past.length).map(i => `D-${past.length - i}`);
  const futureLabels = labels.slice(past.length).map(i => `D+${i - past.length + 1}`);

  return (
    <div style={{ marginTop: '20px' }}>
      <Line
        data={{
          labels: [...pastLabels, ...futureLabels],
          datasets: [
            {
              label: 'Past Sales',
              data: past,
              borderColor: 'blue',
              fill: false
            },
            {
              label: 'Forecast',
              data: [...Array(past.length).fill(null), ...future],
              borderColor: 'orange',
              borderDash: [5, 5],
              fill: false
            }
          ]
        }}
        options={{
          responsive: true,
          plugins: {
            legend: {
              position: 'top',
            }
          }
        }}
      />
    </div>
  );
}

export default ForecastChart;
