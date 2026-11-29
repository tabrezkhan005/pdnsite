"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle } from "lucide-react";
import api from "@/lib/api";

type CertificateData = {
  certificate_type: string | null;
  title: string | null;
  issue_date: string | null;
  school_name: string;
  status: string;
  student_name?: string;
};

export default function CertificateVerificationPage() {
  const params = useParams();
  const id = params.id as string;

  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const res = await api.get(`/v1/academics/certificates/${id}/verify/`);
        setData(res.data);
      } catch {
        setData({
          certificate_type: null,
          title: null,
          issue_date: null,
          school_name: "Perin Devi Natyalayam",
          status: "INVALID",
        });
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

  const verified = data?.status === "VERIFIED";

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-foreground">
            {data?.school_name || "Perin Devi Natyalayam"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Public Certificate Verification</p>
        </div>

        {!verified ? (
          <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
            <CardHeader className="text-center pb-2">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <CardTitle className="text-red-700 dark:text-red-400 text-2xl">
                Verification Failed
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center text-red-600 dark:text-red-300">
              <p>We could not verify a certificate for this link.</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-green-200 overflow-hidden shadow-xl">
            <div className="bg-green-500 h-2 w-full"></div>
            <CardHeader className="text-center pb-2">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <CardTitle className="text-2xl">Official Certificate</CardTitle>
              <CardDescription>
                <Badge
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200 mt-2"
                >
                  VERIFIED AUTHENTIC
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="space-y-4">
                {data.student_name && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                      Student Name
                    </p>
                    <p className="text-lg font-semibold">{data.student_name}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Certificate Type
                  </p>
                  <p className="text-lg font-semibold">{data.certificate_type}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Title
                  </p>
                  <p className="text-lg font-semibold">{data.title}</p>
                </div>
                {data.issue_date && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                      Date Issued
                    </p>
                    <p className="text-lg font-semibold">
                      {new Date(data.issue_date).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                )}
              </div>
              <Link href="/" className={buttonVariants({ variant: "outline", className: "w-full" })}>
                Back to home
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
