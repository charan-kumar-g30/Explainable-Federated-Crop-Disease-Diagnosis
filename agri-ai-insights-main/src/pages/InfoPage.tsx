import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Cpu, Lock, Eye, Sprout, ShieldCheck, Droplets, Sun, AlertTriangle } from "lucide-react";
import { SEO } from "@/components/SEO";

const cropGuides = [
  {
    crop: "Tomato",
    emoji: "🍅",
    riskDiseases: "Early Blight, Late Blight, Bacterial Spot, Septoria",
    highRiskSeason: "Warm, rainy monsoons and high humidity (60-80%)",
    goldenRule: "Always prune lower leaves touching the soil. Mulch around base with clean straw.",
    bestSpray: "Neem oil for prevention; Mancozeb (2g/L) or Copper Oxychloride (2.5g/L) upon first spots.",
  },
  {
    crop: "Potato",
    emoji: "🥔",
    riskDiseases: "Late Blight (Tuber Rot), Early Blight",
    highRiskSeason: "Cool, damp, foggy mornings (<20°C with persistent mist)",
    goldenRule: "Keep soil hilled up 4 inches around stems so rain doesn't wash spores down into tubers.",
    bestSpray: "Cymoxanil + Mancozeb (2.5g/L) immediately if late blight is spotted nearby.",
  },
  {
    crop: "Guava",
    emoji: "🍈",
    riskDiseases: "Anthracnose, Leaf Spot, Fruit Canker",
    highRiskSeason: "Post-monsoon wet months and poorly drained orchards",
    goldenRule: "Prune tree center to allow sunlight penetration. Paint large cuts with copper paste.",
    bestSpray: "Bordeaux mixture 1% or Copper Oxychloride 50% WP (3g/L) after annual pruning.",
  },
  {
    crop: "Bell Pepper / Capsicum",
    emoji: "🫑",
    riskDiseases: "Bacterial Spot, Powdery Mildew",
    highRiskSeason: "Warm rainy periods with wind-driven rain",
    goldenRule: "Never work in pepper rows when plants are wet. Bacteria spread on clothes and hands.",
    bestSpray: "Copper Hydroxide (2g/L) + Streptocycline (1g in 15L water).",
  },
  {
    crop: "Apple",
    emoji: "🍎",
    riskDiseases: "Apple Scab, Black Rot",
    highRiskSeason: "Spring bud burst and humid petal fall weeks",
    goldenRule: "Rake and burn fallen autumn leaves beneath trees to destroy overwintering fungal spores.",
    bestSpray: "Difenoconazole (0.5ml/L) or Captan (2.5g/L) during early spring shoots.",
  },
  {
    crop: "Grape",
    emoji: "🍇",
    riskDiseases: "Black Rot, Downy Mildew, Powdery Mildew",
    highRiskSeason: "Early summer rain showers during young berry cluster development",
    goldenRule: "Trellis vines high off the ground. Thin leaves around grape bunches for fast sun drying.",
    bestSpray: "Wettable sulfur (2-3g/L) in cool mornings or Mancozeb (2.5g/L).",
  },
];

const technicalSpecs = [
  {
    icon: Database,
    title: "Trained Leaf Photo Library",
    badge: "54,300+ Verified Leaves",
    desc: "Over 54,000 expertly validated leaf photos across 38 crop disease classes and healthy standards.",
  },
  {
    icon: Cpu,
    title: "Deep Learning Vision Model",
    badge: "ResNet-50 AI",
    desc: "25.6 Million neural parameters trained to identify subtle fungal lesions, bacterial rings, and leaf spots.",
  },
  {
    icon: Lock,
    title: "Privacy-First Federated Learning",
    badge: "Flower Framework",
    desc: "Zero farm photos leave local devices. Model weights aggregate across regional stations using FedAvg.",
  },
  {
    icon: Eye,
    title: "Visual Proof Heatmap",
    badge: "Grad-CAM Engine",
    desc: "Computes gradient activations showing farmers exactly where on the leaf the diagnosis was detected.",
  },
];

export default function InfoPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Dynamic SEO Meta */}
      <SEO
        title="Farmer's Crop Health & Disease Guide | XFedCrop"
        description="Comprehensive guide to identifying, preventing, and treating 38 common crop diseases across tomato, potato, guava, apple, grape, and pepper."
        canonicalPath="/dataset"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Dashboard", url: "/dashboard/prediction" },
          { name: "Crop Disease Guide", url: "/dataset" },
        ]}
      />

      {/* Header in Simple Farmer Terms */}
      <div className="border-b border-border/60 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">📖</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Farmer's Crop Health &amp; Spray Guide
          </h1>
        </div>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
          Quick reference handbook for identifying major plant diseases, seasonal outbreak risks, and proven organic &amp; chemical spray schedules.
        </p>
      </div>

      {/* Practical Crop Guides */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Sprout className="h-5 w-5 text-primary" /> Key Crops at a Glance
        </h2>

        <div className="grid md:grid-cols-2 gap-4">
          {cropGuides.map((c) => (
            <Card key={c.crop} className="border-border/60 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{c.emoji}</span>
                    <CardTitle className="text-base font-bold">{c.crop}</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    High-Value Crop
                  </Badge>
                </div>
                <CardDescription className="text-xs font-medium text-foreground mt-1">
                  Common Threats: {c.riskDiseases}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-secondary/50">
                  <span className="font-semibold text-foreground flex items-center gap-1 mb-0.5">
                    <Sun className="h-3 w-3 text-amber-500" /> Peak Outbreak Season:
                  </span>
                  <p className="text-muted-foreground">{c.highRiskSeason}</p>
                </div>

                <div className="p-2.5 rounded-lg bg-secondary/50">
                  <span className="font-semibold text-foreground flex items-center gap-1 mb-0.5">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" /> Golden Field Rule:
                  </span>
                  <p className="text-muted-foreground">{c.goldenRule}</p>
                </div>

                <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/15">
                  <span className="font-semibold text-primary flex items-center gap-1 mb-0.5">
                    <Droplets className="h-3 w-3" /> Recommended Treatment:
                  </span>
                  <p className="text-foreground">{c.bestSpray}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* AI Technology Breakdown */}
      <div className="pt-4 border-t border-border space-y-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">How the XFedCrop AI System Works Behind the Scenes</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Built with modern agricultural machine learning standards to deliver fast, trustworthy field answers
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {technicalSpecs.map((item) => (
            <Card key={item.title} className="border-border/60">
              <CardContent className="pt-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <Badge variant="secondary" className="text-xs">{item.badge}</Badge>
                </div>
                <h3 className="font-bold text-sm text-foreground pt-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
