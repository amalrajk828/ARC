"use client";

import React, { use, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function OptOutPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const { optOutByToken } = useSampleData();
  const [done, setDone] = useState<{
    ok: boolean;
    businessName?: string;
    email?: string;
  } | null>(null);

  const handleConfirmOptOut = () => {
    setDone(optOutByToken(token));
  };

  return (
    <div className="min-h-screen bg-[#04121c] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <Card variant="slate" crimsonRail accentColor="teal" className="p-8 text-center">
          <div className="w-12 h-12 rounded-full border border-[rgba(43,227,160,0.4)] text-[#2be3a0] flex items-center justify-center mx-auto mb-5">
            {done ? <CheckCircle2 className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <h1 className="font-sign text-[34px] font-extrabold text-[#f4f1ea] leading-none">
            {done ? "You Have Been Opted Out" : "Email Opt-Out Preference"}
          </h1>
          {done ? (
            <p className="text-[14.5px] text-[rgba(244,241,234,0.78)] mt-4 leading-relaxed">
              {done.ok
                ? `${done.email} (${done.businessName ?? "your business"}) has been added to our Do-Not-Contact suppression list.`
                : "This opt-out request has been recorded."}
            </p>
          ) : (
            <>
              <p className="text-[14.5px] text-[rgba(244,241,234,0.78)] mt-4 leading-relaxed">
                Confirm below to stop receiving website improvement outreach from{" "}
                <strong className="text-[#f4f1ea]">ARC Innovation</strong>.
              </p>
              <div className="mt-6">
                <Button variant="primary" size="lg" onClick={handleConfirmOptOut}>
                  Confirm Unsubscribe
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
