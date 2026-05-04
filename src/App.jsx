import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Thermometer, Droplets, Wind, LayoutDashboard, Cpu, Info } from 'lucide-react';
import './App.css';

const API_URL = "https://api.thingspeak.com/channels/3305507/feeds.json?api_key=R47CT6XHR8L2VA3X&results=20";

function App() {
    const [data, setData] = useState([]);
    const [latest, setLatest] = useState({ temp: '--', hum: '--', gas: '--', status: '--' });
    const [activeTab, setActiveTab] = useState('dashboard');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(API_URL);
                const json = await res.json();

                const formattedData = json.feeds.map(feed => ({
                    time: feed.created_at.slice(11, 19),
                    temp: Number(feed.field1) || 0,
                    humidity: Number(feed.field2) || 0,
                    gas: Number(feed.field3) || 0,
                }));

                setData(formattedData);

                if (formattedData.length > 0) {
                    const lastEntry = formattedData[formattedData.length - 1];
                    let status = lastEntry.gas < 300 ? "Good" : lastEntry.gas < 700 ? "Moderate" : "Poor";

                    setLatest({
                        temp: lastEntry.temp,
                        hum: lastEntry.humidity,
                        gas: lastEntry.gas,
                        status: status
                    });
                }
            } catch (error) {
                console.error("Error fetching ThingSpeak data:", error);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 15000);
        return () => clearInterval(interval);
    }, []);

    const renderGraphAndTable = (dataKey, title, color, unit) => (
        <div className="sensor-section">
            <h3>{title} History</h3>
            <div className="sensor-grid">
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="time" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: color, color: '#f8fafc' }} />
                            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 3, fill: color }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>{title} ({unit})</th>
                        </tr>
                        </thead>
                        <tbody>
                        {[...data].reverse().map((row, idx) => (
                            <tr key={idx}>
                                <td>{row.time}</td>
                                <td style={{ color: color, fontWeight: 'bold' }}>{row[dataKey]}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    return (
        <div className="app-container">
            {/* Sidebar Navigation */}
            <nav className="sidebar">
                <div className="brand">
                    <Activity color="#14b8a6" size={28} />
                    <h2>AQ Dashboard</h2>
                </div>
                <ul className="nav-links">
                    <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
                        <LayoutDashboard size={20} /> Dashboard
                    </li>
                    <li className={activeTab === 'modules' ? 'active' : ''} onClick={() => setActiveTab('modules')}>
                        <Cpu size={20} /> Hardware Modules
                    </li>
                    <li className={activeTab === 'about' ? 'active' : ''} onClick={() => setActiveTab('about')}>
                        <Info size={20} /> About Project
                    </li>
                </ul>
            </nav>

            {/* Main Content Area */}
            <main className="main-content">
                {activeTab === 'dashboard' && (
                    <div className="dashboard-view animate-fade-in">
                        <header>
                            <h1>Real-Time Environment Metrics</h1>
                            <p>Live data stream from ESP32 & ThingSpeak</p>
                        </header>

                        {/* Metric Cards */}
                        <div className="cards-container">
                            <div className="card">
                                <div className="card-header">
                                    <span className="card-title">Temperature</span>
                                    <Thermometer color="#ef4444" size={20} />
                                </div>
                                <div className="card-value">{latest.temp}°C</div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <span className="card-title">Humidity</span>
                                    <Droplets color="#3b82f6" size={20} />
                                </div>
                                <div className="card-value">{latest.hum}%</div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <span className="card-title">Gas Level</span>
                                    <Wind color="#f59e0b" size={20} />
                                </div>
                                <div className="card-value">{latest.gas}</div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <span className="card-title">Air Quality</span>
                                    <Activity color="#14b8a6" size={20} />
                                </div>
                                <div className={`card-value status-${latest.status.toLowerCase()}`}>{latest.status}</div>
                            </div>
                        </div>

                        {renderGraphAndTable("temp", "Temperature", "#ef4444", "°C")}
                        {renderGraphAndTable("humidity", "Humidity", "#3b82f6", "%")}
                        {renderGraphAndTable("gas", "Gas Concentration", "#f59e0b", "ppm")}
                    </div>
                )}

                {activeTab === 'modules' && (
                    <div className="text-section animate-fade-in">
                        <header>
                            <h1>System Architecture & Modules</h1>
                            <p>Technical specifications of the hardware components used in this IoT stack.</p>
                        </header>

                        <div className="info-card">
                            <h3>ESP32 Microcontroller</h3>
                            <p><strong>Working Principle:</strong> The ESP32 is a low-cost, low-power system on a chip (SoC) equipped with dual-core Xtensa 32-bit LX6 microprocessors. It serves as the brain of the project, executing code to sample analog and digital signals from the sensors, format the data, and transmit it over the internet.</p>
                            <p><strong>Key Features:</strong> Built-in Wi-Fi and dual-mode Bluetooth. It operates at 3.3V logic levels.</p>
                            <p><strong>Role in Project:</strong> Handles data acquisition, runs the I2C bus for the OLED display, and manages HTTP POST requests to the ThingSpeak cloud API.</p>
                        </div>

                        <div className="info-card">
                            <h3>MQ2 Gas Sensor</h3>
                            <p><strong>Working Principle:</strong> The MQ2 uses a Tin Dioxide (SnO2) semiconductor layer. In clean air, the SnO2 has high resistance. When exposed to combustible gases or smoke, the resistance decreases. The module measures this voltage drop and outputs a corresponding analog signal.</p>
                            <p><strong>Detection Range:</strong> 300 to 10,000 ppm for gases like LPG, Propane, Methane, Hydrogen, Alcohol, and Smoke.</p>
                            <p><strong>Connections required:</strong> <code>VCC (5V)</code>, <code>GND</code>, and <code>A0</code> (Analog Output connected to an ESP32 ADC pin).</p>
                        </div>

                        <div className="info-card">
                            <h3>DHT11 Temperature & Humidity Sensor</h3>
                            <p><strong>Working Principle:</strong> It consists of a capacitive humidity sensing element and a thermistor for measuring temperature. An internal 8-bit microcontroller processes these raw signals and converts them into a calibrated digital output.</p>
                            <p><strong>Measurement Range:</strong> Humidity from 20% to 80% (with 5% accuracy) and Temperature from 0°C to 50°C (with ±2°C accuracy).</p>
                            <p><strong>Connections required:</strong> <code>VCC (3.3V/5V)</code>, <code>GND</code>, and <code>DATA</code> (connected to an ESP32 digital pin, requiring a pull-up resistor).</p>
                        </div>

                        <div className="info-card">
                            <h3>SH1106 OLED Display</h3>
                            <p><strong>Working Principle:</strong> A 1.3-inch monochrome organic light-emitting diode display. Because it is an OLED, it does not require a backlight, resulting in deep contrast and low power consumption.</p>
                            <p><strong>Communication:</strong> Uses the I2C (Inter-Integrated Circuit) protocol, which is excellent for minimizing wiring overhead on the ESP32.</p>
                            <p><strong>Connections required:</strong> <code>VCC</code>, <code>GND</code>, <code>SDA</code> (Serial Data Line), and <code>SCL</code> (Serial Clock Line).</p>
                        </div>
                    </div>
                )}

                {activeTab === 'about' && (
                    <div className="text-section animate-fade-in">
                        <header>
                            <h1>About The Project</h1>
                            <p>Background, methodology, and future scope of the Air Quality Monitoring System.</p>
                        </header>

                        <div className="info-card">
                            <h3>The Environmental Challenge</h3>
                            <p>Air pollution has become a major environmental and health concern in recent years, especially in urban and industrial areas. Factors such as vehicle emissions, industrial activities, and rapid urbanization have significantly contributed to the deterioration of air quality. Continuous monitoring of environmental conditions is therefore necessary to understand pollution levels and take preventive measures. However, traditional air monitoring systems are expensive, complex, and not easily accessible for small-scale or personal use.</p>
                        </div>

                        <div className="info-card">
                            <h3>The IoT Solution</h3>
                            <p>This project presents the design and implementation of an IoT-based air pollution monitoring system using the ESP32 microcontroller. The system is capable of measuring important environmental parameters such as gas concentration, temperature, and humidity in real time.</p>
                            <p>An MQ2 gas sensor is used to detect harmful gases and smoke present in the air, while a DHT11 sensor is used to measure temperature and humidity. The ESP32 processes the collected data and displays it locally on an SH1106 OLED display, allowing users to view real-time readings directly on the physical device without needing internet access.</p>
                        </div>

                        <div className="info-card">
                            <h3>Cloud Integration</h3>
                            <p>In addition to local monitoring, the system utilizes the built-in WiFi capability of the ESP32 to push telemetry data to the ThingSpeak cloud platform. This allows users to monitor environmental conditions remotely and analyze data over time using graphical representations. The combination of local edge display and cloud integration makes the system highly flexible and user-friendly.</p>
                        </div>

                        <div className="info-card">
                            <h3>Conclusion & Future Scope</h3>
                            <p>The proposed system is low-cost, compact, and easy to implement, making it highly suitable for students, researchers, and small-scale applications. Instead of focusing on highly precise, laboratory-grade gas concentration values, the system uses relative sensor readings to categorize air quality levels (Good, Moderate, Poor), providing a practical and effective solution for real-time awareness.</p>
                            <p>In the future, the system can be further improved by integrating advanced sensors for specific pollutants (like PM2.5 or CO2), dedicated mobile applications, and machine learning-based data analysis techniques to enhance forecasting capabilities.</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;