import React, { useEffect, useState } from "react";
import axios from "../api/axios";

const TechnicianCalendar = () => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [techs, setTechs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTechs = async () => {
    setLoading(true);
    const res = await axios.get("/api/calendar/technicians", {
      params: { date },
    });
    setTechs(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTechs();
    // eslint-disable-next-line
  }, [date]);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Technician Calendar</h2>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="input input-bordered mb-4"
      />
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Assigned Requests</th>
            </tr>
          </thead>
          <tbody>
            {techs.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{t.email}</td>
                <td>{t.assignedRequests.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TechnicianCalendar;
