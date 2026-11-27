import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, FileImage, TrendingUp, Target, Activity, CheckCircle2, ShieldCheck, Sprout, Clock } from "lucide-react";
import { toast } from "sonner";
import { SEO } from "@/components/SEO";

const metrics = [
  { icon: CheckCircle2, label: "Diagnosis Accuracy", value: "94.2%", sub: "Field-verified by agronomists" },
  { icon: Sprout, label: "Crops Protected", value: "1,042", sub: "Leaves diagnosed this season" },
  { icon: Clock, label: "Avg. Diagnosis Speed", value: "1.8 sec", sub: "Real-time field results" },
  { icon: ShieldCheck, label: "Top Outbreak Threat", value: "Early Blight", sub: "Tomato & Potato fields" },
];

const recentPredictions = [
  { id: "FARM-1042", crop: "🍅 Tomato", disease: "Early Blight (Target Spot)", confidence: "94.7%", status: "Action Taken", date: "Today" },
  { id: "FARM-1041", crop: "🥔 Potato", disease: "Late Blight (Rot Danger)", confidence: "89.3%", status: "Spray Advised", date: "Today" },
  { id: "FARM-1040", crop: "🍈 Guava", disease: "Anthracnose Leaf Spot", confidence: "92.5%", status: "Action Taken", date: "Yesterday" },
  { id: "FARM-1039", crop: "🍎 Apple", disease: "Apple Scab Fungus", confidence: "91.2%", status: "Pruning Done", date: "Apr 11, 2026" },
  { id: "FARM-1038", crop: "🍇 Grape", disease: "Black Rot Fungus", confidence: "87.6%", status: "Spray Advised", date: "Apr 11, 2026" },
  { id: "FARM-1037", crop: "🫑 Bell Pepper", disease: "Healthy Leaf", confidence: "97.1%", status: "Safe & Clean", date: "Apr 10, 2026" },
];

export default function AdminPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Dynamic SEO Meta */}
      <SEO
        title="Farm Health Records & Advisory Logs | XFedCrop"
        description="Agricultural field diagnostics log, recent disease detections, and harvest protection analytics."
        canonicalPath="/admin"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Dashboard", url: "/dashboard/prediction" },
          { name: "Farm Records", url: "/admin" },
        ]}
      />

      <div className="border-b border-border/60 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">📋</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Farm Health Records &amp; Outbreak Log
          </h1>
        </div>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
          Summary of recent field diagnoses, regional disease alerts, and action records for extension workers and farm managers.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card key={m.label} className="border-border/60">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                  <m.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="text-xl font-bold text-foreground">{m.value}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{m.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button className="gap-2" onClick={() => toast.success("Farmer Field Advisory Summary downloaded")}>
          <Download className="h-4 w-4" /> Download Field Advisory PDF
        </Button>
        <Button variant="outline" className="gap-2" onClick={() => toast.success("Disease Map exported")}>
          <FileImage className="h-4 w-4" /> Export Disease Map
        </Button>
      </div>

      {/* Recent Predictions */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Recent Leaf Diagnoses Across Farms</CardTitle>
          <CardDescription>Latest disease confirmations and recommended actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case ID</TableHead>
                  <TableHead>Crop</TableHead>
                  <TableHead>Detected Condition</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Field Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPredictions.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.id}</TableCell>
                    <TableCell className="font-medium">{p.crop}</TableCell>
                    <TableCell>{p.disease}</TableCell>
                    <TableCell className="font-semibold">{p.confidence}</TableCell>
                    <TableCell>
                      <Badge
                        variant={p.status === "Safe & Clean" ? "secondary" : "default"}
                        className={p.status === "Spray Advised" ? "bg-amber-600 hover:bg-amber-700" : ""}
                      >
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">{p.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Field notes */}
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Field Agronomist Notes &amp; Observations</CardTitle>
          <CardDescription>Record weather conditions, spray effectiveness, or local farm notes</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Record observations (e.g. Heavy rain on April 12 caused early blight spots on tomato plots A and B. Applied Mancozeb 2g/L. Leaves drying well)..."
            className="min-h-[120px]"
          />
          <Button className="mt-3" size="sm" onClick={() => toast.success("Field notes saved")}>
            Save Field Notes
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
