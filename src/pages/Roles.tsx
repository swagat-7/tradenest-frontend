import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Member {
  id: string;
  name: string;
  email: string;
  role?: string;
}

const Team = () => {
  const [team, setTeam] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch team members from backend
  const fetchTeam = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/roles`);
      const data = await res.json();
      setTeam(data);
    } catch (error) {
      console.error("Error fetching team:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [Role, setRole] = useState("");

  const addMember = async () => {
    if (!name || !email) return;

    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/roles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role: Role })
      });

      if (res.ok) {
        fetchTeam(); // Refresh list
        setName("");
        setEmail("");
        setRole("");
      }
    } catch (error) {
      console.error("Error adding member:", error);
    }
  };

  const removeMember = async (id: string) => {
    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/roles/${id}`, { method: 'DELETE' });
      fetchTeam(); // Refresh list
    } catch (error) {
      console.error("Error removing member:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground">
            Manage who has access to the console
          </p>
        </div>

        {/* Add member */}
        <div className="glass-card p-4 rounded-xl flex gap-3 items-center">
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            placeholder="Role"
            value={Role}
            onChange={(e) => setRole(e.target.value)}
          />
          <Button onClick={addMember}>Add</Button>
        </div>

        {/* Team table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="table-header p-4 text-left">Name</th>
                <th className="table-header p-4 text-left">Email</th>
                <th className="table-header p-4 text-left">Role</th>
                <th className="table-header p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {team.map((member) => (
                <tr key={member.id} className="hover:bg-muted/30">
                  <td className="p-4">{member.name}</td>
                  <td className="p-4 text-muted-foreground">
                    {member.email}
                  </td>
                  <td className="p-4">{member.role}</td>
                  <td className="p-4 text-right">
                    {member.name !== "Admin" && (
                      <Button
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => removeMember(member.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Team;