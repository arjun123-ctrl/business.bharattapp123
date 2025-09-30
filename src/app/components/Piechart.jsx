// PieChart.js
import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Register required elements and plugins
ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChart = ({Amounts}) => {
  const data = {
    labels: ['Total', 'Paid', 'Pending'],
    datasets: [
      {
        label: 'Rs',
        data: Amounts,
        backgroundColor: [
          'rgba(0, 123, 255, 0.6)',  // Bright Blue
          'rgba(40, 167, 69, 0.6)',  // Bright Green
          'rgba(255, 193, 7, 0.6)',  // Bright Yellow
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      datalabels: {
        color: '#fff',
        font: {
          weight: 'bold',
        },
        formatter: (value) => value, // Display the value on each slice
      },
    },
  };

  return <Pie data={data} options={options} />;
};

export default PieChart;
