import React, { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import './pieChartBox.scss';
import { Typography } from '@mui/material';

interface CategoryCount {
  categoryId: number;
  description: string;
  totalAmount: number;
}

const PieChartBoxReturn: React.FC = () => {
  const [data, setData] = useState<CategoryCount[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        
const token = localStorage.getItem('token');

console.log('Token:', token); // Log the token to check if it's being retrieved correctly
        const response = await fetch('http://localhost:9191/adminuser/exhibitChild/return-child-counts',{
          
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      
            }); // Update with your actual API endpoint
        const result: CategoryCount[] = await response.json();
        setData(result);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  // Function to get color based on category description
  const getColor = (category: string) => {
    switch (category) {
      case 'Drug':
        return '#0088FE';
      case 'Money':
        return '#00C49F';
      case 'Weapon':
        return '#FFBB28';
      case 'Vehicle':
        return '#FF8042';
      case 'Special':
        return '#A28EFF';
      case 'Wild Animal':
        return '#FF6666';
      default:
        return '#8884d8'; // Default color
    }
  };

  // Transform the data to match the expected format for the pie chart
  const chartData = data.map(item => ({    
    name: item.description,
    value: item.totalAmount,
    color: getColor(item.description), // Call getColor after it's defined
  }));

  return (
    <div className="pieChartBox">
      <div className="chart">        
      <Typography variant='body1' fontWeight={600}>Exhibit Return in Pie Chart</Typography>
        <ResponsiveContainer style={{
          alignItems:'center',
          marginTop:"20px",
        }} >
          <PieChart>
            <Tooltip  />
            <Pie
              data={chartData}
              // innerRadius={"0%"}
              outerRadius={"100%"}
              // paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="options">
        {chartData.map(item => (
          <div className="option" key={item.name}>
            <div className="title">
              <div className="dot" style={{ width:50 ,backgroundColor: item.color }} />
              <span>{item.name}</span>
            </div>
            <span>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChartBoxReturn;