import React, { useState, useEffect } from 'react';
import "./App.css";

function App() {
  const [notifications, setNotifications] = useState([]);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnlYVkIjoiaHR0Y2RovLzIwN0NDNC1Nbi4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJ2YXTNYXRoYTA2Rmd0YW1sNnlsRmdsZndvMndiN3NjeE4wMiwifQ.IjoXNzgxNjg1LCJpc3MiOiJBZm1idmZzcmQ0TVkyNjE4Miwic2I2ZpZXMzMGU2ZndhM1pdGVIwN20TUyLTkyNjdjWQ2ODc1Mzy5YTk1YTk0IiwibG9jY_IjoizW4tSU4iLCJpZ2FmZg0fOagkgbmF0Y2hpIHM1bWbWUiOiJ2YXNTYXRjSBuyXRjaGkgZgKgcgyIsInJvBGx0byI6IjEzMTkyWNJZXNzQ29kZSI6Imp1RnBodiIsImNsaWV0b01tTNGUwZS00MDY4LThSTHioTYtNjViNjA5YTZTZHM1MDljiwiy2xpZW50VU02VjcmQjZFYXp_ZHBTc2ZHZHBTYjcyJ9.catAug9JkEUW-NELCG8cPt12WK5A-1esHscD2MZ9s78"; 

  useEffect(() => {
    setLoading(true);
    let url = `http://4.224.186.213/evaluation-service/notifications?limit=${limit}&page=${page}`;
    if (typeFilter) {
      url += `&notification_type=${typeFilter}`;
    }

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      }
    })
    .then(response => response.json())
    .then(data => {
      // Safely grab the notifications array list
      const rawList = data.notifications || data || [];
      
      // Stage 1 Sorting Logic: Placement (3) > Result (2) > Event (1)
      const sorted = [...rawList].sort((a, b) => {
        const weights = { "Placement": 3, "Result": 2, "Event": 1 };
        
        // This fixed line safely reads both "Type" and "type" keys
        const typeA = a.Type || a.type || "";
        const typeB = b.Type || b.type || "";

        const weightA = weights[typeA] || 0;
        const weightB = weights[typeB] || 0;
        
        if (weightB !== weightA) {
          return weightB - weightA;
        }
        
        const timeA = new Date(a.Timestamp || a.timestamp || 0);
        const timeB = new Date(b.Timestamp || b.timestamp || 0);
        return timeB - timeA;
      });
      
      setNotifications(sorted);
      setLoading(false);
    })
    .catch(err => {
      console.error("Error fetching data:", err);
      setLoading(false);
    });
  }, [limit, page, typeFilter, token]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '650px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: '#333', marginBottom: '5px' }}>Priority Inbox Portal</h2>
      <p style={{ textAlign: 'center', color: '#666', fontSize: '14px', marginTop: '0' }}>Stage 1 & 2 Evaluation Dashboard</p>
      
      <div style={{ display: 'flex', gap: '10px', background: '#eee', padding: '15px', borderRadius: '8px', marginBottom: '15px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div>
          <label style={{ marginRight: '5px', fontWeight: 'bold' }}>Show Count:</label>
          <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} style={{ padding: '5px', borderRadius: '4px', cursor: 'pointer' }}>
            <option value={10}>Top 10</option>
            <option value={15}>Top 15</option>
            <option value={20}>Top 20</option>
          </select>
        </div>

        <div>
          <label style={{ marginRight: '5px', fontWeight: 'bold' }}>Filter Type:</label>
          <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }} style={{ padding: '5px', borderRadius: '4px', cursor: 'pointer' }}>
            <option value="">All Notifications</option>
            <option value="Placement">Placement Only</option>
            <option value="Result">Result Only</option>
            <option value="Event">Event Only</option>
          </select>
        </div>

        <div>
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Prev</button>
          <span style={{ margin: '0 10px', fontWeight: 'bold' }}>Page {page}</span>
          <button disabled={notifications.length < limit} onClick={() => setPage(p => p + 1)} style={{ padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Next</button>
        </div>
      </div>

      <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', minHeight: '200px' }}>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Updating dashboard records...</p>
        ) : notifications.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>No active records match the selected options.</p>
        ) : (
          <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
            {notifications.map((notif, index) => {
              const currentType = notif.Type || notif.type;
              const currentMessage = notif.Message || notif.message;
              const currentTimestamp = notif.Timestamp || notif.timestamp;
              const borderColors = { 'Placement': '#4CAF50', 'Result': '#2196F3', 'Event': '#FF9800' };

              return (
                <li key={notif.ID || notif.id || index} style={{
                  background: '#fff',
                  margin: '12px 0',
                  padding: '15px',
                  borderRadius: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  borderLeft: `5px solid ${borderColors[currentType] || '#ccc'}`
                }}>
                  <span style={{
                    fontWeight: 'bold',
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    color: borderColors[currentType] || '#333'
                  }}>
                    {currentType}
                  </span>
                  <p style={{ margin: '5px 0', color: '#333', fontSize: '15px' }}>{currentMessage}</p>
                  <span style={{ fontSize: '11px', color: '#999' }}>
                    {new Date(currentTimestamp).toLocaleString()}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;