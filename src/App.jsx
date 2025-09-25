import React, { useEffect, useState, useMemo } from "react";
import "./App.css"; // import CSS thuần

export default function App() {
  const [city, setCity] = useState("Hanoi");
  const [units, setUnits] = useState("metric");
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const API_KEY = `18d09873253849324040c216d1357f1b`; 

  useEffect(() => {
    fetchForecast();
  }, []);

  async function fetchForecast(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!API_KEY) {
      setError("Chưa có API key.");
      return;
    }

    setLoading(true);
    setError(null);
    setForecast(null);

    const q = encodeURIComponent(city.trim());
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${q}&appid=${API_KEY}&units=${units}&lang=vi`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} - ${text}`);
      }
      const data = await res.json();
      setForecast(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const grouped = useMemo(() => {
    if (!forecast || !forecast.list) return {};
    return forecast.list.reduce((acc, item) => {
      const day = item.dt_txt.split(" ")[0];
      if (!acc[day]) acc[day] = [];
      acc[day].push(item);
      return acc;
    }, {});
  }, [forecast]);

  return (
    <div className="app">
      <div className="card">
        <h1>Weather Forecast</h1>

        <form onSubmit={fetchForecast} className="form">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Nhập tên thành phố (Hanoi, London...)"
          />

          <select
            value={units}
            onChange={(e) => setUnits(e.target.value)}
          >
            <option value="metric">Metric (°C)</option>
            <option value="standard">Standard (K)</option>
            <option value="imperial">Imperial (°F)</option>
          </select>

          <button type="submit">Tìm</button>
        </form>

        {error && <div className="error">Lỗi: {String(error)}</div>}
        {loading && <div>Đang tải dữ liệu...</div>}

        {!loading && forecast && (
          <div>
            <div className="city-info">
              <strong>
                Thành phố: {forecast.city.name}, {forecast.city.country}
              </strong>
              <div className="muted">Tổng records: {forecast.cnt}</div>
            </div>

            <div className="day-list">
              {Object.keys(grouped).map((day) => (
                <DayGroup key={day} day={day} items={grouped[day]} units={units} />
              ))}
            </div>

            <div className="table-wrapper">
              <h3>Tất cả bản ghi</h3>
              <table>
                <thead>
                  <tr>
                    <th>Thời gian</th>
                    <th>Nhiệt độ</th>
                    <th>Thời tiết</th>
                    <th>Độ ẩm</th>
                    <th>Gió</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.list.map((it, idx) => (
                    <tr key={idx}>
                      <td>{it.dt_txt}</td>
                      <td>{formatTemp(it.main.temp, units)}</td>
                      <td>{it.weather[0].description}</td>
                      <td>{it.main.humidity}%</td>
                      <td>{it.wind.speed} m/s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!forecast && !loading && (
          <div className="muted">Chưa có dữ liệu. Nhập tên thành phố và bấm Tìm.</div>
        )}
      </div>

      <footer className="footer">
        Dữ liệu từ OpenWeatherMap. Đây là ví dụ cơ bản — có thể mở rộng thêm.
      </footer>
    </div>
  );
}

function DayGroup({ day, items, units }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="day-group">
      <div className="day-header">
        <div>
          <div className="day-title">{day}</div>
          <div className="muted">{items.length} bản ghi</div>
        </div>
        <button onClick={() => setOpen((s) => !s)}>
          {open ? "Thu gọn" : "Mở"}
        </button>
      </div>

      {open && (
        <div className="day-items">
          {items.map((it, i) => (
            <div key={i} className="day-item">
              <div>{it.dt_txt.split(" ")[1]}</div>
              <div className="temp">{formatTemp(it.main.temp, units)}</div>
              <div>{it.weather[0].description}</div>
              <div className="muted">Độ ẩm: {it.main.humidity}% | Gió: {it.wind.speed} m/s</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatTemp(t, units) {
  if (units === "metric") return `${Math.round(t)}°C`;
  if (units === "imperial") return `${Math.round(t)}°F`;
  return `${Math.round(t)}K`;
}
