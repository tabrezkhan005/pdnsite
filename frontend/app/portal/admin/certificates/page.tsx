"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import api from "@/lib/api";

export default function CertificatesPage() {
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [loading, setLoading] = useState(false);
  const [issuedCert, setIssuedCert] = useState<{ id: string; pdf_url: string } | null>(null);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !courseId) {
      toast.error("Student ID and Course ID are required");
      return;
    }
    setLoading(true);
    try {
      const payload: Record<string, string> = { student_id: studentId, course_id: courseId };
      if (levelId) payload.level_id = levelId;
      
      const res = await api.post("/v1/academics/certificates/issue/", payload);
      setIssuedCert(res.data);
      toast.success("Certificate issued successfully!");
    } catch (err: unknown) {
      const error = err as Error & { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || "Failed to issue certificate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">Issue and manage course completion certificates.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Issue New Certificate</CardTitle>
            <CardDescription>Generate a verified PDF certificate for a student.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIssue} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="studentId">Student ID (Internal UUID)</Label>
                <Input 
                  id="studentId" 
                  value={studentId} 
                  onChange={(e) => setStudentId(e.target.value)} 
                  placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000" 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="courseId">Course ID (Internal UUID)</Label>
                <Input 
                  id="courseId" 
                  value={courseId} 
                  onChange={(e) => setCourseId(e.target.value)} 
                  placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000" 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="levelId">Level ID (Internal UUID - Optional)</Label>
                <Input 
                  id="levelId" 
                  value={levelId} 
                  onChange={(e) => setLevelId(e.target.value)} 
                  placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000" 
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Issuing..." : "Issue Certificate"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {issuedCert && (
          <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
            <CardHeader>
              <CardTitle className="text-green-700 dark:text-green-400">Success!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>The certificate has been successfully issued.</p>
              <div className="text-sm space-y-1">
                <p><strong>Certificate ID:</strong> {issuedCert.id}</p>
                <p><strong>Public Verification Link:</strong> <a href={`/verify/${issuedCert.id}`} className="text-blue-600 underline">/verify/{issuedCert.id}</a></p>
              </div>
              {issuedCert.pdf_url && (
                <a 
                  href={issuedCert.pdf_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "outline", className: "w-full" })}
                >
                  Download PDF
                </a>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
