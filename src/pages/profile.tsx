import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Building2,
  Bell,
  Shield,
  CreditCard,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [team, setTeam] = useState<{ id: string; name: string; email: string; role: string; avatar?: string }[]>([]);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    password: "",
    role: ""
  });
  const [profile, setProfile] = useState({ firstName: "Sarah", lastName: "Mitchell", email: "sarah@tradenest.com", phone: "+1 (555) 123-4567", role: "Sales Manager" });
  const [company, setCompany] = useState({ name: "TradeNest Inc.", industry: "Technology", size: "50-100 employees", address: "123 Business Ave, Suite 456" });
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    emailAlerts: true, pushAlerts: true, newLeadAlert: true, dealUpdates: true, weeklyReports: true, lowStockAlerts: false
  });

  const [editMember, setEditMember] = useState<{
    id: string | null;
    name: string;
    email: string;
    role: string;
  }>({
    id: null,
    name: "",
    email: "",
    role: ""
  });

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) {
      currentUserId = JSON.parse(storedUser).id;
    }

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${currentUserId}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.name) {
          const firstName = data.name ? data.name.split(' ')[0] : '';
          const lastName = data.name ? data.name.substring(firstName.length).trim() : '';
          setProfile({ firstName, lastName, email: data.email || '', phone: data.phone || '', role: data.role || '' });
          if (data.company) {
            setCompany({ name: data.company.name || '', industry: data.company.industry || '', size: data.company.size || '', address: data.company.address || '' });
          }
          if (data.notifications) {
            setNotifications(data.notifications);
          }
        }
      })
      .catch(err => console.error("Error fetching profile", err));

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/team`)
      .then(res => res.json())
      .then(data => setTeam(data))
      .catch(console.error);
  }, []);

  const saveProfile = () => {
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) currentUserId = JSON.parse(storedUser).id;

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${currentUserId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `${profile.firstName} ${profile.lastName}`, email: profile.email, phone: profile.phone, role: profile.role })
    }).then(() => toast({ title: "Saved", description: "Profile changes have been saved." }));
  };

  const saveCompany = () => {
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) currentUserId = JSON.parse(storedUser).id;

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/company/${currentUserId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(company)
    }).then(() => toast({ title: "Saved", description: "Company details updated successfully." }));
  };

  const updateNotification = (key: string, value: boolean) => {
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) currentUserId = JSON.parse(storedUser).id;

    const newNotifs = { ...notifications, [key]: value };
    setNotifications(newNotifs);
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${currentUserId}/notifications`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNotifs)
    }).then(() => toast({ title: "Notification Updated", description: "Notification settings saved." }));
  };

  const updatePassword = () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast({ title: "Error", description: "Passwords do not match", variant: "destructive" });
    }
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) currentUserId = JSON.parse(storedUser).id;

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${currentUserId}/password`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword })
    }).then(async (res) => {
      if (!res.ok) throw new Error(JSON.parse(await res.text()).error);
      toast({ title: "Password Updated", description: "Your password has been updated." });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }).catch(e => toast({ title: "Error", description: (e as Error).message, variant: "destructive" }));
  };

  const enable2FA = () => {
    const storedUser = sessionStorage.getItem("user");
    let currentUserId = 1;
    if (storedUser) currentUserId = JSON.parse(storedUser).id;

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${currentUserId}/2fa`, { method: 'POST' })
      .then(() => toast({ title: "2FA Enabled", description: "Two-factor authentication enabled." }));
  };

  const addTeamMember = () => {
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/team`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMember)
    }).then(res => res.json()).then(data => {
      setTeam([...team, data]);
      toast({ title: "Member Invited", description: "The invitation has been sent." });
      setIsInviteOpen(false);
      setNewMember({ name: "", email: "", password: "", role: "" });
    });
  };

  const updateTeamMember = () => {
    if (editMember.id === null) return;
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/team/${editMember.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: editMember.role })
    }).then(res => res.json()).then(data => {
      setTeam(team.map(m => m.id === data.id ? data : m));
      toast({ title: "Member Updated", description: "Team member updated successfully." });
      setIsEditOpen(false);
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account and application preferences
          </p>
        </div>

        {/* Settings Tabs */}
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="profile" className="gap-2">
              <User className="w-4 h-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="company" className="gap-2">
              <Building2 className="w-4 h-4" />
              Company
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <Shield className="w-4 h-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="billing" className="gap-2">
              <CreditCard className="w-4 h-4" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="team" className="gap-2">
              <Users className="w-4 h-4" />
              Team
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Profile Information</h3>

              <div className="flex items-center gap-6 mb-6">
                <Avatar className="w-20 h-20">
                  <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=sarah" />
                  <AvatarFallback>SM</AvatarFallback>
                </Avatar>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toast({
                        title: "Change Photo",
                        description: "Photo upload action triggered.",
                      })
                    }
                  >
                    Change Photo
                  </Button>
                  <p className="text-sm text-muted-foreground mt-1">
                    JPG, PNG or GIF. Max 2MB
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" value={profile.role} onChange={(e) => setProfile({ ...profile, role: e.target.value })} />
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={saveProfile}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Company Tab */}
          <TabsContent value="company" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Company Details</h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input id="companyName" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry</Label>
                  <Input id="industry" value={company.industry} onChange={(e) => setCompany({ ...company, industry: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="size">Company Size</Label>
                  <Input id="size" value={company.size} onChange={(e) => setCompany({ ...company, size: e.target.value })} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={company.address}
                    onChange={(e) => setCompany({ ...company, address: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={saveCompany}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">
                Notification Preferences
              </h3>

              <div className="space-y-6">
                {[
                  { label: "Email notifications", key: "emailAlerts", description: "Receive email updates about your account" },
                  { label: "Push notifications", key: "pushAlerts", description: "Receive push notifications on your devices" },
                  { label: "New lead alerts", key: "newLeadAlert", description: "Get notified when new leads are assigned to you" },
                  { label: "Deal updates", key: "dealUpdates", description: "Receive updates when deals progress through stages" },
                  { label: "Weekly reports", key: "weeklyReports", description: "Receive weekly performance summary emails" },
                  { label: "Low stock alerts", key: "lowStockAlerts", description: "Get notified when inventory is running low" },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <Switch
                      checked={!!notifications[item.key]}
                      onCheckedChange={(val) => updateNotification(item.key, val)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Password</h3>

              <div className="grid gap-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    Confirm New Password
                  </Label>
                  <Input id="confirmPassword" type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button
                  onClick={updatePassword}
                >
                  Update Password
                </Button>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">
                Two-Factor Authentication
              </h3>
              <p className="text-muted-foreground mb-4">
                Add an extra layer of security to your account
              </p>
              <Button
                variant="outline"
                onClick={enable2FA}
              >
                Enable 2FA
              </Button>
            </div>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Current Plan</h3>
              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div>
                  <p className="font-semibold text-lg">Business Pro</p>
                  <p className="text-muted-foreground">
                    $99/month · Billed annually
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate('/billing')}
                >
                  View Billing Details
                </Button>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
              <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-400 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">VISA</span>
                </div>
                <div>
                  <p className="font-medium">•••• •••• •••• 4242</p>
                  <p className="text-sm text-muted-foreground">
                    Expires 12/2025
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => navigate('/billing')}
              >
                Manage Payment Methods
              </Button>
            </div>
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Team Members</h3>
                <Button
                  size="sm"
                  onClick={() => setIsInviteOpen(true)}
                >
                  Invite Member
                </Button>
              </div>

              <div className="space-y-4">
                {team.map((member, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.avatar || member.name.toLowerCase()}`} />
                        <AvatarFallback>
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {member.role}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditMember({
                            id: member.id,
                            name: member.name,
                            email: member.email,
                            role: member.role
                          });
                          setIsEditOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Invite Member Dialog */}
            <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Invite Team Member</DialogTitle>
                  <DialogDescription>
                    Add a new member to your team. They'll receive login credentials.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberName">Name</Label>
                    <Input
                      id="memberName"
                      placeholder="John Doe"
                      value={newMember.name}
                      onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="memberEmail">Email</Label>
                    <Input
                      id="memberEmail"
                      type="email"
                      placeholder="john@tradenest.com"
                      value={newMember.email}
                      onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="memberPassword">Temporary Password</Label>
                    <Input
                      id="memberPassword"
                      type="password"
                      placeholder="Enter temporary password"
                      value={newMember.password}
                      onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="memberRole">Role</Label>
                    <Select
                      value={newMember.role}
                      onValueChange={(value) => setNewMember({ ...newMember, role: value })}
                    >
                      <SelectTrigger id="memberRole">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Sales Rep">Sales Rep</SelectItem>
                        <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                        <SelectItem value="Viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsInviteOpen(false);
                      setNewMember({ name: "", email: "", password: "", role: "" });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (!newMember.name || !newMember.email || !newMember.password || !newMember.role) {
                        toast({
                          title: "Missing Information",
                          description: "Please fill in all fields.",
                          variant: "destructive"
                        });
                        return;
                      }
                      addTeamMember();
                    }}
                  >
                    Send Invitation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Edit Member Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Edit Team Member</DialogTitle>
                  <DialogDescription>
                    Update member information and role.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="editMemberName">Name</Label>
                    <Input
                      id="editMemberName"
                      value={editMember.name}
                      onChange={(e) => setEditMember({ ...editMember, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editMemberEmail">Email</Label>
                    <Input
                      id="editMemberEmail"
                      type="email"
                      value={editMember.email}
                      onChange={(e) => setEditMember({ ...editMember, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editMemberRole">Role</Label>
                    <Select
                      value={editMember.role}
                      onValueChange={(value) => setEditMember({ ...editMember, role: value })}
                    >
                      <SelectTrigger id="editMemberRole">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Sales Rep">Sales Rep</SelectItem>
                        <SelectItem value="Sales Manager">Sales Manager</SelectItem>
                        <SelectItem value="Viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditOpen(false);
                      setEditMember({ id: null, name: "", email: "", role: "" });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (!editMember.name || !editMember.email || !editMember.role) {
                        toast({
                          title: "Missing Information",
                          description: "Please fill in all fields.",
                          variant: "destructive"
                        });
                        return;
                      }
                      updateTeamMember();
                    }}
                  >
                    Save Changes
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
