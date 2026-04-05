"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { useLanguage } from "@/lib/language-context"
import { useAuth } from "@/lib/auth-context"
import { getScanHistory, type ScanRecord, type RiskLevel } from "@/lib/scan-history"
import {
  History,
  ScanLine,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  Calendar,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
} from "lucide-react"

const riskConfig: Record<
  RiskLevel,
  { color: string; bgColor: string; borderColor: string; icon: typeof ShieldCheck }
> = {
  low: {
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    icon: ShieldCheck,
  },
  medium: {
    color: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    icon: AlertTriangle,
  },
  high: {
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: XCircle,
  },
}

export default function HistoryPage() {
  const { t, locale } = useLanguage()
  const { user } = useAuth()
  const isRTL = locale === "ar"

  const [scans, setScans] = useState<ScanRecord[]>([])
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchScans = async () => {
      if (user?.email) {
        const scansData = await getScanHistory(user.email)
        setScans(scansData)
      }
    }

    fetchScans()
  }, [user])

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else if (next.size < 2) {
        next.add(id)
      }
      return next
    })
  }

  const compareScans = Array.from(compareIds)
    .map((id) => scans.find((s) => s.id === id))
    .filter(Boolean) as ScanRecord[]

  const dateLocale = locale === "ar" ? "ar-SA" : "en-US"
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  return (
    <main>
      <Navbar />
      <section className="min-h-screen py-24 bg-background">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-secondary text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <History className="w-4 h-4" />
              <span>{t("history.badge")}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              {t("history.title")}
            </h1>
          </div>

          {scans.length === 0 ? (
            <div className="text-center">
              <p>{t("history.empty")}</p>
              <Link href="/scanner">{t("history.newScan")}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {scans.map((scan) => {
                const config = riskConfig[scan.risk]
                const RiskIcon = config.icon

                return (
                  <div key={scan.id} className="border p-4 rounded-lg">
                    <Image
                      src={scan.imageData}
                      alt="scan"
                      width={200}
                      height={200}
                    />

                    <div className="mt-2">
                      <p>{scan.score}%</p>
                      <p>{t(`res.${scan.risk}`)}</p>
                    </div>

                    <Link
                      href={`/results?risk=${scan.risk}&score=${scan.score}&date=${encodeURIComponent(scan.date)}`}
                    >
                      {t("history.viewDetails")}
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  )
}
