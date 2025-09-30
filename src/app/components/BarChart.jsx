// components/BarChart.js

import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const BarChart = ({labels,label,dataSet}) => {
  const data = {
    labels: labels,
    datasets: [
      {
        label: 'Sales',
        data: dataSet,
        backgroundColor: 'yellow', // Tailwind green-500 with opacity
        borderColor: 'black', // Tailwind green-500
        borderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
        legend: {
            display: true,
            position: 'top',
            labels: {
              color: 'white', // Set legend text color to white
            },
          },
      title: {
        display: true,
        text: label,
      },
      animation: {
        duration: 1500, // Animation duration in milliseconds
        easing: 'easeOutBounce', // Animation easing function
      },
      scales: {
        x: {
          ticks: {
            color: 'white', // Set x-axis labels color to white
          },
        },
        y: {
          ticks: {
            color: 'white', // Set y-axis labels color to white
          },
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default BarChart;
