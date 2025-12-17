import { useState, useEffect } from 'react';

const LatencyMonitor = () => {
    const [latency, setLatency] = useState(null);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const handleLatencyUpdate = (event) => {
            setLatency(event.detail);
            // Auto-show when new data arrives if hidden? No, keep user preference.
        };

        window.addEventListener('api-latency', handleLatencyUpdate);
        return () => window.removeEventListener('api-latency', handleLatencyUpdate);
    }, []);

    if (latency === null) return null;

    const getColor = (ms) => {
        if (ms < 200) return '#10b981'; // Green
        if (ms < 500) return '#f59e0b'; // Orange
        return '#ef4444'; // Red
    };

    return (
        <div
            onClick={() => setVisible(!visible)}
            style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                zIndex: 9999,
                background: 'rgba(15, 23, 42, 0.9)',
                backdropFilter: 'blur(4px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '9999px',
                padding: visible ? '6px 12px' : '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                color: 'white',
                fontFamily: 'monospace',
                fontSize: '12px',
                fontWeight: 600
            }}
            title="Toggle Latency Monitor"
        >
            <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: getColor(latency),
                boxShadow: `0 0 8px ${getColor(latency)}`
            }} />

            {visible && (
                <span>{latency}ms</span>
            )}
        </div>
    );
};

export default LatencyMonitor;
