import React, { useEffect, useState } from "react";
import axios from "../api/axios";

const TeamManagement = () => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", members: [] });
  const [loading, setLoading] = useState(false);

  const fetchTeams = async () => {
    setLoading(true);
    const res = await axios.get("/api/teams");
    setTeams(res.data);
    setLoading(false);
  };
  const fetchUsers = async () => {
    const res = await axios.get("/api/users");
    setUsers(res.data.filter((u) => u.role === "technician"));
  };
  useEffect(() => {
    fetchTeams();
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleMembersChange = (e) => {
    const value = Array.from(e.target.selectedOptions, (o) => Number(o.value));
    setForm({ ...form, members: value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post("/api/teams", form);
    setForm({ name: "", description: "", members: [] });
    fetchTeams();
  };
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Team Management</h2>
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2 flex-wrap">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Team Name"
          required
          className="input input-bordered"
        />
        <input
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="input input-bordered"
        />
        <select
          multiple
          name="members"
          value={form.members}
          onChange={handleMembersChange}
          className="select select-bordered h-32"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          Add Team
        </button>
      </form>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Members</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{t.description}</td>
                <td>{t.members.map((m) => m.name).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TeamManagement;
