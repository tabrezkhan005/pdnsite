"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, FileText } from "lucide-react";
import api from "@/lib/api";

type CertificateData = {
  id: string;
  student_name: string;
  course: string;
  level: string | null;
  issue_date: string;
  pdf_url: string | null;
  status: string;
};

export default function CertificateVerificationPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const res = await api.get(`/academics/certificates/${id}/verify/`);
        setData(res.data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchCertificate();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
          <p className="text-muted-foreground">Verifying Certificate...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-foreground">
            Perin Devi Natyalayam
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Public Certificate Verification
          </p>
        </div>

        {error || !data ? (
          <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
            <CardHeader className="text-center pb-2">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <CardTitle className="text-red-700 dark:text-red-400 text-2xl">Verification Failed</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-red-600 dark:text-red-300">
              <p>We could not find a valid certificate with this ID.</p>
              <p className="mt-2 text-sm">Please check the link and try again, or contact the institution if you believe this is an error.</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-green-200 overflow-hidden shadow-xl">
            <div className="bg-green-500 h-2 w-full"></div>
            <CardHeader className="text-center pb-2">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <CardTitle className="text-2xl">Official Certificate</CardTitle>
              <CardDescription>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 mt-2">
                  VERIFIED AUTHENTIC
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Student Name</p>
                  <p className="text-lg font-semibold">{data.student_name}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Course</p>
                  <p className="text-lg font-semibold">{data.course}</p>
                </div>
                
                {data.level && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Level</p>
                    <p className="text-lg font-semibold">{data.level}</p>
                  </div>
                )}
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Date Issued</p>
                  <p className="text-lg font-semibold">{new Date(data.issue_date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Certificate ID</p>
                  <p className="font-mono text-xs text-muted-foreground break-all">{data.id}</p>
                </div>
              </div>

              {data.pdf_url && (
                <a 
                  href={data.pdf_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "default", size: "lg", className: "w-full mt-6" })}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Original Document
                </a>
              )}
            </CardContent>
          </Card>
        )}
        
        <div className="text-center text-xs text-muted-foreground">
          <p>This verification page is hosted on the official PDN domain.</p>
        </div>
      </div>
    </div>
  );
}
