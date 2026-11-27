import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, Radio, BarChart3, Activity, Wifi, WifiOff, Shield, Lock, Sprout, Share2, CheckCircle2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { SEO } from "@/components/SEO";

const stats = [
  { icon: Users, label: "Connected Farm Stations", value: "8 Stations", sub: "Collaborating across 5 agricultural zones" },
  { icon: Radio, label: "Knowledge Sync Round", value: "Cycle 47 / 100", sub: "Fully synchronized with latest outbreak alerts" },
  { icon: BarChart3, label: "Field Accuracy Rate", value: "94.2%", sub: "+1.3% improvement from last season" },
  { icon: Shield, label: "Farm Privacy Level", value: "100% Private", sub: "Zero photos leave the farmer's phone" },
];

const accuracyData = [
  { round: 5, accuracy: 68.2 },
  { round: 10, accuracy: 74.5 },
  { round: 15, accuracy: 80.1 },
  { round: 20, accuracy: 84.3 },
  { round: 25, accuracy: 87.2 },
  { round: 30, accuracy: 89.6 },
  { round: 35, accuracy: 91.8 },
  { round: 40, accuracy: 93.1 },
  { round: 45, accuracy: 94.0 },
  { round: 47, accuracy: 94.2 },
];

const clients = [
  { name: "Station A — East Africa Highland Farm Unit", status: "online", samples: "12,400 leaves", crops: "Tomato, Potato, Pepper", lastSync: "2 min ago" },
  { name: "Station B — South Asia Alluvial Crop Station", status: "online", samples: "9,800 leaves", crops: "Guava, Apple, Corn", lastSync: "5 min ago" },
  { name: "Station C — Latin America Tropical Fruit Hub", status: "online", samples: "8,200 leaves", crops: "Grape, Citrus, Bell Pepper", lastSync: "12 min ago" },
  { name: "Station D — Southeast Asia Monsoon Valley Unit", status: "offline", samples: "6,100 leaves", crops: "Corn, Tomato, Eggplant", lastSync: "3 hrs ago" },
  { name: "Station E — Mediterranean Olive & Grape Field", status: "online", samples: "11,300 leaves", crops: "Grapevine, Apple, Peach", lastSync: "1 min ago" },
  { name: "Station F — Global Agricultural Research Center", status: "online", samples: "15,600 leaves", crops: "All 38 Crop Classes", lastSync: "8 min ago" },
];

export default function FederatedPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Dynamic SEO Meta */}
      <SEO
        title="Community Farmer AI Network | XFedCrop"
        description="How farmers across regions collaborate to detect plant diseases without sharing private farm photos. Community-powered agricultural AI."
        canonicalPath="/federated"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Dashboard", url: "/dashboard/prediction" },
          { name: "Farmer Community Network", url: "/federated" },
        ]}
      />

      {/* Header for Farmers */}
      <div className="border-b border-border/60 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">🤝</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Community Farmer AI Network
          </h1>
        </div>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
          How farmers and agricultural centers help each other protect their crops without sharing private land photos.
        </p>
      </div>

      {/* 3 Simple Farmer Pillars */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-xl border border-border">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-3">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-foreground text-sm mb-1">100% Farm Privacy</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your farm photos stay on your device. Only mathematical disease patterns are shared — never your harvest pictures, land details, or exact location.
          </p>
        </div>

        <div className="glass-card p-5 rounded-xl border border-border">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3">
            <Share2 className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-foreground text-sm mb-1">Shared Disease Defense</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            If a farm 300 miles away detects a new fungal blight, the AI learns the pattern and updates your diagnosis model so you are protected early.
          </p>
        </div>

        <div className="glass-card p-5 rounded-xl border border-border">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
            <Sprout className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-foreground text-sm mb-1">Better Yields, Less Waste</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Early, precise identification prevents farmers from spraying the wrong chemical, saving thousands in unnecessary fungicide costs.
          </p>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold text-foreground">{s.value}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Accuracy Curve Explained Simply */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">AI Accuracy Growth: Getting Smarter with Each Season</CardTitle>
          <CardDescription>
            How the diagnosis accuracy improved from 68% to 94.2% as more agricultural research stations participated
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={accuracyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="round" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" label={{ value: "Knowledge Sharing Round", position: "insideBottom", offset: -5 }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" label={{ value: "Diagnosis Accuracy %", angle: -90, position: "insideLeft" }} />
                <Tooltip contentStyle={{ borderRadius: "0.75rem", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                <Line type="monotone" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Participating Regional Stations */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-3">Participating Regional Farm Research Centers</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((c) => (
            <Card key={c.name} className="border-border/60 hover:shadow-md transition-shadow">
              <CardContent className="pt-5 space-y-2.5">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-foreground text-sm">{c.name}</p>
                  <Badge variant={c.status === "online" ? "default" : "secondary"} className="gap-1 text-xs">
                    {c.status === "online" ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                    {c.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Crops Supported:</span> {c.crops}
                </p>
                <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                  <span>{c.samples} trained</span>
                  <span>Synced: {c.lastSync}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
