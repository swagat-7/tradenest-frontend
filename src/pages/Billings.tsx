import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { CreditCard, FileText, CheckCircle, Download } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useEffect, useState } from "react";

const plans = [
  {
    name: "Free",
    price: "₹0",
    description: "For trying out the platform",
    features: ["Leads tracking", "Basic reports"],
  },
  {
    name: "Pro",
    price: "₹2,999 / month",
    description: "For growing sales teams",
    features: [
      "Unlimited leads",
      "Advanced analytics",
      "Team management",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For large organizations",
    features: [
      "Dedicated account manager",
      "Custom integrations",
      "Advanced security",
    ],
  },
];

const invoices = [
  { id: "INV-001", date: "Jan 05, 2026", amount: "₹2,999", status: "Paid" },
  { id: "INV-002", date: "Dec 05, 2025", amount: "₹2,999", status: "Paid" },
  { id: "INV-003", date: "Nov 05, 2025", amount: "₹2,999", status: "Paid" },
  { id: "INV-004", date: "Dec 15, 2025", amount: "₹2,999", status: "Paid" },
  { id: "INV-005", date: "jan 25, 2026", amount: "₹2,999", status: "Paid" }
];

export default function Billing() {
  const { toast } = useToast();
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");

  const [currentSubscription, setCurrentSubscription] = useState({
    plan: "Free",
    status: "Active",
    amount: 0,
    cardLast4: "4242",
    cardExpiryMonth: "08",
    cardExpiryYear: "27"
  });

  const [invoicesData, setInvoicesData] = useState([]);

  useEffect(() => {
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/subscription`)
      .then(res => res.json())
      .then(data => {
        if (data && data.plan) {
          setCurrentSubscription(data);
        }
      })
      .catch(console.error);

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/app-invoices`)
      .then(res => res.json())
      .then(data => setInvoicesData(data))
      .catch(console.error);
  }, []);

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "",
    cardName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
  });

  const handleUpgrade = (planName) => {
    if (planName === "Enterprise") {
      toast({
        title: "Contact Sales",
        description: "Please contact our sales team for Enterprise pricing.",
      });
      return;
    }
    setSelectedPlan(planName);
    setIsUpgradeDialogOpen(true);
  };

  const confirmUpgrade = () => {
    const amount = selectedPlan === "Free" ? 0 : 2999;
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/subscription`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: selectedPlan, amount, status: "Active" })
    })
      .then(res => res.json())
      .then(data => {
        setCurrentSubscription(data);
        toast({
          title: "Plan Upgraded",
          description: `Successfully upgraded to ${selectedPlan} plan.`,
        });
        setIsUpgradeDialogOpen(false);
        setSelectedPlan("");
      });
  };

  const handleUpdatePayment = () => {
    if (
      !paymentDetails.cardNumber ||
      !paymentDetails.cardName ||
      !paymentDetails.expiryMonth ||
      !paymentDetails.expiryYear ||
      !paymentDetails.cvv
    ) {
      toast({
        title: "Missing Information",
        description: "Please fill in all payment details.",
        variant: "destructive",
      });
      return;
    }

    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/subscription`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cardLast4: paymentDetails.cardNumber.slice(-4),
        cardExpiryMonth: paymentDetails.expiryMonth,
        cardExpiryYear: paymentDetails.expiryYear,
        cardName: paymentDetails.cardName
      })
    })
      .then(res => res.json())
      .then(data => {
        setCurrentSubscription(data);
        toast({
          title: "Payment Method Updated",
          description: "Your payment method has been updated successfully.",
        });
        setIsPaymentDialogOpen(false);
        setPaymentDetails({
          cardNumber: "",
          cardName: "",
          expiryMonth: "",
          expiryYear: "",
          cvv: "",
        });
      });
  };

  const handleDownloadInvoice = (invoiceId) => {
    toast({
      title: "Downloading Invoice",
      description: `Invoice ${invoiceId} is being downloaded.`,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* ================= HEADER ================= */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
          <p className="text-muted-foreground">
            Manage your subscription and billing information
          </p>
        </div>

        {/* ================= CURRENT PLAN ================= */}
        <div className="glass-card p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Plan</p>
              <h2 className="text-xl font-semibold mt-1">{currentSubscription.plan} Plan</h2>
              <p className="text-muted-foreground mt-1">
                Billed monthly · Next renewal on <b>Apr 14, 2026</b>
              </p>
            </div>
            <Badge className={`bg-${currentSubscription.status === 'Active' ? 'success' : 'destructive'}/20 text-${currentSubscription.status === 'Active' ? 'success' : 'destructive'} border-${currentSubscription.status === 'Active' ? 'success' : 'destructive'}/30`}>
              {currentSubscription.status}
            </Badge>
          </div>
        </div>

        {/* ================= PLANS ================= */}
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`glass-card p-6 rounded-xl space-y-4 ${plan.name === currentSubscription.plan ? "ring-2 ring-primary/40" : ""
                }`}
            >
              <div>
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="text-muted-foreground text-sm">
                  {plan.description}
                </p>
              </div>

              <p className="text-2xl font-bold">{plan.price}</p>

              <ul className="space-y-2 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.name === currentSubscription.plan ? "secondary" : "default"}
                disabled={plan.name === currentSubscription.plan}
                className="w-full"
                onClick={() => handleUpgrade(plan.name)}
              >
                {plan.name === currentSubscription.plan ? "Current Plan" : plan.name === "Enterprise" ? "Contact Sales" : "Upgrade"}
              </Button>
            </div>
          ))}
        </div>

        {/* ================= PAYMENT METHOD ================= */}
        <div className="glass-card p-6 rounded-xl space-y-4 max-w-xl">
          <h2 className="text-lg font-semibold">Payment Method</h2>

          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-secondary">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="font-medium">Visa ending in {currentSubscription.cardLast4 || "4242"}</p>
              <p className="text-sm text-muted-foreground">Expiry {currentSubscription.cardExpiryMonth || "08"} / {currentSubscription.cardExpiryYear || "27"}</p>
            </div>
          </div>

          <Button variant="outline" onClick={() => setIsPaymentDialogOpen(true)}>
            Update Payment Method
          </Button>
        </div>

        {/* ================= INVOICES ================= */}
        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Invoices</h2>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left p-3">Invoice</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Amount</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {invoicesData.length > 0 ? invoicesData.map((inv) => (
                <tr key={inv.id}>
                  <td className="p-3 font-medium">{inv.id}</td>
                  <td className="p-3 text-muted-foreground">{inv.date}</td>
                  <td className="p-3">{inv.amount}</td>
                  <td className="p-3">
                    <Badge className="bg-success/20 text-success border-success/30">
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownloadInvoice(inv.id)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                  </td>
                </tr>
              )) : invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="p-3 font-medium">{inv.id}</td>
                  <td className="p-3 text-muted-foreground">{inv.date}</td>
                  <td className="p-3">{inv.amount}</td>
                  <td className="p-3">
                    <Badge className="bg-success/20 text-success border-success/30">
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownloadInvoice(inv.id)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ================= UPDATE PAYMENT DIALOG ================= */}
        <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Update Payment Method</DialogTitle>
              <DialogDescription>
                Enter your new card details below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={paymentDetails.cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, "");
                    const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                    setPaymentDetails({ ...paymentDetails, cardNumber: formatted });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardName">Cardholder Name</Label>
                <Input
                  id="cardName"
                  placeholder="John Doe"
                  value={paymentDetails.cardName}
                  onChange={(e) =>
                    setPaymentDetails({ ...paymentDetails, cardName: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiryMonth">Month</Label>
                  <Select
                    value={paymentDetails.expiryMonth}
                    onValueChange={(value) =>
                      setPaymentDetails({ ...paymentDetails, expiryMonth: value })
                    }
                  >
                    <SelectTrigger id="expiryMonth">
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => {
                        const month = String(i + 1).padStart(2, "0");
                        return (
                          <SelectItem key={month} value={month}>
                            {month}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryYear">Year</Label>
                  <Select
                    value={paymentDetails.expiryYear}
                    onValueChange={(value) =>
                      setPaymentDetails({ ...paymentDetails, expiryYear: value })
                    }
                  >
                    <SelectTrigger id="expiryYear">
                      <SelectValue placeholder="YY" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }, (_, i) => {
                        const year = String(new Date().getFullYear() + i).slice(-2);
                        return (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    maxLength={4}
                    value={paymentDetails.cvv}
                    onChange={(e) =>
                      setPaymentDetails({
                        ...paymentDetails,
                        cvv: e.target.value.replace(/\D/g, ""),
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsPaymentDialogOpen(false);
                  setPaymentDetails({
                    cardNumber: "",
                    cardName: "",
                    expiryMonth: "",
                    expiryYear: "",
                    cvv: "",
                  });
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdatePayment}>Update Payment</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ================= UPGRADE PLAN DIALOG ================= */}
        <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Upgrade to {selectedPlan}</DialogTitle>
              <DialogDescription>
                Confirm your plan upgrade. You'll be charged immediately.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">New Plan:</span>
                  <span className="font-semibold">{selectedPlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Billing:</span>
                  <span className="font-semibold">Monthly</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-semibold">
                    {selectedPlan === "Free" ? "₹0" : "₹2,999"}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsUpgradeDialogOpen(false);
                  setSelectedPlan("");
                }}
              >
                Cancel
              </Button>
              <Button onClick={confirmUpgrade}>Confirm Upgrade</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}