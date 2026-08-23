import { useContext } from 'react';
import { Line } from 'react-chartjs-2';
import { createGradient, getThemeColors } from '../../utils/chartUtils';
import { ThemeContext } from '../../theme/ThemeContext.jsx';

const CompaniesRegisterLineChart = ({ labels = [], data = [] }) => {
    const { themeKey } = useContext(ThemeContext);
    const colors = getThemeColors(themeKey);

    const chartData = {
        labels: labels.length > 0 ? labels : ['Jan'],
        datasets: [
            {
                label: 'Registrations',
                data: data.length > 0 ? data : [0],
                borderColor: colors['color-chart-line'],
                backgroundColor: (ctx) => {
                    const chart = ctx.chart;
                    const { ctx: canvasCtx } = chart;
                    return createGradient(
                        canvasCtx,
                        colors['color-chart-area-start'],
                        colors['color-chart-area-end'],
                    );
                },
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: colors['color-chart-line'],
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: colors['color-chart-tooltip-bg'],
                titleColor: colors['color-chart-tooltip-text'],
                bodyColor: colors['color-chart-tooltip-text'],
                borderColor: colors['color-chart-tooltip-border'],
                borderWidth: 1,
            },
        },
        scales: {
            x: {
                grid: { color: colors['color-chart-grid'] },
                ticks: {
                    color: colors['color-chart-tick'],
                    font: {
                        size: 8, // 👈 yahan font size control hoga
                    },
                },
            },
            y: {
                beginAtZero: true,
                ticks: {
                    color: colors['color-chart-tick'],
                    font: {
                        size: 8, // 👈 yahan font size control hoga
                    },
                },
                grid: { display: false },
            },
        },
    };

    return (
        <div style={{ height: '280px', overflowX: 'auto' }}>
            <div style={{ minWidth: `${labels.length * 10}px`, maxWidth: `${labels.length * 50}px`, height: '100%' }}>
                <Line key={themeKey} data={chartData} options={options} />
            </div>
        </div>
    );
};

export default CompaniesRegisterLineChart;

